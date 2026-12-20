# Hướng dẫn dựng cơ chế xác thực và phân quyền (JWT + permission)

Tài liệu tra cứu cá nhân: đọc lại khi bắt đầu một dự án Spring Boot mới cần đăng nhập và phân quyền.
Ví dụ minh họa lấy từ dự án `sports-science-platform`.

- Phiên bản áp dụng: Java 17, Spring Boot 4.2.0, Spring Security 7.2.0, Hibernate/JPA, PostgreSQL.
- Ngày viết: 2026-12-19.
- Quy ước đánh dấu: **[Đã chạy]** nghĩa là đã được kiểm chứng bằng chạy thật. **[Chỉ biên dịch]** nghĩa là code
  biên dịch được nhưng chưa chạy. **[Chưa làm]** nghĩa là chưa viết. Ở thời điểm viết, phần lớn mục là
  **[Chỉ biên dịch]**, vì chưa có chỗ nào chạy được với PostgreSQL (xem mục 10).
- Các đoạn code chỉ là minh họa cho phần khó, không phải file hoàn chỉnh.
- Phiên bản framework khác có thể có API khác: kiểm tra mã nguồn của đúng phiên bản đang dùng
  (mục 9, "Cách tra cứu").

---

## 1. Bài toán và phạm vi

Cần làm được ba việc:

1. **Xác thực (authentication)**: biết "bạn là ai" (đăng nhập bằng email và mật khẩu).
2. **Phân quyền (authorization)**: biết "bạn được làm gì" (theo danh sách quyền, ví dụ `USER_READ`).
3. **Truy vết (audit)**: biết ai tạo, ai sửa, ai xóa mỗi bản ghi.

Ngoài phạm vi (xem mục 11 khi cần mở rộng): refresh token, thu hồi token tức thì, đăng nhập mạng xã hội, xác thực
hai yếu tố, khóa tài khoản khi nhập sai nhiều lần, quên mật khẩu.

---

## 2. Khái niệm nền

| Khái niệm | Ý nghĩa | Ghi chú |
|---|---|---|
| Authentication | Chứng minh danh tính | Bước đăng nhập, kết quả là token |
| Verification (xác minh token) | Kiểm tra token hợp lệ ở mỗi request | Không phải đăng nhập lại, chỉ kiểm chữ ký và hạn |
| Authorization | Quyết định được làm gì | Xảy ra sau khi biết danh tính |
| Stateless | Server không lưu phiên | Mỗi request tự mang token. Dễ mở rộng ngang, đổi lại không thu hồi được token sớm |
| JWT | JSON Web Token: `header.payload.signature` (ba phần Base64URL) | Payload **chỉ được mã hóa Base64, không được bí mật**: ai cũng đọc được. Chữ ký chỉ đảm bảo không bị sửa |
| Claim | Một trường trong payload | `sub` (chủ thể), `exp` (hết hạn), `iat` (thời điểm phát), `permissions` (tự đặt) |
| HS256 | HMAC với SHA-256, một khóa bí mật dùng chung | Người ký và người kiểm là cùng một bên |
| BCrypt | Hàm băm mật khẩu một chiều, có salt, cố ý chậm | Chỉ dùng 72 byte đầu của mật khẩu |
| 401 | Chưa xác thực: không biết bạn là ai | Token thiếu, sai, hết hạn |
| 403 | Đã biết bạn nhưng không đủ quyền | Thiếu permission |
| 409 | Xung đột trạng thái | Trùng email, xóa lần hai |
| Filter chain | Chuỗi bộ lọc chạy **trước** Spring MVC | Nơi xác thực JWT, CORS, chặn theo URL |
| AOP proxy | Đối tượng đại diện bọc quanh bean thật | Nơi `@Authorize` được kiểm tra |

Điều cần nhớ nhất: **JWT chỉ chứng minh "token này do server ký và chưa hết hạn"**. Mọi thứ khác (người dùng còn tồn
tại không, còn bị khóa không, quyền hiện tại là gì) token không biết. Đây là nguồn gốc của hầu hết đánh đổi ở mục 4.

---

## 3. Luồng tổng thể

### 3.1. Đăng nhập (phát token)

```
Client  POST /auth/login {email, password}
   │
   ▼
AuthController → AuthService
   1. Chuẩn hóa email (trim, lowercase)
   2. Tìm user theo email (chỉ bản ghi chưa xóa mềm)
   3. passwordEncoder.matches(password, passwordHash)   ← BCrypt
   4. Kiểm tra enabled
   5. Dựng claims: sub = id (chuỗi số), iat, exp = iat + ttl, permissions = [tên enum]
   6. JwtEncoder ký bằng HS256
   ▼
Client nhận {accessToken, expiresIn}
```

### 3.2. Gọi API có bảo vệ

```
Client  GET /users   Authorization: Bearer <token>
   │
   ▼  Chuỗi filter
CorsFilter                         (xử lý preflight OPTIONS, không cần token)
BearerTokenAuthenticationFilter    (JwtDecoder: kiểm chữ ký + exp → JwtAuthenticationConverter
                                    → Authentication với authorities = permissions)
AuthorizationFilter                (luật URL: permitAll / authenticated)
   ▼  Spring MVC
Proxy bọc controller → AuthorizationManagerBeforeMethodInterceptor
   → PermissionAuthorizationManager.authorize(...)   (so @Authorize với authorities)
        đủ quyền  → chạy method thật
        thiếu quyền → AuthorizationDeniedException → 403
```

