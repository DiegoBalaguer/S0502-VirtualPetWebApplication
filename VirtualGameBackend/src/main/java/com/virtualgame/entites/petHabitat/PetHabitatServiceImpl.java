package com.virtualgame.entites.petHabitat;

import com.virtualgame.config.properties.AppProperties;
import com.virtualgame.entites.petHabitat.dto.*;
import com.virtualgame.entites.petHabitat.mapper.PetHabitatCreateDtoMapper;
import com.virtualgame.entites.petHabitat.mapper.PetHabitatRespAdminDtoMapper;
import com.virtualgame.entites.petHabitat.mapper.PetHabitatUpdateDtoMapper;
import com.virtualgame.exception.exceptions.AlreadyExistsException;
import com.virtualgame.exception.exceptions.NotFoundException;
import com.virtualgame.security.user.auth.CurrentUserService;
import com.virtualgame.translation.TranslationManagerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PetHabitatServiceImpl {

    private final PetHabitatRepository petHabitatRepository;
    private final PetHabitatCreateDtoMapper petHabitatCreateDtoMapper;
    private final PetHabitatRespAdminDtoMapper petHabitatRespAdminDtoMapper;
    private final PetHabitatUpdateDtoMapper petHabitatUpdateDtoMapper;
    private final CurrentUserService currentUserService;
    private final TranslationManagerService translate;
    private final AppProperties appProperties;

    public static final String ALL_HABITATS_KEY = "'allHabitatsList'"; // se han de dejar las comillas simples!!

    private static final String NAME_OBJECT = "pet habitat";


    public PetHabitatRespAdminDto createPetHabitat(PetHabitatCreateDto createDto) {
        log.debug(translate
                .getSys("Creating new {0} with name: {1}", NAME_OBJECT, createDto.name()));

        // TODO: añadir validación de entradas

        PetHabitat petHabitat = petHabitatCreateDtoMapper.toEntity(createDto);
        if (petHabitat.getImageUrl() == null || petHabitat.getImageUrl().isEmpty()) {
            petHabitat.setImageUrl(appProperties.getDefaultPetHabitatImageUrl());
        }
        if (petHabitat.getParentId() == null) petHabitat.setParentId(appProperties.getDefaultPetHabitatParentId());
        if (petHabitat.getHappy() == null) petHabitat.setHappy(appProperties.getDefaultPetHabitatHappy());
        if (petHabitat.getTired() == null) petHabitat.setTired(appProperties.getDefaultPetHabitatTired());
        if (petHabitat.getHungry() == null) petHabitat.setHungry(appProperties.getDefaultPetHabitatHungry());
        if (petHabitat.getMonths() == null) petHabitat.setMonths(appProperties.getDefaultPetHabitatMonths());
        if (petHabitat.getAge() == null) petHabitat.setAge(appProperties.getDefaultPetHabitatAge());
        if (petHabitat.getAgeMin() == null) petHabitat.setAgeMin(appProperties.getDefaultPetHabitatAgeMin());

        petHabitat.setCreatedBy(currentUserService.getCurrentUserId());
        petHabitat.setCreatedAt(LocalDateTime.now());

        PetHabitat savedEntity = save(petHabitat);
        log.info(translate
                .getSys("Created {0} successfully with ID: {1}", NAME_OBJECT, savedEntity.getId()));

        return petHabitatRespAdminDtoMapper.toDto(savedEntity);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "petHabitats", key = "#id")
    public PetHabitatRespAdminDto findPetHabitatById(Long id) {
        log.debug(translate
                .getSys("Finding {0} by ID: {1}", NAME_OBJECT, id));

        PetHabitat findEntity = findById(id);

        log.debug(translate
                .getSys("Found {0}: {1}", NAME_OBJECT, findEntity.getName()));
        return petHabitatRespAdminDtoMapper.toDto(findEntity);
    }


    @Transactional(readOnly = true)
    @Cacheable(value = "petHabitats", key = ALL_HABITATS_KEY)
    public List<PetHabitatRespAdminDto> findAllPetHabitat() {
        log.debug(translate
                .getSys("Finding all {0}", NAME_OBJECT));

        List<PetHabitat> petHabitatList = petHabitatRepository.findAll();
        log.info(translate
                .getSys("Found {0} {1}", petHabitatList.size(), NAME_OBJECT));

        return getListPetHabitatRespAdminDtoMapper(petHabitatList);
    }

    public List<PetHabitatRespAdminDto> findAllPetHabitatByParentIdWithHabitatId(Long habitatId) {
        Long parentId = findParentId(habitatId);
        return findAllPetHabitatByParentId(parentId);
    }


    @Transactional(readOnly = true)
    @Cacheable(value = "petHabitatsByParentId", key = "'PARENT_' + #parentId")
    public List<PetHabitatRespAdminDto> findAllPetHabitatByParentId(Long parentId) {
        log.debug(translate
                .getSys("Finding all by parentId List {0} by parentId: {1}", NAME_OBJECT, parentId));

        List<PetHabitat> petHabitatList = petHabitatRepository.findAllByParentId(parentId);

        log.info(translate
                .getSys("Found {0} {1}", petHabitatList.size(), NAME_OBJECT));

        return getListPetHabitatRespAdminDtoMapper(petHabitatList);
    }

    @Transactional(readOnly = true)
    public List<PetHabitatRespAdminDto> findAllPetHabitatWithoutTop() {
        log.debug(translate
                .getSys("Finding all {0} without Top with parentId: {1}", NAME_OBJECT, appProperties.getDefaultPetHabitatTop()));

        List<PetHabitat> petHabitatList = petHabitatRepository.findAllWithoutTop(appProperties.getDefaultPetHabitatTop());

        log.info(translate
                .getSys("Found {0} {1}", petHabitatList.size(), NAME_OBJECT));

        return getListPetHabitatRespAdminDtoMapper(petHabitatList);
    }

    @Transactional(readOnly = true)
    public List<PetHabitatRespAdminDto> findAllPetHabitatTop() {
        log.debug(translate
                .getSys("Finding all Top {0} with parentId: {1}", NAME_OBJECT, appProperties.getDefaultPetHabitatTop()));

        List<PetHabitat> petHabitatList = petHabitatRepository.findAllTop(appProperties.getDefaultPetHabitatTop());

        log.info(translate
                .getSys("Found {0} {1}", petHabitatList.size(), NAME_OBJECT));

        return getListPetHabitatRespAdminDtoMapper(petHabitatList);
    }

    public PetHabitatRespAdminDto updatePetHabitat(Long id, PetHabitatUpdateDto updateDto) {
        log.debug(translate
                .getSys("Updating {0} with ID: {1}", NAME_OBJECT, id));

        // TODO: añadir validación de entradas

        PetHabitat petHabitat = findById(id);
        petHabitatUpdateDtoMapper.forUpdateEntityFromDto(updateDto, petHabitat);

        PetHabitat updatedPetHabitat = save(petHabitat);
        log.info(translate
                .getSys("Updated successfully {0} with ID: {1}", NAME_OBJECT, id));

        return petHabitatRespAdminDtoMapper.toDto(updatedPetHabitat);
    }

    public void softDeletePetHabitat(Long id) {
        log.debug(translate
                .getSys("Soft deleting {0} with ID: {1}", NAME_OBJECT, id));

        PetHabitat petHabitat = findById(id);

        petHabitat.setDeletedAt(LocalDateTime.now());
        petHabitat.setDeletedBy(currentUserService.getCurrentUserId());

        save(petHabitat);
        log.info(translate
                .getSys("Soft deleted successfully {} with ID: {}", NAME_OBJECT, id));
    }

    @Transactional
    @Caching(
            evict = {
                    @CacheEvict(value = "petHabitats", key = "#id"),
                    @CacheEvict(value = "petHabitats", key = ALL_HABITATS_KEY),
                    @CacheEvict(value = "petHabitatsByParentId", key = "'PARENT_' + #parentId")
            })
    public void delete(Long id) {
        log.debug(translate
                .getSys("Hard deleting {0} with ID: {1}", NAME_OBJECT, id));

        PetHabitat entity = findById(id);
        Long parentId = entity.getParentId();

        petHabitatRepository.deleteById(id);
        log.info(translate
                .getSys("Hard deleted successfully {0} with ID: {1}", NAME_OBJECT, id));
    }

    //@Transactional(readOnly = true)
    //@Cacheable(value = "petHabitats", key = "#id")
    private PetHabitat findById(Long id) {
        log.debug(translate
                .getSys("Finding {0} by ID: {1}", NAME_OBJECT, id));
        return petHabitatRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(translate
                            .getSys("Not found {0} with ID: {1}", NAME_OBJECT, id));
                    return new NotFoundException("Not found " + NAME_OBJECT + " with ID: " + id);
                });
    }

    @Transactional
    @Caching(
            put = {@CachePut(value = "petHabitats", key = "#result.id")},
            evict = {
                    //@CacheEvict(value = "petHabitats", allEntries = true),
                    @CacheEvict(value = "petHabitats", key = ALL_HABITATS_KEY),
                    @CacheEvict(value = "petHabitatsByParentId", key = "'PARENT_' + #result.parentId")
            })
    public PetHabitat save(PetHabitat entitySave) {
        log.debug(translate
                .getSys("Saving {0}: {1}", NAME_OBJECT, entitySave));
        entitySave.setUpdatedAt(LocalDateTime.now());
        entitySave.setUpdatedBy(currentUserService.getCurrentUserId());

        if (entitySave.getName() != null) entitySave.setName(entitySave.getName().toUpperCase());
        PetHabitat result = petHabitatRepository.save(entitySave);
        return result;
    }

    private List<PetHabitatRespAdminDto> getListPetHabitatRespAdminDtoMapper(List<PetHabitat> petHabitatList) {
        return petHabitatList.stream()
                .map(petHabitatRespAdminDtoMapper::toDto)
                .toList();
    }


    public Long findParentId(Long petHabitatId) {
        log.debug(translate
                .getSys("Finding parentId {0} by ID: {1}", NAME_OBJECT, petHabitatId));

        PetHabitat petHabitat = findById(petHabitatId);

        return petHabitat.getParentId();
    }

    public boolean isInDomedCity(Long habitatId) {
        Long domedCityId = appProperties.getDefaultPetHabitatDomedCityId();
        PetHabitat petHabitat = findById(habitatId);
        return (petHabitat.getId().equals(domedCityId) || petHabitat.getParentId().equals(domedCityId));
    }

    public boolean isInSanctuary(Long habitatId) {
        Long sanctuaryId = appProperties.getDefaultPetHabitatSanctuaryId();
        PetHabitat petHabitat = findById(habitatId);
        return (petHabitat.getId().equals(sanctuaryId) || petHabitat.getParentId().equals(sanctuaryId));
    }
}
