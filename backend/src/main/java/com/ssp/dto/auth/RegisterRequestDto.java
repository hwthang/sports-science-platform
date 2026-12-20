package com.ssp.dto.auth;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.ssp.utils.PasswordUtils;
import jakarta.validation.constraints.*;

import java.util.Locale;

public record RegisterRequestDto(
        @NotBlank @Size(min = 3, max = 50) @Pattern(regexp = "[A-Za-z0-9_.]+") String username,
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(min = 8, max = 72) String password
) {
    @Override
    public String toString() {
        return "RegisterRequest[username=" + username + ", " + "email=" + email + ", " + "password=***]";
    }

    public RegisterRequestDto {
        password = PasswordUtils.normalize(password);
        if (email != null) {
            email = email.trim().toLowerCase(Locale.ROOT);
        }
    }

    @AssertTrue(message = "password must be at most " + PasswordUtils.MAX_BYTES + " bytes in UTF-8")
    @JsonIgnore
    public boolean isPasswordWithinByteLimit() {
        return PasswordUtils.isWithinByteLimit(password);
    }
}