### 3.3. Hai tầng bảo vệ và vì sao cần cả hai

- Tầng URL (`anyRequest().authenticated()`): "đã đăng nhập chưa", thô, bao phủ mọi đường.
- Tầng method (`@Authorize`): "có quyền cụ thể không", chi tiết.
- Method quên `@Authorize` **không bị tầng method chặn** (pointcut chỉ khớp method có nhãn). Tầng URL là lưới đỡ cuối
  cùng, nhưng nó cho mọi người đã đăng nhập đi qua. Vì vậy cần test quét reflection (mục 7, bước 12).

---

## 4. Các quyết định kiến trúc và đánh đổi

| # | Quyết định | Chọn | Lý do | Đánh đổi | Khi nào đổi |
|---|---|---|---|---|---|
| D1 | Cơ chế phiên | JWT stateless | Không cần lưu phiên, SPA gọi API dễ, mở rộng ngang | Không thu hồi token trước hạn. Quyền trong token là ảnh chụp lúc đăng nhập | Cần thu hồi tức thì: thêm danh sách đen, hoặc refresh token + ttl rất ngắn |
| D2 | Thuật toán ký | HS256 (khóa đối xứng) | Đơn giản, một khóa, một ứng dụng | Ai có khóa đều **ký** được. Không chia sẻ khóa an toàn cho nhiều dịch vụ | Nhiều dịch vụ cùng kiểm token: RS256/ES256, chỉ dịch vụ auth giữ khóa riêng, dịch vụ khác lấy khóa công khai (JWKS) |
| D3 | Mô hình quyền | Permission (quyền nguyên tử) thay vì role | Mỗi hành động một quyền, kiểm tra trực tiếp, không cần ánh xạ role sang quyền | Gán nhiều quyền cho mỗi người, quản trị thủ công | Nhiều người dùng chung bộ quyền: thêm bảng role, gộp thành quyền khi đăng nhập |
| D4 | Lưu permission | Enum Java + bảng `user_permissions` lưu tên (`@ElementCollection`) | An toàn kiểu: sai tên là lỗi biên dịch. Không cần bảng danh mục | Tên enum là **hợp đồng** với DB, JWT và annotation. Đổi tên hoặc xóa hằng số thì dữ liệu cũ trong DB không đọc được (Hibernate ném lỗi khi nạp) | Quyền thay đổi theo cấu hình, không theo bản phát hành: chuyển sang bảng `permissions` |
| D5 | Quyền trong token | Nhúng danh sách `permissions` vào JWT | Không truy vấn DB ở mỗi request | Token to dần khi nhiều quyền. Đổi quyền chỉ có hiệu lực khi token mới được cấp (tối đa `ttl`) | Cần đổi quyền có hiệu lực ngay: tra DB mỗi request (mất tính stateless) |
| D6 | Định danh trong token | `sub` = id số của user (dạng chuỗi) | `AuditorAware` cần id để ghi `created_by` | Lộ id nội bộ trong token (nhưng token vốn chỉ dành cho client của chính user) | Muốn giấu id: dùng `uuid` làm `sub` và tra id khi cần ghi audit |
| D7 | Cách kiểm quyền method | `@Authorize` tự viết + `AuthorizationManager` | Đọc thẳng mảng enum, không dùng chuỗi SpEL. Đổi tên enum thì compiler báo | Tự đăng ký advisor, tự test. Không biểu diễn được luật theo dữ liệu | Luật phụ thuộc dữ liệu ("chỉ sửa hồ sơ của chính mình"): dùng `@PreAuthorize` + SpEL, hoặc kiểm trong service |
| D8 | Xóa dữ liệu | Xóa mềm (`deleted_at`, `deleted_by`) + `@SQLRestriction` | Giữ lịch sử, truy vết được | Mọi truy vấn phải nhớ lọc (native query không tự lọc). Index duy nhất phải là index một phần | Yêu cầu pháp lý xóa vĩnh viễn: thêm quy trình xóa cứng |
| D9 | Mật khẩu | BCrypt, hệ số mặc định | Có salt, cố ý chậm, chuẩn | Giới hạn 72 byte. Tốn CPU mỗi lần đăng nhập | Cần chuẩn mới: `DelegatingPasswordEncoder` để nâng cấp dần |
| D10 | CSRF | Tắt | Không dùng cookie xác thực, token ở header | Nếu sau này chuyển token sang cookie, **phải bật lại CSRF** | Chuyển sang cookie HttpOnly: bật CSRF + SameSite |
| D11 | Lỗi 401/403 từ filter | Để mặc định (thân rỗng) giai đoạn đầu | Đơn giản | Khác định dạng `ProblemDetail` của lỗi khác | Cần thống nhất: viết `AuthenticationEntryPoint` + `AccessDeniedHandler` chuyển sang `HandlerExceptionResolver` |

---

## 5. Cấu trúc package đang dùng

