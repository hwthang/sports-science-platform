package com.ssp.dto.auth;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.ssp.utils.PasswordUtils;
import jakarta.validation.constraints.*;

public record LoginRequestDto(
        @NotBlank @Size(max = 50) @Pattern(regexp = "[A-Za-z0-9_.]+") String username,
        @NotBlank @Size(max = 72) String password
) {
    @Override
    public String toString() {
        return "LoginRequest[username=" + username + ", " + "password=***]";
    }

    public LoginRequestDto {
        password = PasswordUtils.normalize(password);
    }

    @AssertTrue(message = "password must be at most " + PasswordUtils.MAX_BYTES + " bytes in UTF-8")
    @JsonIgnore
    public boolean isPasswordWithinByteLimit() {
        return PasswordUtils.isWithinByteLimit(password);
    }
}
