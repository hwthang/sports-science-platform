# Schema xác thực: users và user_permissions

Bản có chú thích giải thích của `database/migrations/index.sql`. File migration giữ bản gọn, không comment.

```sql
-- =====================================================================
-- Bảng users: tài khoản đăng nhập.
-- Dự án đặt ddl-auto: none nên Hibernate không tự tạo bảng. Tên bảng và tên cột
-- ở đây phải khớp với entity (camelCase trong Java tự đổi sang snake_case).
-- Tên bảng là "users" vì "user" là từ khóa dành riêng của PostgreSQL.
--
-- Lưu ý: "if not exists" bỏ qua việc tạo nếu bảng đã tồn tại, kể cả khi bảng cũ
-- khác schema này. Khi đang sửa schema lặp đi lặp lại, hãy drop bảng cũ trước
-- (user_permissions trước, users sau vì có khóa ngoại), nếu không bạn sẽ tưởng
-- script đã chạy mà bảng vẫn là bản cũ.
-- =====================================================================
create table if not exists users (
  -- Khóa chính nội bộ. "generated always as identity" là cách chuẩn SQL để tự tăng
  -- (thay cho bigserial). "always": chèn id thủ công sẽ lỗi, tránh lệch bộ đếm.
  -- JPA dùng GenerationType.IDENTITY.
  id bigint generated always as identity primary key,

  -- Định danh công khai để lộ ra API, tránh để lộ id tuần tự (dễ bị dò đoán).
  -- gen_random_uuid() có sẵn từ PostgreSQL 13.
  -- "unique" bảo đảm không trùng và tạo index để tra cứu theo uuid nhanh.
  -- Không cần index một phần như username/email vì uuid sinh ngẫu nhiên, không
  -- ai cần dùng lại giá trị của hàng đã xóa.
  uuid uuid not null unique default gen_random_uuid(),

  -- Định danh đăng nhập. Không đặt "unique" ở cấp cột vì nó áp dụng cả cho hàng đã
  -- xóa mềm (username của người bị xóa sẽ không dùng lại được). Tính duy nhất
  -- được bảo đảm bằng unique index một phần ở dưới (users_username_unique).
  username varchar(255) not null,

  -- Cùng cách xử lý như username (users_email_unique ở dưới).
  -- Unique mặc định phân biệt hoa thường (A@x.com khác a@x.com), nên ràng buộc
  -- users_email_lowercase ở cuối bảng ép email phải là chữ thường. Code vẫn phải tự
  -- chuẩn hóa trước khi lưu và khi tra cứu, check chỉ là lưới an toàn của DB.
  email varchar(255) not null,

  -- Chỉ lưu hash BCrypt (chuỗi 60 ký tự), tuyệt đối không lưu mật khẩu gốc.
  -- 255 dư chỗ nếu sau này đổi thuật toán băm.
  password_hash varchar(255) not null,

  -- Khóa tài khoản mà không cần xóa dữ liệu.
  enabled boolean not null default true,

  -- Cột audit. Cùng bộ cột này sẽ lặp lại ở mọi bảng, tương ứng với BaseEntity.
  -- timestamptz lưu một thời điểm tuyệt đối (quy về UTC), ánh xạ sang Instant.
  created_at timestamptz not null default now(),

  -- "default now()" chỉ có tác dụng khi INSERT, không tự đổi khi UPDATE.
  -- Việc cập nhật do JPA auditing (@LastModifiedDate) làm. Các lệnh UPDATE tay
  -- hoặc native SQL bỏ qua cơ chế này nên cột sẽ không được cập nhật.
  updated_at timestamptz not null default now(),

  -- Người tạo / người sửa gần nhất: khóa ngoại tự tham chiếu về users(id).
  -- Cho phép null có chủ đích: admin seed bằng SQL, và người tự đăng ký thì lúc
  -- tạo chưa có ai đăng nhập.
  created_by bigint references users(id),
  updated_by bigint references users(id),

  -- Xóa mềm: null nghĩa là còn sống, có giá trị là thời điểm bị xóa.
  -- Một cột trả lời cả "có bị xóa không" lẫn "xóa lúc nào".
  -- Phía Hibernate lọc bằng @SQLRestriction("deleted_at is null"), còn native query
  -- phải tự thêm điều kiện này. Cột không khai báo default thì mặc định là null.
  deleted_at timestamptz,
  deleted_by bigint references users(id),

  constraint users_email_lowercase check (email = lower(email))
);

-- Unique index một phần (partial): chỉ ràng buộc trên các hàng còn sống
-- (deleted_at is null). Hàng đã xóa mềm không chiếm username/email nữa, nên người
-- khác (hoặc chính họ) đăng ký lại bằng giá trị cũ được. Đồng thời index này phục
-- vụ truy vấn đăng nhập theo username/email.
create unique index if not exists users_email_unique on users(email) where deleted_at is null;
create unique index if not exists users_username_unique on users(username) where deleted_at is null;


-- =====================================================================
-- Bảng user_permissions: mỗi dòng là một quyền của một user.
-- Ánh xạ JPA bằng @ElementCollection + @CollectionTable(name = "user_permissions"),
-- permission là enum lưu dạng chuỗi (@Enumerated(EnumType.STRING)).
-- Danh sách permission do code (enum) định nghĩa, nên DB không có bảng permissions
-- riêng để tránh hai nguồn sự thật bị lệch nhau.
-- =====================================================================
create table if not exists user_permissions (
  -- on delete cascade: xóa cứng user thì quyền đi theo. Với xóa mềm thì dòng
  -- này không bị ảnh hưởng, quyền vẫn nằm đó nhưng user đã bị ẩn khỏi truy vấn.
  user_id bigint not null references users(id) on delete cascade,

  -- Tên enum, ví dụ USER_READ. Không dùng số thứ tự (ORDINAL) vì đổi thứ tự enum
  -- sẽ làm sai dữ liệu cũ.
  permission varchar(255) not null,

  -- Khóa chính ghép: một user không thể có cùng một quyền hai lần. Index của nó
  -- (user_id, permission) cũng phục vụ truy vấn "quyền của user X" nên không cần
  -- tạo thêm index riêng cho user_id.
  primary key (user_id, permission)
);
```