```
com.ssp
├── BackendApplication            @SpringBootApplication + @ConfigurationPropertiesScan
├── common
│   ├── annotation/Authorize      nhãn quyền (Permission[] value, boolean all)
│   ├── constant/Permission       enum quyền
│   ├── manager/PermissionAuthorizationManager
│   ├── properties/{AppProperties, JwtProperties}   record cấu hình
│   ├── exception/AlreadyDeletedException
│   └── ApiExceptionHandler       @RestControllerAdvice
├── config
│   ├── audit/JpaAuditingConfig   AuditorAware<Long>
│   ├── jwt/JwtConfig             SecretKey, JwtEncoder, JwtDecoder, converter, PasswordEncoder
│   └── security/SecurityConfig   SecurityFilterChain, CORS, advisor @Authorize
└── entity
    ├── base/BaseEntity           id, uuid, audit, xóa mềm
    └── user/User
```

Chưa có: `UserRepository`, `AuthService`, `AuthController`, DTO, bộ xử lý 401/403 tùy chỉnh, test.

---

## 6. Biến môi trường và cấu hình

| Biến | Dùng cho | Ghi chú |
|---|---|---|
| `DB_PASSWORD` | Mật khẩu PostgreSQL | Không ghi vào file |
| `JWT_SECRET` | Khóa ký HS256 | Tối thiểu 32 ký tự. Không ghi vào file, không commit |
| `APP_DOMAINS` | Danh sách origin của frontend (CORS) | Cách nhau bằng dấu phẩy, không có `/` ở cuối |

Sinh khóa ngẫu nhiên (PowerShell 5.1):

```powershell
$b = New-Object byte[] 48
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
[Convert]::ToBase64String($b)
```

Lưu ý: chuỗi này được dùng **nguyên văn dưới dạng byte UTF-8** làm khóa, không giải mã Base64 trước. Độ dài 64 ký tự
đáp ứng yêu cầu ≥ 32 byte.

`application.yaml` (rút gọn):

```yaml
app:
  jwt:
    secret: ${JWT_SECRET}
    ttl: 1h              # thời gian sống access token
  domains: ${APP_DOMAINS}
spring:
  mvc:
    problemdetails:
      enabled: true      # lỗi MVC trả theo RFC 9457
```

Hai record `@Validated` (`JwtProperties`, `AppProperties`) khiến app **không khởi động được** khi cấu hình thiếu hoặc
sai. Đó là hành vi mong muốn: lỗi bộc lộ sớm, rõ ràng, thay vì lỗi ngầm lúc có người dùng.

---

## 7. Quy trình làm từ đầu (theo thứ tự)

Làm từng bước, chạy kiểm tra của bước đó rồi mới sang bước sau. Khi lỗi xuất hiện, bạn biết ngay do bước vừa thêm.

### Bước 1. Phụ thuộc (`pom.xml`)

- `spring-boot-starter-security`, `spring-boot-starter-oauth2-resource-server` (kéo theo Nimbus JOSE),
  `spring-boot-starter-validation`, `spring-boot-starter-data-jpa`, driver PostgreSQL, Lombok.
- Starter test tương ứng (`spring-security-test`).
- Spring Boot 4 chuyển nhiều gói test sang package khác: để IDE tự import, đừng chép từ tài liệu cũ.
- Kiểm tra: `.\mvnw.cmd -q -o compile` thoát mã 0.

### Bước 2. Schema cơ sở dữ liệu

Hibernate đặt `ddl-auto: none`, nên schema do bạn tạo (xem [auth-schema.md](auth-schema.md) cho bản có chú thích).

Yếu tố kỹ thuật cần có:
- `id bigint generated always as identity`: khớp `GenerationType.IDENTITY`. `uuid` unique có mặc định `gen_random_uuid()`.
- `email` kèm ràng buộc `check (email = lower(email))`. Viết `check (lower(email))` là **sai** vì không phải biểu thức
  boolean.
- Index duy nhất **một phần**: `create unique index ... on users(email) where deleted_at is null`. Lý do: ràng buộc
  `unique` thường chặn đăng ký lại email của tài khoản đã xóa mềm. Index một phần chỉ xét bản ghi chưa xóa.
- Các cột `created_by/updated_by/deleted_by` tham chiếu `users(id)`.
- `user_permissions(user_id, permission)` với khóa chính kép và `on delete cascade` (chỉ có tác dụng khi xóa cứng).

Kiểm tra (chạy thật trên PostgreSQL): tạo hai user cùng email (phải lỗi), xóa mềm rồi tạo lại (phải được), chèn email
viết hoa (phải lỗi), xóa cứng user (quyền đi theo).

### Bước 3. `BaseEntity` và audit

- `@MappedSuperclass` + `@EntityListeners(AuditingEntityListener.class)`.
- `@CreatedDate/@CreatedBy` kèm `updatable = false`. **Không** đặt `updatable = false` cho `deletedAt/deletedBy`.
- `@LastModifiedDate/@LastModifiedBy` cho cập nhật.
- `softDelete(Long by)` phải chặn gọi hai lần (ném `AlreadyDeletedException` → 409), nếu không lần hai ghi đè thời
  điểm và người xóa.
- `@EnableJpaAuditing` + `AuditorAware<Long>` đọc `SecurityContextHolder`, trả `Optional.empty()` cho `null`,
  chưa xác thực, và `AnonymousAuthenticationToken`.
