package com.virtualgame.entites.petUser.mapper;

import com.virtualgame.entites.petUser.PetUser;
import com.virtualgame.entites.petUser.dto.PetUserRespTaskAdminDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring",
        uses = PetUserRespTaskAdminDtoMapperUtils.class,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface PetUserRespTaskAdminDtoMapper {

    PetUser toEntity(PetUserRespTaskAdminDto dto);

    @Mapping(target = "petTypeName", source = "petUser", qualifiedByName = "mapPetTypeName")
    @Mapping(target = "petActionName", source = "petUser", qualifiedByName = "mapPetActionName")
    @Mapping(target = "petHabitatName", source = "petUser", qualifiedByName = "mapPetHabitatName")
    @Mapping(target = "petHabitatParentId", source = "petUser", qualifiedByName = "mapPetHabitatParentId")
    @Mapping(target = "petHabitatImageUrl", source = "petUser", qualifiedByName = "mapPetHabitatImageUrl")
    @Mapping(target = "imageUrl", source = "petUser", qualifiedByName = "mapPetImageUrl")
    @Mapping(target = "happyRepsMax", source = "petUser", qualifiedByName = "mapHappyRepsMax")
    @Mapping(target = "tiredMax", source = "petUser", qualifiedByName = "mapTiredMax")
    @Mapping(target = "hungryRepsMax", source = "petUser", qualifiedByName = "mapHungryRepsMax")
    PetUserRespTaskAdminDto toDto(PetUser petUser);
}
