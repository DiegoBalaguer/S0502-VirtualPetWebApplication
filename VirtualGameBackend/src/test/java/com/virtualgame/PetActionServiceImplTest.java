package com.virtualgame;

import com.virtualgame.entites.petAction.PetAction;
import com.virtualgame.entites.petAction.PetActionRepository;
import com.virtualgame.entites.petAction.PetActionServiceImpl;
import com.virtualgame.entites.petAction.dto.*;
import com.virtualgame.entites.petAction.mapper.*;
import com.virtualgame.exception.exceptions.AlreadyExistsException;
import com.virtualgame.security.user.auth.CurrentUserService;
import com.virtualgame.translation.TranslationManagerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PetActionServiceImplTest {

    @InjectMocks
    private PetActionServiceImpl petActionServiceImpl;

    @Mock
    private PetActionRepository petActionRepository;
    @Mock
    private PetActionCreateDtoMapper petActionCreateDtoMapper;
    @Mock
    private PetActionRespAdminDtoMapper petActionRespAdminDtoMapper;
    @Mock
    private TranslationManagerService translate;
    @Mock
    private CurrentUserService currentUserService;

    private PetActionCreateDto createDto;
    private PetAction mockEntity;
    private PetActionRespAdminDto expectedRespDto;
    private final Long MOCK_USER_ID = 1L;
    private final String MOCK_NAME = "FEED_PET";
    private final String MOCK_MESSAGE = "Mensaje de traducción mockeado";

    @BeforeEach
    void setUp() {
        createDto = new PetActionCreateDto(MOCK_NAME, "image.png", 5, -5, 10, 1, 0, 15, 1);

        LocalDateTime now = LocalDateTime.now();
        mockEntity = PetAction.builder()
                .id(1L)
                .name(MOCK_NAME)
                .imageUrl("image.png")
                .happy(5).tired(-5).hungry(10)
                .months(1).age(0).ageMin(15).habitatId(1)
                .createdAt(now).createdBy(MOCK_USER_ID)
                .updatedAt(now)
                .build();

        expectedRespDto = new PetActionRespAdminDto(
                1L, MOCK_NAME, "image.png", 5, -5, 10, 1, 0, 15, 1);

        when(currentUserService.getCurrentUserId()).thenReturn(MOCK_USER_ID);

        when(translate.getSys(anyString(), any(Object[].class))).thenReturn(MOCK_MESSAGE);
    }

    @Test
    @DisplayName("GIVEN un DTO de creación y el nombre NO existe, WHEN se llama a 'createPetAction', THEN se guarda y se devuelve el DTO de respuesta.")
    void createPetAction_Success() {
        // GIVEN:
        when(petActionRepository.existsByName(MOCK_NAME)).thenReturn(false);
        when(petActionCreateDtoMapper.toEntity(createDto)).thenReturn(mockEntity);
        when(petActionRepository.save(any(PetAction.class))).thenReturn(mockEntity);
        when(petActionRespAdminDtoMapper.toDto(mockEntity)).thenReturn(expectedRespDto);

        // WHEN:
        PetActionRespAdminDto result = petActionServiceImpl.createPetAction(createDto);

        // THEN:
        assertNotNull(result);
        assertEquals(expectedRespDto.id(), result.id());

        verify(petActionRepository, times(1)).existsByName(MOCK_NAME);
        verify(petActionRepository, times(1)).save(any(PetAction.class));
        verify(petActionCreateDtoMapper, times(1)).toEntity(createDto);
        verify(petActionRespAdminDtoMapper, times(1)).toDto(mockEntity);
    }

    @Test
    @DisplayName("GIVEN un DTO de creación y el nombre YA existe, WHEN se llama a 'createPetAction', THEN se lanza un AlreadyExistsException.")
    void createPetAction_AlreadyExists_ThrowsException() {
        // GIVEN:
        when(petActionRepository.existsByName(MOCK_NAME)).thenReturn(true);

        // WHEN & THEN:
        RuntimeException exception = assertThrows(AlreadyExistsException.class, () -> {
            petActionServiceImpl.createPetAction(createDto);
        });

        assertEquals(MOCK_MESSAGE, exception.getMessage());

        verify(petActionRepository, times(1)).existsByName(MOCK_NAME);
        verify(petActionRepository, never()).save(any(PetAction.class));
    }

    @Test
    @DisplayName("GIVEN acciones existentes en el repositorio, WHEN se llama a 'findAllPetAction', THEN se devuelve una lista de PetActionRespAdminDto.")
    void findAllPetAction_Success() {
        // GIVEN:
        PetAction mockEntity2 = PetAction.builder().id(2L).name("CLEAN_PET").build();
        PetActionRespAdminDto expectedRespDto2 =
                new PetActionRespAdminDto(2L, "CLEAN_PET", null, 0, 0, 0, 0, 0, 0, 0);

        List<PetAction> mockEntities = Arrays.asList(mockEntity, mockEntity2);
        List<PetActionRespAdminDto> expectedDtos = Arrays.asList(expectedRespDto, expectedRespDto2);

        when(petActionRepository.findAll()).thenReturn(mockEntities);
        when(petActionRespAdminDtoMapper.toDto(mockEntity)).thenReturn(expectedRespDto);
        when(petActionRespAdminDtoMapper.toDto(mockEntity2)).thenReturn(expectedRespDto2);

        // WHEN:
        List<PetActionRespAdminDto> result = petActionServiceImpl.findAllPetAction();

        // THEN:
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals(MOCK_NAME, result.get(0).name());

        verify(petActionRepository, times(1)).findAll();
        verify(petActionRespAdminDtoMapper, times(2)).toDto(any(PetAction.class));
    }
}