- Ràng buộc: `Long.valueOf(auth.getName())` đòi `sub` **phải là chuỗi số**.
- Lỗi đã gặp: `GenerationType.SEQUENCE` không khớp cột `identity`, và nhầm `@CreatedDate` lên trường xóa.

Kiểm tra: `@DataJpaTest` lưu một user, kiểm tra `createdAt` được điền. Trong test cần cung cấp `AuditorAware`.

### Bước 4. `Permission` và `User`

```java
public enum Permission { USER_CREATE, USER_READ, /* ... */ }
```

- Enum phải lưu bằng `@Enumerated(EnumType.STRING)`. `ORDINAL` (mặc định) lưu số thứ tự: **chèn một hằng số vào giữa
  sẽ làm lệch toàn bộ dữ liệu cũ**.
- `@ElementCollection` + `@CollectionTable(name = "user_permissions", joinColumns = @JoinColumn(name = "user_id"))` +
  `@Column(name = "permission")` cho `Set<Permission>`.
- Bộ sưu tập này `LAZY` theo mặc định: đọc trong `@Transactional`, nếu không sẽ gặp `LazyInitializationException`.
- `@SQLRestriction("deleted_at is null")` đặt trên entity. Native query **không** bị lọc.
- Chuẩn hóa email ở một chỗ duy nhất (`trim` + `toLowerCase(Locale.ROOT)`), dùng cho cả đăng ký và đăng nhập.
- Hằng số enum **không** là hằng số biên dịch, nên không nối chuỗi được trong annotation.
- Quy tắc đặt tên: tên là hợp đồng với DB, JWT và annotation. Đổi tên cần migration cập nhật dữ liệu **trước** khi phát hành.

Kiểm tra: `@DataJpaTest` lưu user với hai quyền rồi nạp lại.

### Bước 5. Properties

Hai record `@Validated @ConfigurationProperties`:

```java
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(@NotBlank @Size(min = 32) String secret, @NotNull Duration ttl) {}

@ConfigurationProperties(prefix = "app")
public record AppProperties(@NotEmpty List<@NotBlank String> domains) {}
```

- Cần `@ConfigurationPropertiesScan` trên lớp ứng dụng. Thiếu thì không có bean và app báo
  `No qualifying bean of type JwtProperties`.
- Tên thành phần phải khớp khóa yaml (`domains`, không phải `domain`). Sai thì giá trị `null` và `@NotEmpty` làm app dừng.
- `List<@NotBlank String>`: chú thích kiểu áp lên từng phần tử.

Kiểm tra: khởi động thiếu `JWT_SECRET` hoặc `APP_DOMAINS` thì app phải dừng với lỗi rõ.

### Bước 6. `JwtConfig`

```java
@Bean SecretKey jwtSecretKey(JwtProperties p) {
    return new SecretKeySpec(p.secret().getBytes(UTF_8), "HmacSHA256");  // tên JCA, không phải "HS256"
}
@Bean JwtEncoder jwtEncoder(SecretKey k) { return new NimbusJwtEncoder(new ImmutableSecret<>(k)); }
@Bean JwtDecoder jwtDecoder(SecretKey k) {
    return NimbusJwtDecoder.withSecretKey(k).macAlgorithm(MacAlgorithm.HS256).build();
}
```

Converter đọc quyền từ claim:

```java
var authorities = new JwtGrantedAuthoritiesConverter();
authorities.setAuthoritiesClaimName("permissions");
authorities.setAuthorityPrefix("");     // quan trọng nhất
var converter = new JwtAuthenticationConverter();
converter.setJwtGrantedAuthoritiesConverter(authorities);
```

Điểm kỹ thuật:
- Mặc định Spring đọc claim `scope` và thêm tiền tố `SCOPE_`. Quên hai dòng trên thì authority thành
  `SCOPE_USER_READ` và **mọi request bị 403** dù manager đúng.
- Hai tên khác nhau: `"HS256"` là tên của JWS (nằm trong header token), `"HmacSHA256"` là tên của JCA (Java).
  `SecretKeySpec` cần tên JCA.
- `.macAlgorithm(HS256)` cố định thuật toán chấp nhận, chặn tấn công đổi thuật toán trong header.
- `NimbusJwtDecoder` mặc định kiểm `exp` và `nbf` với độ lệch đồng hồ 60 giây. Chưa kiểm `iss`/`aud` (thêm
  validator nếu cần).
- `Authentication.getName()` của `JwtAuthenticationToken` là `sub`.

Kiểm tra (test vòng tròn): ký token có `sub=1`, `permissions=[USER_READ]`, giải mã, kiểm tra claim và authority.

### Bước 7. `@Authorize` và `PermissionAuthorizationManager`

```java
@Target({METHOD, TYPE}) @Retention(RUNTIME) @Documented
public @interface Authorize { Permission[] value(); boolean all() default false; }
```

`PermissionAuthorizationManager implements AuthorizationManager<MethodInvocation>`, phương thức
`authorize(Supplier<? extends Authentication>, MethodInvocation)` trả `AuthorizationResult`:

