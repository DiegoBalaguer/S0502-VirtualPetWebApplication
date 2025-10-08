package com.virtualgame.security.user.roleEntity.dto;

import com.virtualgame.security.user.roleEntity.RoleEntity;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface RoleResponseAdminDtoMapper {

    RoleEntity toEntity(RoleResponseAdminDto dto);

    RoleResponseAdminDto toDto(RoleEntity entity);

}
