package com.virtualgame.entites.petAction;

import com.virtualgame.config.properties.AppProperties;
import com.virtualgame.entites.petAction.dto.*;
import com.virtualgame.entites.petAction.mapper.PetActionCreateDtoMapper;
import com.virtualgame.entites.petAction.mapper.PetActionRespAdminDtoMapper;
import com.virtualgame.entites.petAction.mapper.PetActionUpdateAdminDtoMapper;
import com.virtualgame.entites.petHabitat.PetHabitatServiceImpl;
import com.virtualgame.exception.exceptions.AlreadyExistsException;
import com.virtualgame.exception.exceptions.NotFoundException;
import com.virtualgame.security.user.auth.CurrentUserService;
import com.virtualgame.translation.TranslationManagerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PetActionServiceImpl {

    private final PetActionRepository petActionRepository;
    private final PetHabitatServiceImpl petHabitatServiceImpl;
    private final PetActionCreateDtoMapper petActionCreateDtoMapper;
    private final PetActionRespAdminDtoMapper petActionRespAdminDtoMapper;
    private final PetActionUpdateAdminDtoMapper petActionUpdateAdminDtoMapper;
    private final CurrentUserService currentUserService;
    private final TranslationManagerService translate;
    private final AppProperties appProperties;
    private static final String NAME_OBJECT = "petAction";

    public PetActionRespAdminDto createPetAction(PetActionCreateDto createDto) {
        log.debug(translate
                .getSys("Creating new {0} with name: {1}", NAME_OBJECT, createDto.name()));

        if (existsByName(createDto.name())) {
            String message = translate.
                    getSys("{0} with name {1} already exists", NAME_OBJECT, createDto.name());
            log.debug(message);
            throw new AlreadyExistsException(message);
        }

        PetAction createEntity = petActionCreateDtoMapper.toEntity(createDto);
        if (createEntity.getImageUrl() == null || createEntity.getImageUrl().isEmpty()) {
            createEntity.setImageUrl(appProperties.getDefaultPetActionImageUrl());
        }
        if (createEntity.getHappy() == null) createEntity.setHappy(appProperties.getDefaultPetActionHappy());
        if (createEntity.getTired() == null) createEntity.setTired(appProperties.getDefaultPetActionTired());
        if (createEntity.getHungry() == null) createEntity.setHungry(appProperties.getDefaultPetActionHungry());
        if (createEntity.getMonths() == null) createEntity.setMonths(appProperties.getDefaultPetActionMonths());
        if (createEntity.getAge() == null) createEntity.setAge(appProperties.getDefaultPetActionAge());
        if (createEntity.getAgeMin() == null) createEntity.setAgeMin(appProperties.getDefaultPetActionAgeMin());

        createEntity.setCreatedBy(currentUserService.getCurrentUserId());

        PetAction savedEntity = savePetAction(null, createEntity);

        log.debug(translate
                .getSys("Created {0} successfully with ID: {1} and name: {2}", NAME_OBJECT, savedEntity.getId(), savedEntity.getName()));

        return petActionRespAdminDtoMapper.toDto(savedEntity);
    }

    @Transactional(readOnly = true)
    protected Boolean existsByName(String name) {
        log.debug(translate
                .getSys("Find exists {0} with name: {1}", NAME_OBJECT, name));
        return petActionRepository.existsByName(name);
    }

    @Transactional(readOnly = true)
    protected PetAction findById(Long id) {
        log.debug(translate
                .getSys("Finding {0} by ID: {1}", NAME_OBJECT, id));
        return petActionRepository.findById(id)
                .orElseThrow(() -> {
                    String message = translate.getSys("Not found {0} with ID: {1}", NAME_OBJECT, id);
                    log.warn(message);
                    return new NotFoundException(message);
                });
    }

   // @Transactional(readOnly = true)
    @Cacheable(value = "petAction", key = "#id")
    public PetActionRespAdminDto findPetActionById(Long id) {
        log.debug(translate
                .getSys("Finding {0} by ID: {1}", NAME_OBJECT, id));
        PetAction findPetAction = petActionRepository.findById(id)
                .orElseThrow(() -> {
                    String message = translate.getSys("Not found {0} with ID: {1}", NAME_OBJECT, id);
                    log.warn(message);
                    return new NotFoundException(message);
                });
        return petActionRespAdminDtoMapper.toDto(findPetAction);
    }

    @Transactional(readOnly = true)
    public List<PetActionRespAdminDto> findAllPetAction() {
        log.debug(translate
                .getSys("Finding all {0}", NAME_OBJECT));

        List<PetAction> findEntities = petActionRepository.findAll();

        log.debug(translate
                .getSys("Found {0} units in {1}", findEntities.size(), NAME_OBJECT));

        return findEntities.stream()
                .map(petActionRespAdminDtoMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PetActionRespAdminDto> findPetActionByHabitatId(long habitatId) {
        log.debug(translate
                .getSys("Finding all {0}", NAME_OBJECT));

        Long habitatParentId = petHabitatServiceImpl.findParentId(habitatId);
        List<PetAction> findEntities = petActionRepository.findByHabitatIdOrParentIdOrHabitatIsNull(habitatId, habitatParentId);

        log.debug(translate
                .getSys("Found {0} units in {1}", findEntities.size(), NAME_OBJECT));

        return findEntities.stream()
                .map(petActionRespAdminDtoMapper::toDto)
                .toList();
    }

    @Transactional
    public PetActionRespAdminDto updatePetAction(Long id, PetActionUpdateDto updateDto) {
        log.debug(translate
                .getSys("Updating {0} with object: {1}", NAME_OBJECT, updateDto));

        PetAction existing = findById(id);
        petActionUpdateAdminDtoMapper.forUpdateEntityFromDto(updateDto, existing);

        PetAction updated = savePetAction(existing.getId(), existing);

        log.debug(translate
                .getSys("Updated successfully {0} with ID: {1}", NAME_OBJECT, id));
        return petActionRespAdminDtoMapper.toDto(updated);
    }

    public PetActionRespAdminDto deleteSoftPetAction(Long id) {
        log.debug(translate
                .getSys("Soft deleting {0} with ID: {1}", NAME_OBJECT, id));

        PetAction existing = findById(id);

        existing.setDeletedAt(LocalDateTime.now());
        existing.setDeletedBy(currentUserService.getCurrentUserId());

        PetAction updated = savePetAction(existing.getId(), existing);

        log.debug(translate
                .getSys("Soft deleted successfully {0} with ID: {1}", NAME_OBJECT, id));
        return petActionRespAdminDtoMapper.toDto(updated);
    }

    @CacheEvict(value = "petAction", key = "#id")
    @Transactional
    public void deletePetAction(Long id) {
        log.debug(translate
                .getSys("Hard deleting {0} with ID: {1}", NAME_OBJECT, id));

        petActionRepository.delete(findById(id));

        log.debug(translate
                .getSys("Hard deleted successfully {0} with ID: {1}", NAME_OBJECT, id));
    }

    @CacheEvict(value = "petAction", key = "#id", condition = "#id != null")
    @Transactional
    protected PetAction savePetAction(Long id, PetAction entitySave) {
        log.debug(translate
                .getSys("Saving {0}: {1}", NAME_OBJECT, entitySave));

        if (entitySave.getName() != null) entitySave.setName(entitySave.getName().toUpperCase());

        entitySave.setUpdatedBy(currentUserService.getCurrentUserId());

        PetAction savedEntity = petActionRepository.save(entitySave);

        log.debug(translate
                .getSys("Saved {0} successfully with ID: {1} and name: {2}", NAME_OBJECT, savedEntity.getId(), savedEntity.getName()));
        return savedEntity;
    }
}
