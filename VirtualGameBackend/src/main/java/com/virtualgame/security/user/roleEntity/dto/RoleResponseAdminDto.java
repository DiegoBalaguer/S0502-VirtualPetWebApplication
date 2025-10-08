package com.virtualgame.security.user.roleEntity.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record RoleResponseAdminDto(
        @Schema(description = "Role Id identifier in the system.", example = "1001")
        Long id,
        @Schema(description = "Role name", example = "ADMIN")
        String role_name) {
}