package com.virtualgame.entites.petHabitat.mapper;

import com.virtualgame.entites.petHabitat.PetHabitat;
import com.virtualgame.entites.petHabitat.dto.PetHabitatListIdNameRespAdminDto;
import com.virtualgame.entites.petHabitat.dto.PetHabitatRespAdminDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PetHabitatListIdNameRespAdminDtoMapper {

    PetHabitat toEntity(PetHabitatListIdNameRespAdminDto dto);

    PetHabitatListIdNameRespAdminDto toDto(PetHabitat entity);

    PetHabitatListIdNameRespAdminDto toDtoByAdminDto(PetHabitatRespAdminDto adminDto);
}

