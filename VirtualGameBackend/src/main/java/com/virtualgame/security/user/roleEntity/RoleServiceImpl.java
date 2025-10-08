package com.virtualgame.security.user.roleEntity;

import com.virtualgame.entites.userEntity.UserEntity;
import com.virtualgame.security.user.roleEntity.dto.RoleResponseAdminDto;
import com.virtualgame.security.user.roleEntity.dto.RoleResponseAdminDtoMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RoleServiceImpl {

    private final RoleRepository roleRepository;
    private final RoleResponseAdminDtoMapper roleResponseAdminDtoMapper;
    private static final String NAME_OBJECT = "role";

    @Transactional(readOnly = true)
    public Set<RoleEntity> findRoleEntitiesByRoleEntityEnumIn(List<String> roleRequest) {
        return roleRepository.findRoleEntitiesByRoleEntityEnumIn(roleRequest).stream().collect(Collectors.toSet());
    }

    @Transactional(readOnly = true)
    public List<RoleResponseAdminDto> findAllRoles() {
        log.debug("Finding all {}", NAME_OBJECT);

        List<RoleEntity> roleEntities = roleRepository.findAll();
        log.info("Found {} {}", roleEntities.size(), NAME_OBJECT);

        return roleEntities.stream()
                .map(roleResponseAdminDtoMapper::toDto)
                .toList();
    }
}
