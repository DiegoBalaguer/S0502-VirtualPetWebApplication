// Archivo de configuración centralizado
export const CONFIG = {
  // Host del servidor backend
  serverHost: "http://localhost:8080",

  // Endpoints completos de la API
  endpoints: {
    // Autenticación
    login: "/api/auth/login", // POST
    register: "/api/auth/register", // POST

    // Usuario (desde perfil usuario)
    userProfile: "/api/user/user", // GET
    userFind: "/api/user/user", // GET - Alias para cargar datos del perfil
    userUpdate: "/api/user/user", // PUT
    userPassword: "/api/user/user/password", // PATCH

    // Habitantes de usuario
    petUsersList: "/api/user/petsusers", // GET
    petUsersCreate: "/api/user/petsusers", // POST
    petUsersUpdate: "/api/user/petsusers/{id}", // PUT
    petUsersDelete: "/api/user/petsusers/{id}", // DELETE

    // Tipos de habitantes disponibles
    petList: "/api/user/pet", // GET - Renombrado de petTypesList a petList para coincidir con el DTO

    // Acciones y movimientos de habitantes
    actionList: "/api/user/action/actions/{parentId}", // GET
    habitatList: "/api/user/habitat/moves/{parentId}", // GET
    petUsersAction: "/api/user/petsusers/action", // PATCH
    petUsersMove: "/api/user/petsusers/move", // PATCH

    // Parámetros de configuración (usuario)
    parametersList: "/api/user/parameter", // GET

    // Administración - Usuarios
    adminUserProfile: "/api/admin/user/{userId}", // GET
    adminUsersList: "/api/admin/user", // GET
    adminUsersCreate: "/api/auth/register", // POST
    adminUsersUpdate: "/api/admin/user/{userId}", // PUT
    adminUsersDelete: "/api/admin/user/{userId}", // DELETE
    adminUsersPassword: "/api/admin/user/password/{userId}", // PATCH

    // Administración - Habitantes
    adminPetsList: "/api/admin/petsusers", // GET
    adminPetsUpdate: "/api/admin/petsusers/{petId}", // PUT
    adminPetsDelete: "/api/admin/petsusers/{id}", // DELETE

    // Administración - Parámetros
    adminParametersList: "/api/admin/parameter", // GET
    adminParametersFind: "/api/admin/parameter/{parameterId}", // GET
    adminParametersCreate: "/api/admin/parameter", // POST
    adminParametersUpdate: "/api/admin/parameter/{parameterId}", // PUT
    adminParametersDelete: "/api/admin/parameter/{parameterId}", // DELETE

    // Administración - Acciones
    adminActionsList: "/api/admin/action", // GET
    adminActionsFind: "/api/admin/action/{actionId}", // GET
    adminActionsCreate: "/api/admin/action", // POST
    adminActionsUpdate: "/api/admin/action/{actionId}", // PUT
    adminActionsDelete: "/api/admin/action/{actionId}", // DELETE

    // Administración - Hábitats
    adminHabitatsList: "/api/admin/habitat", // GET
    adminHabitatsFind: "/api/admin/habitat/{habitatId}", // GET
    adminHabitatsCreate: "/api/admin/habitat", // POST
    adminHabitatsUpdate: "/api/admin/habitat/{habitatId}", // PUT
    adminHabitatsDelete: "/api/admin/habitat/{habitatId}", // DELETE
    adminHabitatsParentList: "/api/admin/habitat/parent", // GET
    adminHabitatsListIdName: "/api/admin/habitat/list", // GET
  },

  // Imágenes y recursos
  images: {
    logo: "/images/logo.jpg",
    defaultPet: "/images/default-pet.jpg",
    defaultUser: "/images/default-user.jpg",
    loginBackground: "/images/login-background.jpg",
    habitats: {
      forest: "/images/habitats/forest.jpg",
      city: "/images/habitats/city.jpg",
      space: "/images/habitats/space.jpg",
    },
    pets: {
      maleChild: "/images/pets/male-child.jpg",
      maleYoung: "/images/pets/male-young.jpg",
      maleAdult: "/images/pets/male-adult.jpg",
      maleElder: "/images/pets/male-elder.jpg",
      femaleChild: "/images/pets/female-child.jpg",
      femaleYoung: "/images/pets/female-young.jpg",
      femaleAdult: "/images/pets/female-adult.jpg",
      femaleElder: "/images/pets/female-elder.jpg",
    },
  },

  // Configuración de la aplicación
  app: {
    name: "Nueva Ciudad",
    version: "1.0.0",
    defaultLanguage: "es",
  },
}

// Función helper para construir URLs completas
export const buildApiUrl = (endpoint: string, params?: Record<string, string | number>) => {
  let url = `${CONFIG.serverHost}${endpoint}`

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`{${key}}`, String(value))
    })
  }

  return url
}
