package com.ssp.service.auth;

import com.ssp.common.constant.Permission;
import com.ssp.common.exception.DuplicateResourceException;
import com.ssp.common.exception.InvalidCredentialsException;
import com.ssp.dto.auth.LoginRequestDto;
import com.ssp.dto.auth.LoginResponseDto;
import com.ssp.dto.auth.RegisterRequestDto;
import com.ssp.dto.user.UserResponseDto;
import com.ssp.entity.user.User;
import com.ssp.mapper.user.UserMapper;
import com.ssp.repository.user.UserRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private static final String TOKEN_TYPE = "Bearer";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final UserMapper userMapper;

    private String dummyHash;

    @Transactional
    public UserResponseDto register(RegisterRequestDto req) {
        if (userRepository.existsByUsername(req.username())) {
            throw new DuplicateResourceException("Username already exists");
        }

        if (userRepository.existsByEmail((req.email()))) {
            throw new DuplicateResourceException("Email already exists");
        }

        User user = User.builder()
                .username(req.username())
                .email(req.email())
                .passwordHash(passwordEncoder.encode(req.password()))
                .build();

        user.grant(Permission.USER_GET_ME);

        try {
            userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            if (isUniqueViolation(ex)) {
                throw new DuplicateResourceException("Username or email already exists");
            }
            ;

            throw ex;
        }

        return userMapper.toResponse(user);
    }

    @Transactional(readOnly = true)
    public LoginResponseDto login(LoginRequestDto req) {
        User user = userRepository.findByUsername(req.username()).orElse(null);

        String hash = (user != null)
                ? user.getPasswordHash()
                : dummyHash;

        boolean passwordOk = passwordEncoder.matches(req.password(), hash);

        if (user == null || !passwordOk || !user.isEnabled()) {
            throw new InvalidCredentialsException();
        }

        TokenService.IssuedToken token = tokenService.issue(user);

        return new LoginResponseDto(token.value(), TOKEN_TYPE, token.expiresIn(), userMapper.toResponse(user));
    }

    /*------------*/
    @PostConstruct
    void initDummyHash() {
        this.dummyHash = passwordEncoder.encode("khong-ai-dung-chuoi-nay");
    }

    private boolean isUniqueViolation(DataIntegrityViolationException ex) {
        return ex.getCause() instanceof ConstraintViolationException cve
                && cve.getConstraintName() != null
                && cve.getConstraintName().endsWith("_unique");
    }
}