1. Tìm `@Authorize` ở method (đã `AopUtils.getMostSpecificMethod`), không thấy thì tìm ở lớp, vẫn không thấy thì **từ chối**.
2. Từ chối nếu `auth == null`, chưa xác thực, hoặc là `AnonymousAuthenticationToken`.
3. So `required` (tên enum) với `granted` (authority). `all = true` thì AND (`containsAll`), ngược lại OR.
4. **Từ chối khi `required` rỗng.** Lý do: `containsAll` của tập rỗng luôn `true`, nên `@Authorize({})` sẽ mở cho
   mọi người đã đăng nhập.

Điểm kỹ thuật (Spring Security 7.2): phương thức trừu tượng là `authorize`, không phải `check`. Kiểu trả về là
`AuthorizationResult`, dùng `new AuthorizationDecision(boolean)`.

Kiểm tra (unit test, Mockito + `TestingAuthenticationToken`): đủ quyền, thiếu quyền, OR, AND thiếu một, anonymous,
`null`, `@Authorize({})`, method ghi đè lớp.

### Bước 8. `SecurityConfig`

Filter chain:

```java
http.csrf(AbstractHttpConfigurer::disable)
    .cors(Customizer.withDefaults())
    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(a -> a
        .requestMatchers(HttpMethod.POST, "/auth/login", "/auth/register").permitAll()
        .anyRequest().authenticated())
    .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(converter)));
```

- Luật URL khớp **từ trên xuống, dừng ở luật đầu tiên**: `permitAll` đứng trước `anyRequest()`.
- Preflight `OPTIONS` của trình duyệt không mang token. CORS phải xử lý trước xác thực, nếu không Angular nhận 401 và
  báo lỗi CORS khó hiểu.
- Bean `CorsConfigurationSource`: `setAllowedOrigins(props.domains())`, method, header `Authorization`, `Content-Type`.
  Origin so khớp chuỗi chính xác (scheme + host + cổng). Không dùng `"*"` nếu bật credentials.

Advisor đăng ký `@Authorize`:

```java
@Bean
@Role(BeanDefinition.ROLE_INFRASTRUCTURE)
static Advisor authorizeAdvisor() {
    Pointcut pointcut = new ComposablePointcut(
            new AnnotationMatchingPointcut(null, Authorize.class, true))
            .union(new AnnotationMatchingPointcut(Authorize.class, true));
    var interceptor = new AuthorizationManagerBeforeMethodInterceptor(
            pointcut, new PermissionAuthorizationManager());
    interceptor.setOrder(AuthorizationInterceptorsOrder.PRE_AUTHORIZE.getOrder());
    return interceptor;
}
```

Lý do kỹ thuật của từng chi tiết:
- `@Role(ROLE_INFRASTRUCTURE)`: bộ tạo proxy tự động chỉ xét advisor mang nhãn hạ tầng. Thiếu nhãn thì advisor bị bỏ
  qua **mà không có lỗi nào**.
- `static`: advisor cần có sẵn trước khi các bean khác được tạo. Method không `static` buộc Spring tạo
  `SecurityConfig` sớm, kéo theo bean khác, và những bean đó không được bọc proxy (log cảnh báo
  "not eligible for getting processed by all BeanPostProcessors").
- Hai pointcut ghép bằng `union` vì `@Authorize` đặt được cả ở lớp lẫn method.
- `setOrder(PRE_AUTHORIZE)`: kiểm quyền trước `@Transactional`, người không có quyền không làm mở giao dịch.
- `@EnableMethodSecurity` vẫn cần để có bộ tạo proxy tự động, kể cả khi không dùng `@PreAuthorize`.
- `AuthorizationMethodPointcuts` là lớp package-private ở bản 7.2, nên tự dựng pointcut như trên.

Giới hạn của cơ chế proxy:
- Chỉ chặn lời gọi từ **bên ngoài** bean. Gọi `this.method()` nội bộ thì bỏ qua proxy.
- Lớp hoặc method `final`/`private` không bọc được (proxy CGLIB là lớp con).
- Method không có `@Authorize` không bị chặn.

Kiểm tra: controller thử có `@Authorize(Permission.USER_READ)`; MockMvc: không token → 401, `jwt()` thiếu quyền → 403,
`jwt().authorities(new SimpleGrantedAuthority("USER_READ"))` → 200. Nếu ca thiếu quyền ra 200 thì advisor chưa được
áp dụng. Lưu ý `jwt()` bỏ qua converter của bạn, nên các test này kiểm advisor và manager, còn converter đã có test
vòng tròn ở bước 6.

### Bước 9. `AuthService` và `AuthController` **[Chưa làm]**

Đăng ký (`register`):
- Chuẩn hóa email, băm mật khẩu bằng `passwordEncoder.encode`, lưu với **không có quyền nào** (mặc định an toàn).
- Dùng `saveAndFlush` để vi phạm ràng buộc duy nhất nổ ngay trong lệnh gọi, rồi bắt `DataIntegrityViolationException`
  trả 409 với thông điệp chung, không lộ nội dung exception.
- DTO là `record` có `@Valid`: `@Email`, `@NotBlank`, mật khẩu `@Size(min = 8, max = 72)` (72 vì giới hạn BCrypt).

Đăng nhập (`login`), phần phát token:

