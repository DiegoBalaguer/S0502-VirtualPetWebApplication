package com.virtualgame.entites.petUser.mapper;

import com.virtualgame.entites.petAction.PetActionServiceImpl;
import com.virtualgame.entites.petAction.dto.PetActionRespAdminDto;
import com.virtualgame.entites.petEntity.PetServiceImpl;
import com.virtualgame.entites.petEntity.dto.PetRespAdminDto;
import com.virtualgame.entites.petHabitat.PetHabitatServiceImpl;
import com.virtualgame.entites.petHabitat.dto.PetHabitatRespAdminDto;
import com.virtualgame.entites.petImage.PetImageServiceImpl;
import com.virtualgame.entites.petImage.dto.PetImageRequestDto;
import com.virtualgame.entites.petImage.dto.PetImageRespAdminDto;
import com.virtualgame.entites.petUser.PetUser;
import com.virtualgame.config.properties.AppProperties;
import lombok.RequiredArgsConstructor;
import org.mapstruct.Named;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PetUserRespTaskAdminDtoMapperUtils {

    private final PetServiceImpl petServiceImpl;
    private final PetActionServiceImpl petActionServiceImpl;
    private final PetHabitatServiceImpl petHabitatServiceImpl;
    private final PetImageServiceImpl petImageServiceImpl;
    private final AppProperties appProperties;

    @Named("mapPetTypeName")
    public String mapPetTypeName(PetUser petUser) {
        PetRespAdminDto petDto = petServiceImpl.findPetEntityById(petUser.getPetTypeId());
        return petDto != null ? petDto.name() : null;
    }

    @Named("mapPetActionName")
    public String mapPetActionName(PetUser petUser) {
        PetActionRespAdminDto actionDto = petActionServiceImpl.findPetActionById(petUser.getPetActionId());
        return actionDto != null ? actionDto.name() : null;
    }

    @Named("mapPetHabitatName")
    public String mapPetHabitatName(PetUser petUser) {
        PetHabitatRespAdminDto habitatDto = petHabitatServiceImpl.findPetHabitatById(petUser.getPetHabitatId());
        return habitatDto != null ? habitatDto.name() : null;
    }

    @Named("mapPetHabitatParentId")
    public Long mapPetHabitatParentId(PetUser petUser) {
        PetHabitatRespAdminDto habitatDto = petHabitatServiceImpl.findPetHabitatById(petUser.getPetHabitatId());
        return habitatDto != null ? habitatDto.parentId() : null;
    }

    @Named("mapPetHabitatImageUrl")
    public String mapPetHabitatImageUrl(PetUser petUser) {
        PetHabitatRespAdminDto habitatDto = petHabitatServiceImpl.findPetHabitatById(petUser.getPetHabitatId());
        return habitatDto != null ? habitatDto.imageUrl() : null;
    }

    @Named("mapPetImageUrl")
    public String mapPetImageUrl(PetUser petUser) {
        PetImageRequestDto requestDto = new PetImageRequestDto(petUser.getPetTypeId(), petUser.getAge());
        PetImageRespAdminDto imageDto = petImageServiceImpl.findPetImageUrlForAgeByIdAndAge(requestDto);
        return imageDto != null ? imageDto.imageUrl() : null;
    }

    @Named("mapHappyRepsMax")
    public Integer mapHappyRepsMax(PetUser petUser) {
        return appProperties.getDefaultPetHappyDangerReps();
    }

    @Named("mapTiredMax")
    public Integer mapTiredMax(PetUser petUser) {
        return appProperties.getDefaultPetTiredDangerReps();
    }

    @Named("mapHungryRepsMax")
    public Integer mapHungryRepsMax(PetUser petUser) {
        return appProperties.getDefaultPetHungryDangerReps();
    }
}
