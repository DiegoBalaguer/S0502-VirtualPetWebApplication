package com.virtualgame.config.properties;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app-config")
@Getter
@Setter
public class AppProperties {

    // SYSTEM
    private Boolean heartbeatIsActive;
    private String heartbeatAddressHost;
    private String heartbeatEndPoint;
    private String heartbeatTimeInterval;
    private String defaultLanguageSystem;
    private String defaultLanguageUser;
    private Boolean languageTranslateWithDefault;

    // SECURITY

    private String securityDefaultSecurityJwtPrivateKey;
    private String securityDefaultSecurityJwtGeneratorUser;
    private Long securityDefaultSecurityJwtExpiration;

    // CORS

    private String corsDefaultListAllowedOriginPatterns;
    private String corsDefaultListAllowedHeaders;
    private String corsDefaultListAllowedMethods;
    private Boolean corsDefaultAllowCredentials;
    private Long corsDefaultMaxAge;
    private String corsDefaultRegisterCorsConfiguration;

    // USER

    private Long defaultUserLanguageId;
    private String defaultUserEntityImageUrl;
    private Boolean defaultUserEnabled;
    private Boolean defaultAccountNoExpired;
    private Boolean defaultAccountNoLocked;
    private Boolean defaultCredentialNoExpired;
    private String defaultRole;




    // ENTITIES

    private String defaultPetEntityImageUrl;
    private String defaultPetTypeImageUrl;
    private String defaultPetUserEntityImageUrl;

    private Integer defaultPetAgeDieDomedCity;
    private Integer defaultPetAgeDieMinOutside;
    private Integer defaultPetAgeDieMaxOutside;

    private Long defaultPetUserAction;
    private Long defaultPetUserHabitat;

    private Integer defaultPetMouthsToAge;

    private Integer defaultPetMonths;
    private Integer defaultPetAge;

    private Integer defaultPetHappy;
    private Integer defaultPetTired;
    private Integer defaultPetHungry;

    private Integer defaultPetHappyReps;
    private Integer defaultPetTiredReps;
    private Integer defaultPetHungryReps;

    private Integer defaultPetHappyMin;
    private Integer defaultPetHappyMax;
    private Integer defaultPetHappyDangerReps;

    private Integer defaultPetTiredMin;
    private Integer defaultPetTiredMax;
    private Integer defaultPetTiredDangerReps;

    private Integer defaultPetHungryMin;
    private Integer defaultPetHungryMax;
    private Integer defaultPetHungryDangerReps;


    private String defaultPetActionImageUrl;
    private Integer defaultPetActionHappy;
    private Integer defaultPetActionTired;
    private Integer defaultPetActionHungry;
    private Integer defaultPetActionMonths;
    private Integer defaultPetActionAge;
    private Integer defaultPetActionAgeMin;

    private Long defaultPetActionScape;
    private Long defaultPetActionReturn;

    private String defaultPetHabitatImageUrl;
    private Long defaultPetHabitatTop;
    private Long defaultPetHabitatParentId;
    private Integer defaultPetHabitatHappy;
    private Integer defaultPetHabitatTired;
    private Integer defaultPetHabitatHungry;
    private Integer defaultPetHabitatMonths;
    private Integer defaultPetHabitatAge;
    private Integer defaultPetHabitatAgeMin;

    private Long defaultPetHabitatDomedCityId;
    private Long defaultPetHabitatCarrouselId;
    private Long defaultPetHabitatEscapeId;

    private Long defaultPetHabitatSanctuaryId;
    private Long defaultPetHabitatCementerId;
    private Long defaultPetHabitatReturnId;

}
