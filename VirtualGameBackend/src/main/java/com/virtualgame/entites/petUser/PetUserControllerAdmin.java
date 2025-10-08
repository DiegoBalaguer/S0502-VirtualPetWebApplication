package com.virtualgame.entites.petUser;

import com.virtualgame.entites.petUser.dto.PetUserRespAdminDto;
import com.virtualgame.entites.petUser.dto.PetUserRespTaskAdminDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/petsusers")
@Tag(name = "API Manage Pets User (ADMIN)", description = "Endpoints for managing user pets")
public class PetUserControllerAdmin {

    private final PetUserServiceImpl petUserServiceImpl;


    @Operation(summary = "Get pet by ID", description = "Retrieves a specific pet by its ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pet found"),
            @ApiResponse(responseCode = "404", description = "Pet not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PetUserRespTaskAdminDto> findPetById(@PathVariable Long id) {
        PetUserRespTaskAdminDto pet = petUserServiceImpl.findPetUserById(id);
        return ResponseEntity.ok(pet);
    }

    @Operation(summary = "Get all pets", description = "Retrieves all pets from the system")
    @ApiResponse(responseCode = "200", description = "List of pets retrieved")
    @GetMapping("")
    public ResponseEntity<List<PetUserRespTaskAdminDto>> findAllPets() {
        List<PetUserRespTaskAdminDto> pets = petUserServiceImpl.findAllPetsUser();
        return ResponseEntity.ok(pets);
    }

    @Operation(summary = "Update pet", description = "Updates an existing pet")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pet updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input data"),
            @ApiResponse(responseCode = "404", description = "Pet not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<PetUserRespTaskAdminDto> updatePet(
            @PathVariable Long id,
            @RequestBody @Valid PetUserRespAdminDto fullDto) {

        PetUserRespTaskAdminDto updatedPet = petUserServiceImpl.updatePetUser(id, fullDto);
        return ResponseEntity.ok(updatedPet);
    }
/*
    @Operation(summary = "Soft delete pet", description = "Marks a pet as deleted (soft delete)")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pet soft deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Pet not found")
    })
    @PatchMapping("/soft/{id}")
    public ResponseEntity<Void> softDeletePet(
            @PathVariable Long id) {
        petUserServiceImpl.softDeletePetUserByUserId(id);
        return ResponseEntity.noContent().build();
    }
*/
    @Operation(summary = "Hard delete pet", description = "Permanently deletes a pet from the system")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pet deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Pet not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePet(@PathVariable Long id) {
        petUserServiceImpl.deletePetUserById(id);
        return ResponseEntity.noContent().build();
    }
}
