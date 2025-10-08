package com.virtualgame.entites.userEntity.mapper;

import com.virtualgame.entites.userEntity.UserEntity;
import com.virtualgame.entites.userEntity.dto.UserRespUserDto;
import com.virtualgame.entites.userEntity.dto.UserRespAdminDto;
import com.virtualgame.entites.userEntity.dto.UserUpdateAdminDto;

import org.mapstruct.Mapper;

@Mapper(componentModel = "spring", uses = {UserRespAdminDtoMapperUtils.class})
public interface UserRespUserDtoMapper {

    UserEntity toEntity(UserRespUserDto dto);

    UserRespUserDto toDto(UserEntity entity);

    UserRespUserDto toDtoByAdminDto(UserRespAdminDto adminDto);

    UserRespUserDto toDtoFromUpdateAdminDto(UserUpdateAdminDto userUpdateAdminDto);
}
