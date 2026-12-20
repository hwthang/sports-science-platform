package com.ssp.dto.user;

import com.ssp.common.constant.Permission;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record UserResponseDto(
        UUID uuid,
        String username,
        String email,
        Set<String> permissions,
        boolean enabled,
        Instant createdAt,
        Instant updatedAt
) {
}
