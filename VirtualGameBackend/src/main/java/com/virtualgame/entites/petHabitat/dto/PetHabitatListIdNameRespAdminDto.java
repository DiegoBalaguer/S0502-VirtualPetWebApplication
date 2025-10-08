package com.virtualgame.entites.petHabitat.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record PetHabitatListIdNameRespAdminDto(
        @Schema(description = "PetHabitat identifier", example = "1001")
        Long id,

        @Schema(description = "PetHabitat name", example = "RUN")
        String name) {
}