```java
var now = Instant.now();
var claims = JwtClaimsSet.builder()
        .subject(String.valueOf(user.getId()))
        .issuedAt(now).expiresAt(now.plus(props.ttl()))
        .claim("permissions", user.getPermissions().stream().map(Permission::name).toList())
        .build();
var header = JwsHeader.with(MacAlgorithm.HS256).build();       // bắt buộc chỉ rõ HS256
String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
```

Quy tắc an toàn khi đăng nhập:
- Báo **cùng một lỗi chung** cho "không có email" và "sai mật khẩu" (chống dò tài khoản).
- Khi không tìm thấy user, vẫn gọi `matches` với một hash giả để thời gian phản hồi không lộ thông tin.
- Kiểm tra `enabled` sau khi mật khẩu đúng.
- Đọc `user.getPermissions()` trong `@Transactional` (collection là LAZY).
- Chống leo thang quyền: API gán quyền phải đòi quyền riêng (ví dụ `USER_ASSIGN_PERMISSION`) và không cho gán quyền
  mà người gán không có.

### Bước 10. Xử lý lỗi

| Tình huống | Nơi xử lý | Trả về |
|---|---|---|
| Sai thông tin đăng nhập | `@ExceptionHandler` | 401 |
| Trùng email/username | `@ExceptionHandler(DataIntegrityViolationException)` | 409, không lộ message |
| Dữ liệu sai (`@Valid`) | Spring MVC (`problemdetails` bật) | 400 |
| Xóa lần hai | `AlreadyDeletedException` | 409 |
| Thiếu quyền (`@Authorize`) | `AuthorizationDeniedException` bay lên `ExceptionTranslationFilter` | 403 |
| Token sai/thiếu | `BearerTokenAuthenticationEntryPoint` mặc định | 401, header `WWW-Authenticate: Bearer`, thân rỗng |

- **Không thêm** `@ExceptionHandler(Exception.class)` chung: nó bắt luôn `AuthorizationDeniedException`/404 và biến
  thành 500. Nếu buộc phải thêm, thêm riêng handler `AccessDeniedException` → 403.
- Lỗi 401/403 sinh ở filter nằm ngoài `@RestControllerAdvice`. Muốn cùng định dạng `ProblemDetail`: viết
  `AuthenticationEntryPoint` và `AccessDeniedHandler` chuyển sang bean `handlerExceptionResolver`.

### Bước 11. Tài khoản quản trị đầu tiên **[Chưa làm]**

Cần một cách tạo admin khi chưa có ai có quyền gán quyền. Dùng file seed riêng cho môi trường dev (không nằm trong
migration chung), băm mật khẩu bằng `pgcrypto` (`crypt(..., gen_salt('bf'))` tạo hash BCrypt tương thích). Không
đặt mật khẩu admin thật trong repo.

### Bước 12. Test cuối

- Reflection: mọi method có `@RequestMapping`/`@GetMapping`... trong controller đều có `@Authorize`, trừ danh sách
  ngoại lệ (login, register). Test này lấp chỗ hở "quên annotation".
- MockMvc cho từng ca 401/403/200.
- Test `softDelete` hai lần, `@SQLRestriction`, audit.

---

## 8. Mô hình mối đe dọa (rút gọn)

| Mối đe dọa | Biện pháp | Trạng thái |
|---|---|---|
| Lộ database | Mật khẩu băm BCrypt có salt | Thiết kế xong, chưa có code đăng ký |
| Giả mạo token | HS256, khóa ≥ 32 byte, decoder cố định thuật toán | Cấu hình xong, **[Chỉ biên dịch]** |
| Đổi thuật toán trong header (`alg=none`) | `.macAlgorithm(HS256)` | Có |
| Token bị đánh cắp | `ttl` ngắn, HTTPS bắt buộc ở production, không ghi token vào log | `ttl: 1h`, HTTPS chưa cấu hình |
| Dò mật khẩu (brute force) | Rate limiting, khóa tạm | **[Chưa làm]** |
| Dò tài khoản qua thông báo lỗi | Thông báo chung, hash giả | Thiết kế xong, chưa có code |
| Leo thang quyền | Quyền riêng để gán quyền, không gán quá quyền của mình | **[Chưa làm]** |
| User bị khóa/xóa vẫn dùng token cũ | `ttl` ngắn. Muốn tức thì: tra DB mỗi request | Chấp nhận trong `ttl` |
| Quên `@Authorize` | Test reflection | **[Chưa làm]** |
| CORS quá rộng | Danh sách origin cố định từ cấu hình | Có |
| CSRF | Tắt vì không dùng cookie | Đúng chừng nào còn dùng header |
| Lộ nội dung lỗi nội bộ | Không trả `ex.getMessage()` của lỗi DB/hệ thống | Cần giữ khi viết handler |
| Khóa bí mật lộ | Biến môi trường, đổi khóa định kỳ (đổi khóa làm mọi token cũ mất hiệu lực) | Có |

Phía Angular (ngoài phạm vi backend nhưng ảnh hưởng thiết kế):
- Gắn header `Authorization: Bearer ...` bằng HTTP interceptor. Gặp 401 thì xóa token và chuyển về trang đăng nhập.
- Nơi lưu token là một đánh đổi: `localStorage` sống qua lần tải lại nhưng đọc được bằng JavaScript (rủi ro XSS);
  bộ nhớ trong (biến) an toàn hơn trước XSS nhưng mất khi tải lại trang. Cookie HttpOnly chống XSS đọc token nhưng
  quay lại bài toán CSRF (xem D10).

