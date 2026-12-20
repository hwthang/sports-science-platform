package com.ssp.dto.auth;

import com.ssp.dto.user.UserResponseDto;

public record LoginResponseDto(
        String accessToken,
        String tokenType,
        long expiresIn,
        UserResponseDto user
) {
}
