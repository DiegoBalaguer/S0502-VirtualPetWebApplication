package com.virtualgame.entites.petHabitat;

import com.virtualgame.entites.petHabitat.dto.PetHabitatRespAdminDto;
import com.virtualgame.entites.petHabitat.dto.PetHabitatRespUserDto;
import com.virtualgame.entites.petHabitat.mapper.PetHabitatRespUserDtoMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/user/habitat")
@Tag(name = "API Manage PetHabitat (USER)", description = "Endpoints for managing petHabitat")
public class PetHabitatControllerUser {

    private final PetHabitatServiceImpl petHabitatServiceImpl;
    private final PetHabitatRespUserDtoMapper petHabitatRespUserDtoMapper;

    @Operation(summary = "Find petHabitat by ID", description = "Retrieves a specific petHabitat by its ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "pet habitat found"),
            @ApiResponse(responseCode = "404", description = "pet habitat not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PetHabitatRespUserDto> findPetHabitatById(@PathVariable Long id) {
        PetHabitatRespAdminDto petHabitat = petHabitatServiceImpl.findPetHabitatById(id);
        return ResponseEntity.ok(petHabitatRespUserDtoMapper.toDtoByAdminDto(petHabitat));
    }

    @Operation(summary = "Find all petHabitat by parentId", description = "Retrieves all petHabitat by parentId from the system")
    @ApiResponse(responseCode = "200", description = "List of pet habitat retrieved")
    @GetMapping("/moves/{habitatId}")
    public ResponseEntity<List<PetHabitatRespUserDto>> findAllPetHabitatByParentIdWithHabitatId(@PathVariable Long habitatId) {
        List<PetHabitatRespAdminDto> petEntities = petHabitatServiceImpl.findAllPetHabitatByParentIdWithHabitatId(habitatId);

        return ResponseEntity.ok(getListPetHabitatRespUserDto(petEntities));
    }

    @Operation(summary = "Find all Top petHabitat", description = "Retrieves all top petHabitat from the system")
    @ApiResponse(responseCode = "200", description = "List of pet habitat retrieved")
    @GetMapping("/top")
    public ResponseEntity<List<PetHabitatRespUserDto>> findAllTopPetHabitat() {
        List<PetHabitatRespAdminDto> petEntities = petHabitatServiceImpl.findAllPetHabitatTop();

        return ResponseEntity.ok(getListPetHabitatRespUserDto(petEntities));
    }

    private List<PetHabitatRespUserDto> getListPetHabitatRespUserDto(List<PetHabitatRespAdminDto> listAdminDto) {
        return listAdminDto.stream()
                .map(petHabitatRespUserDtoMapper::toDtoByAdminDto)
                .collect(Collectors.toList());
    }
}