---

## 9. Cách tra cứu khi nghi ngờ (theo thứ tự đáng tin)

1. **Mã nguồn của đúng phiên bản** (Ctrl+click trong IDE, hoặc file `-sources.jar` trong `~/.m2`). Mã nguồn không
   bao giờ lỗi thời so với bản đang dùng. Hai lần tôi đã đưa chỉ dẫn lệch phiên bản trong dự án này
   (`AuthorizationMethodPointcuts`, tên phương thức `check`): kiểm chứng bằng mã nguồn mới ra sự thật.
2. **Tài liệu chính thức** (Spring Security Reference): *Servlet > Architecture* (chuỗi filter), *OAuth2 Resource
   Server > JWT*, *Authorization > Method Security*, *CORS*.
3. **Bật log chuẩn đoán**: `logging.level.org.springframework.security: DEBUG` cho thấy từng filter và lý do chặn.
   Chỉ dùng khi phát triển, vì log có thể chứa dữ liệu nhạy cảm.
4. Bài viết, Stack Overflow, AI: dùng để lấy hướng, **luôn đối chiếu lại với 1 và 2**.

Phương pháp suy ra cấu hình: (a) viết yêu cầu, (b) đọc mặc định của framework, (c) chỉ cấu hình những chỗ mặc định
**lệch** yêu cầu, (d) mỗi cấu hình đi kèm một phép thử có thể sai. Cấu hình không viết được phép thử là cấu hình
chưa hiểu hoặc không cần.

---

## 10. Trạng thái dự án tại 2026-12-19

| Hạng mục | Trạng thái |
|---|---|
| Schema SQL (`database/migrations/index.sql`) | Viết xong. **Chưa chạy trên PostgreSQL** (môi trường dev của trợ lý không có psql) |
| `BaseEntity`, `JpaAuditingConfig`, `AlreadyDeletedException`, handler 409 | Biên dịch được, chưa chạy |
| `Permission` (6 quyền: `USER_CREATE/READ/UPDATE/DELETE/IMPORT/EXPORT`) | Xong. Chưa có quyền gán quyền |
| `User` | Mới có trường dữ liệu. Chưa có constructor, chuẩn hóa email, repository |
| `JwtProperties`, `AppProperties`, `JwtConfig` | Biên dịch được. Chưa khởi động với cấu hình thật |
| `Authorize`, `PermissionAuthorizationManager` | Biên dịch được. **Chưa có unit test** |
| `SecurityConfig` (chain, CORS, advisor) | Biên dịch được. **Chưa kiểm chứng advisor có áp dụng** |
| `AuthService`, `AuthController`, DTO | Chưa làm |
| Bộ xử lý 401/403 tùy chỉnh, handler cho `DataIntegrityViolation`/xác thực | Chưa làm |
| Seed admin, test reflection, test MockMvc | Chưa làm |

Ghi nhớ khi tiếp tục:
- Các ví dụ cũ trong cuộc trao đổi dùng tên `USER_VIEW`; enum hiện tại dùng `USER_READ`. Dùng tên trong enum.
- `docs/mvp-domain-spec.md` ghi auth còn hoãn (mục D-009): cập nhật sau khi luồng đăng nhập chạy được.
- Chưa có chuỗi khởi động hoàn chỉnh: cần PostgreSQL chạy, schema đã tạo, ba biến môi trường (mục 6).

---

## 11. Khi nào cơ chế này không còn phù hợp (hướng mở rộng)

| Nhu cầu | Hướng đi | Chi phí |
|---|---|---|
| Thu hồi token ngay (khóa tài khoản, đăng xuất mọi thiết bị) | Danh sách đen (`jti` lưu Redis/DB) hoặc `tokenVersion` trong user so với claim | Mỗi request tra thêm một nơi lưu, mất một phần tính stateless |
| Token ngắn mà không bắt đăng nhập lại | Refresh token (xoay vòng, lưu băm trong DB, một lần dùng) | Thêm bảng, endpoint, và xử lý đua nhau khi làm mới |
| Nhiều dịch vụ cùng kiểm token | RS256/ES256 + JWKS | Quản lý khóa riêng/công khai, luân chuyển khóa |
| Nhiều user chung bộ quyền | Bảng `roles`, ánh xạ role → permission khi đăng nhập | Thêm bảng, giao diện quản trị |
| Luật theo dữ liệu (sở hữu bản ghi) | `@PreAuthorize` + SpEL, hoặc kiểm trong service | Luật nằm trong chuỗi hoặc code, khó phát hiện sai bằng compiler |
| Đăng nhập Google, Microsoft | Chuyển sang OAuth2/OIDC client hoặc Keycloak | Phụ thuộc nhà cung cấp, cấu hình phức tạp hơn |
| Giới hạn đăng nhập sai | Bucket4j hoặc bảng đếm theo IP/tài khoản | Trạng thái chia sẻ giữa các instance |

---

## 12. Danh sách kiểm tra khi bắt đầu dự án mới

