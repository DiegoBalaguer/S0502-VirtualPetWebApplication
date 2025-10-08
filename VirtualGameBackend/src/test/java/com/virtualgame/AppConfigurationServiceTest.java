package com.virtualgame;

import com.virtualgame.config.configApp.AppConfiguration;
import com.virtualgame.config.configApp.AppConfigurationRepository;
import com.virtualgame.config.configApp.AppConfigurationService;
import com.virtualgame.config.configApp.KeyTypeEnum;
import com.virtualgame.config.configApp.dto.AppConfigurationCreateDto;
import com.virtualgame.config.configApp.dto.AppConfigurationRespAdminDto;
import com.virtualgame.config.configApp.mapper.AppConfigurationCreateDtoMapper;
import com.virtualgame.config.configApp.mapper.AppConfigurationRespAdminDtoMapper;
import com.virtualgame.exception.exceptions.NotFoundException;
import com.virtualgame.translation.TranslationManagerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AppConfigurationServiceTest {

    @InjectMocks
    private AppConfigurationService appConfigurationService;

    @Mock
    private AppConfigurationRepository appConfigurationRepository;
    @Mock
    private AppConfigurationCreateDtoMapper appConfigurationCreateDtoMapper;
    @Mock
    private AppConfigurationRespAdminDtoMapper appConfigurationRespAdminDtoMapper;
    @Mock
    private TranslationManagerService translate;

    private AppConfigurationCreateDto createDto;
    private AppConfiguration mockEntity;
    private AppConfigurationRespAdminDto expectedRespDto;
    private final Long USER_ID = 1L;
    private final Long CONFIG_ID = 1001L;
    private final String KEY_NAME = "testKey";

    @BeforeEach
    void setUp() {
        createDto = new AppConfigurationCreateDto(KEY_NAME, "INTEGER", "10", "Test Description");

        mockEntity = AppConfiguration.builder()
                .id(CONFIG_ID)
                .keyName(KEY_NAME)
                .keyType(KeyTypeEnum.INTEGER)
                .keyValue("10")
                .keyDescription("Test Description")
                .build();

        expectedRespDto = new AppConfigurationRespAdminDto(CONFIG_ID, KEY_NAME, KeyTypeEnum.INTEGER, "10", "Test Description");
    }

    @Test
    @DisplayName("GIVEN una nueva AppConfigurationCreateDto y la clave no existe, WHEN se llama a 'create', THEN se guarda y se devuelve AppConfigurationRespAdminDto.")
    void create_Success() {
        // GIVEN:
        when(appConfigurationRepository.existsByKeyName(KEY_NAME)).thenReturn(false);
        when(appConfigurationCreateDtoMapper.toEntity(createDto)).thenReturn(mockEntity);
        when(appConfigurationRepository.save(any(AppConfiguration.class))).thenReturn(mockEntity);
        when(appConfigurationRespAdminDtoMapper.toDto(mockEntity)).thenReturn(expectedRespDto);

        // WHEN:
        AppConfigurationRespAdminDto result = appConfigurationService.create(createDto, USER_ID);

        // THEN:
        assertNotNull(result);
        assertEquals(CONFIG_ID, result.id());
        assertEquals(KEY_NAME, result.keyName());

        verify(appConfigurationRepository, times(1)).existsByKeyName(KEY_NAME);
        verify(appConfigurationRepository, times(1)).save(any(AppConfiguration.class));
        verify(appConfigurationCreateDtoMapper, times(1)).toEntity(createDto);
        verify(appConfigurationRespAdminDtoMapper, times(1)).toDto(mockEntity);
    }

    @Test
    @DisplayName("GIVEN una AppConfigurationCreateDto y la clave YA existe, WHEN se llama a 'create', THEN se lanza un RuntimeException.")
    void create_KeyAlreadyExists_ThrowsException() {
        // GIVEN:
        when(appConfigurationRepository.existsByKeyName(KEY_NAME)).thenReturn(true);
        when(translate.getSys(anyString(), anyString(), anyString())).thenReturn("Configuración con nombre '" + KEY_NAME + "' ya existe.");

        // WHEN & THEN:
        assertThrows(RuntimeException.class, () -> {
            appConfigurationService.create(createDto, USER_ID);
        });

        verify(appConfigurationRepository, times(1)).existsByKeyName(KEY_NAME);
        verify(appConfigurationRepository, never()).save(any(AppConfiguration.class));
    }

    @Test
    @DisplayName("GIVEN un ID existente, WHEN se llama a 'findAppConfigurationById', THEN se devuelve AppConfigurationRespAdminDto.")
    void findAppConfigurationById_Success() {
        // GIVEN:
        when(appConfigurationRepository.findById(CONFIG_ID)).thenReturn(Optional.of(mockEntity));
        when(appConfigurationRespAdminDtoMapper.toDto(mockEntity)).thenReturn(expectedRespDto);

        // WHEN:
        AppConfigurationRespAdminDto result = appConfigurationService.findAppConfigurationById(CONFIG_ID);

        // THEN:
        assertNotNull(result);
        assertEquals(expectedRespDto, result);

        verify(appConfigurationRepository, times(1)).findById(CONFIG_ID);
        verify(appConfigurationRespAdminDtoMapper, times(1)).toDto(mockEntity);
    }

    @Test
    @DisplayName("GIVEN un ID NO existente, WHEN se llama a 'findAppConfigurationById', THEN se lanza un NotFoundException.")
    void findAppConfigurationById_NotFound_ThrowsException() {
        // GIVEN:
        when(appConfigurationRepository.findById(CONFIG_ID)).thenReturn(Optional.empty());
        when(translate.getSys(anyString(), anyString(), anyLong())).thenReturn("No encontrado 'app parameters' con ID: " + CONFIG_ID);

        // WHEN & THEN:
        assertThrows(NotFoundException.class, () -> {
            appConfigurationService.findAppConfigurationById(CONFIG_ID);
        });

        verify(appConfigurationRepository, times(1)).findById(CONFIG_ID);
        verify(appConfigurationRespAdminDtoMapper, never()).toDto(any());
    }
}