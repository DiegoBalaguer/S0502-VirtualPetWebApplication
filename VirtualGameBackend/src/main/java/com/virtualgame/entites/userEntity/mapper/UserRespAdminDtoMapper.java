package com.virtualgame.entites.userEntity.mapper;

import com.virtualgame.entites.userEntity.UserEntity;
import com.virtualgame.entites.userEntity.dto.UserRespAdminDto;
import com.virtualgame.entites.userEntity.dto.UserRespUserDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring",
        uses = UserRespAdminDtoMapperUtils.class)
public interface UserRespAdminDtoMapper {

    UserEntity toEntity(UserRespAdminDto dto);

    @Mapping(target = "roleList", source = "entity", qualifiedByName = "mapRoles")
    UserRespAdminDto toDto(UserEntity entity);

    UserRespAdminDto toDtoByAdminDto(UserRespUserDto respDto);
}