Trước khi viết:
- [ ] Xác định ai gọi API (SPA, mobile, dịch vụ khác) và nơi lưu token phía client.
- [ ] Chọn mô hình quyền (role hay permission) và danh sách quyền ban đầu, đặt tên theo `ĐỐI_TƯỢNG_HÀNH_ĐỘNG`.
- [ ] Quyết định `ttl`, và chấp nhận hay không việc quyền chỉ cập nhật khi cấp token mới.
- [ ] Chọn HS256 (một ứng dụng) hay RS256 (nhiều dịch vụ).

Khi dựng:
- [ ] Phụ thuộc đủ, `@ConfigurationPropertiesScan` có mặt.
- [ ] Schema: identity, index duy nhất một phần, ràng buộc email chữ thường, bảng quyền.
- [ ] `ORDINAL` không được dùng cho enum (luôn `STRING`).
- [ ] `sub` = chuỗi số (nếu dùng `AuditorAware<Long>`).
- [ ] Converter: claim `permissions`, tiền tố rỗng.
- [ ] Advisor: `static` + `@Role(ROLE_INFRASTRUCTURE)` + `@EnableMethodSecurity`.
- [ ] Manager: từ chối khi không tìm thấy annotation và khi mảng quyền rỗng.
- [ ] `anyRequest().authenticated()` luôn ở cuối chuỗi luật.
- [ ] Không có `@ExceptionHandler(Exception.class)` chung (hoặc có handler riêng cho `AccessDeniedException`).
- [ ] Mật khẩu: giới hạn 72 ký tự ở DTO, thông báo lỗi đăng nhập chung.

Trước khi phát hành:
- [ ] Mọi endpoint có `@Authorize` hoặc nằm trong danh sách công khai (test reflection chạy xanh).
- [ ] Khóa bí mật sinh ngẫu nhiên, lấy từ biến môi trường, không có trong repo hay log.
- [ ] HTTPS bật; origin CORS chỉ gồm domain thật.
- [ ] Rate limiting cho đăng nhập.
- [ ] Tắt `show-sql` và log DEBUG của bảo mật.
- [ ] Kiểm thử đầu cuối: đăng ký, đăng nhập, gọi API đủ quyền/thiếu quyền, token hết hạn, token giả.

---

## 13. Những lỗi đã gặp trong dự án này (để không lặp lại)

| Lỗi | Triệu chứng | Nguyên nhân gốc |
|---|---|---|
| `check (lower(email))` | Lỗi cú pháp SQL | Biểu thức không phải boolean, phải là `email = lower(email)` |
| `unique` thường trên email | Không đăng ký lại được email đã xóa mềm | Dùng index duy nhất một phần `where deleted_at is null` |
| `GenerationType.SEQUENCE` với cột identity | Lỗi khi lưu | Phải `IDENTITY` để khớp `generated always as identity` |
| `softDelete` đảo điều kiện, không chặn gọi hai lần | Ghi đè người xóa | Kiểm `isDeleted()` rồi ném `AlreadyDeletedException` |
| `extends` thay vì `implements` cho manager | Không biên dịch | `AuthorizationManager` là interface |
| Import `Authentication` của Tomcat | Không biên dịch | Đúng gói là `org.springframework.security.core` |
| `authorities` không đổi tiền tố | Mọi request 403 | Phải `setAuthorityPrefix("")` |
| Chuỗi `"{app.domain}"` trong code | CORS không khớp | `${...}` chỉ thay thế trong `@Value`/yaml, không phải trong Java |
| Khóa yaml `domain` nhưng record là `domains` | App không khởi động | Tên khóa phải khớp tên thành phần |
| Thiếu `@ConfigurationPropertiesScan` | `No qualifying bean of type JwtProperties` | Annotation `@ConfigurationProperties` không tự đăng ký |
| `SecretKeySpec(..., "HS256")` | Chạy được nhưng sai tên | Tên JCA là `HmacSHA256` |
| Cho `AuthorizationMethodPointcuts` / `check` theo tài liệu cũ | Không biên dịch | API khác ở Security 7.2: kiểm chứng bằng mã nguồn |

---

## 14. Bảng thuật ngữ nhanh

| Từ | Nghĩa |
|---|---|
| AOP | Aspect-Oriented Programming: chèn logic phụ vào method mà không sửa method |
| CGLIB | Thư viện tạo proxy bằng cách sinh lớp con lúc chạy |
| Advisor | Gói gồm pointcut (áp dụng ở đâu) và advice (chạy gì) |
| Pointcut | Bộ lọc chọn method hoặc lớp bị chèn logic |
| BeanPostProcessor | Móc của Spring chạy sau khi tạo bean, nơi bean bị thay bằng proxy |
| SpEL | Spring Expression Language, biểu thức trong chuỗi như `@PreAuthorize("...")` |
| CORS | Cross-Origin Resource Sharing: cho phép trang ở origin khác gọi API |
| CSRF | Cross-Site Request Forgery: giả mạo request nhờ cookie tự gửi của trình duyệt |
| JCA | Java Cryptography Architecture: bộ tên thuật toán của Java |
| JWKS | JSON Web Key Set: danh sách khóa công khai để kiểm chữ ký |
| DSL | Domain-Specific Language: cách viết cấu hình theo chuỗi gọi hàm |
| RFC 9457 | Chuẩn định dạng lỗi HTTP (`application/problem+json`), Spring gọi là `ProblemDetail` |
