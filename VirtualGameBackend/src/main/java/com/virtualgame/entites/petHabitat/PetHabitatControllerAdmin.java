package com.virtualgame.entites.petHabitat;

import com.virtualgame.entites.petHabitat.dto.*;
import com.virtualgame.entites.petHabitat.mapper.PetHabitatListIdNameRespAdminDtoMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/habitat")
@Tag(name = "API Manage PetHabitat (ADMIN)", description = "Endpoints for managing petHabitat")
public class PetHabitatControllerAdmin {

    private final PetHabitatServiceImpl petHabitatServiceImpl;
    private final PetHabitatListIdNameRespAdminDtoMapper petHabitatListIdNameRespAdminDtoMapper;

    @Operation(summary = "Create a new petHabitat", description = "Creates a new petHabitat in the system")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "petHabitat created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping("")
    public ResponseEntity<PetHabitatRespAdminDto> createPetHabitat(
            @RequestBody @Valid PetHabitatCreateDto createDto) {

        PetHabitatRespAdminDto createdPetHabitat = petHabitatServiceImpl.createPetHabitat(createDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdPetHabitat);
    }

    @Operation(summary = "Find petHabitat by ID", description = "Retrieves a specific petHabitat by its ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "petHabitat found"),
            @ApiResponse(responseCode = "404", description = "petHabitat not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PetHabitatRespAdminDto> findPetHabitatById(@PathVariable Long id) {
        PetHabitatRespAdminDto petHabitat = petHabitatServiceImpl.findPetHabitatById(id);
        return ResponseEntity.ok(petHabitat);
    }

    @Operation(summary = "Find all petHabitat", description = "Retrieves all petHabitat from the system")
    @ApiResponse(responseCode = "200", description = "List of petHabitat retrieved")
    @GetMapping("")
    public ResponseEntity<List<PetHabitatRespAdminDto>> findAllPetEntities() {
        List<PetHabitatRespAdminDto> petHabitats = petHabitatServiceImpl.findAllPetHabitat();
        return ResponseEntity.ok(petHabitats);
    }

    @Operation(summary = "Update petHabitat", description = "Updates an existing petHabitat")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "petHabitat updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input data"),
            @ApiResponse(responseCode = "404", description = "petHabitat not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<PetHabitatRespAdminDto> updatePetHabitat(
            @PathVariable Long id,
            @RequestBody @Valid PetHabitatUpdateDto updateDto) {
        
        PetHabitatRespAdminDto updatedPetHabitat = petHabitatServiceImpl.updatePetHabitat(id, updateDto);
        return ResponseEntity.ok(updatedPetHabitat);
    }
/*
    @Operation(summary = "Soft delete petHabitat", description = "Marks a petHabitat as deleted (soft delete)")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "petHabitat soft deleted successfully"),
            @ApiResponse(responseCode = "404", description = "petHabitat not found")
    })

    @PatchMapping("/{id}")
    public ResponseEntity<Void> softDeletePetHabitat(
            @PathVariable Long id) {

        petHabitatServiceImpl.softDeletePetHabitat(id);
        return ResponseEntity.noContent().build();
    }
*/
    @Operation(summary = "Hard delete petHabitat", description = "Permanently deletes a petHabitat from the system")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "petHabitat deleted successfully"),
            @ApiResponse(responseCode = "404", description = "petHabitat not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> hardDeletePetHabitat(@PathVariable Long id) {
        petHabitatServiceImpl.delete(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Find all Top petHabitat", description = "Retrieves all top petHabitat from the system")
    @ApiResponse(responseCode = "200", description = "List of pet habitat retrieved")
    @GetMapping("/top")
    public ResponseEntity<List<PetHabitatListIdNameRespAdminDto>> findAllTopPetHabitat() {
        List<PetHabitatRespAdminDto> petEntities = petHabitatServiceImpl.findAllPetHabitatTop();
        return ResponseEntity.ok(getListPetHabitatListIdNameRespAdminDto(petEntities));
    }

    @Operation(summary = "Find all parent petHabitat without Top", description = "Retrieves all parent petHabitat without top from the system")
    @ApiResponse(responseCode = "200", description = "List of pet habitat retrieved")
    @GetMapping("/parent")
    public ResponseEntity<List<PetHabitatListIdNameRespAdminDto>> findAllParentPetHabitatWithoutTop() {
        List<PetHabitatRespAdminDto> petEntities = petHabitatServiceImpl.findAllPetHabitatWithoutTop();
        return ResponseEntity.ok(getListPetHabitatListIdNameRespAdminDto(petEntities));
    }

    @Operation(summary = "Find all parent petHabitat without Top", description = "Retrieves all parent petHabitat without top from the system")
    @ApiResponse(responseCode = "200", description = "List of pet habitat retrieved")
    @GetMapping("/list")
    public ResponseEntity<List<PetHabitatListIdNameRespAdminDto>> findAllParentPetHabitatList() {
        List<PetHabitatRespAdminDto> petEntities = petHabitatServiceImpl.findAllPetHabitat();
        return ResponseEntity.ok(getListPetHabitatListIdNameRespAdminDto(petEntities));
    }

    private List<PetHabitatListIdNameRespAdminDto> getListPetHabitatListIdNameRespAdminDto(List<PetHabitatRespAdminDto> listAdminDto) {
        return listAdminDto.stream()
                .map(petHabitatListIdNameRespAdminDtoMapper::toDtoByAdminDto)
                .collect(Collectors.toList());
    }

}
