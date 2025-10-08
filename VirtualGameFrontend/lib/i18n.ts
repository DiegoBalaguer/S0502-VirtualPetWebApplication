// Sistema de internacionalización simple
export const translations = {
  es: {
    // Navegación
    home: "Inicio",
    pets: "Habitantes",
    profile: "Perfil",
    admin: "Administración",
    logout: "Cerrar Sesión",

    // Autenticación
    login: "Iniciar Sesión",
    register: "Registrarse",
    email: "Correo Electrónico",
    password: "Contraseña",
    username: "Nombre de Usuario",

    // Mascotas
    myPets: "Mis Habitantes",
    myInhabitants: "Mis Habitantes",
    createPet: "Crear Habitante",
    petName: "Nombre del nuevo habitante",
    petType: "Tipo de habitante",
    happy: "Felicidad",
    tired: "Cansancio",
    hungry: "Hambre",

    // Estados
    alive: "Vivo",
    dead: "Muerto",
    danger: "Peligro",
    normal: "Normal",

    // Acciones
    save: "Guardar",
    cancel: "Cancelar",
    edit: "Editar",
    delete: "Eliminar",
    create: "Crear",

    // Mensajes
    cityOperating: "La ciudad está operando",
    welcomeMessage: "Bienvenido a Nueva Ciudad",

    back: "Volver",
    new: "Nuevo",
    update: "Actualizar",
    loading: "Cargando",
    success: "Éxito",
    confirm: "Confirmar",
    yes: "Sí",
    no: "No",
    search: "Buscar",
    filter: "Filtrar",
    sort: "Ordenar",
    actions: "Acciones",
    habitats: "Hábitats",
    parameters: "Parámetros",
    users: "Usuarios",
    inhabitants: "Habitantes",
    administration: "Administración",
    management: "Gestión",
    system: "Sistema",
    configuration: "Configuración",
    name: "Nombre",
    description: "Descripción",
    value: "Valor",
    status: "Estado",
    owner: "Propietario",
    image: "Imagen",
    optional: "opcional",
    required: "requerido",
    sessionExpired: "Sesión expirada",
    noPermissions: "No tienes permisos",
    confirmDelete: "¿Estás seguro de que quieres eliminar?",
    deleteSuccess: "Eliminado correctamente",
    deleteError: "Error al eliminar",
    createSuccess: "Creado correctamente",
    createError: "Error al crear",
    updateSuccess: "Actualizado correctamente",
    updateError: "Error al actualizar",
    connectionError: "Error de conexión",
    type: "Tipo", // Added update
  },

  en: {
    // Navegación
    home: "Home",
    pets: "Habitants",
    profile: "Profile",
    admin: "Administration",
    logout: "Logout",

    // Autenticación
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    username: "Username",

    // Mascotas
    myPets: "My Inhabitants",
    myInhabitants: "My Inhabitants",
    createPet: "Create Inhabitant",
    petName: "Inhabitant Name",
    petType: "Inhabitant Type",
    happy: "Happiness",
    tired: "Tiredness",
    hungry: "Hunger",

    // Estados
    alive: "Alive",
    dead: "Dead",
    danger: "Danger",
    normal: "Normal",

    // Acciones
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    create: "Create",

    // Mensajes
    cityOperating: "The city is operating",
    welcomeMessage: "Welcome to New City",

    back: "Back",
    new: "New",
    update: "Update",
    loading: "Loading",
    success: "Success",
    confirm: "Confirm",
    yes: "Yes",
    no: "No",
    search: "Search",
    filter: "Filter",
    sort: "Sort",
    actions: "Actions",
    habitats: "Habitats",
    parameters: "Parameters",
    users: "Users",
    inhabitants: "Inhabitants",
    administration: "Administration",
    management: "Management",
    system: "System",
    configuration: "Configuration",
    name: "Name",
    description: "Description",
    value: "Value",
    type: "Type", // Added update
    status: "Status",
    owner: "Owner",
    image: "Image",
    optional: "optional",
    required: "required",
    sessionExpired: "Session expired",
    noPermissions: "You don't have permissions",
    confirmDelete: "Are you sure you want to delete?",
    deleteSuccess: "Deleted successfully",
    deleteError: "Error deleting",
    createSuccess: "Created successfully",
    createError: "Error creating",
    updateSuccess: "Updated successfully",
    updateError: "Error updating",
    connectionError: "Connection error",
  },
}

class I18nManager {
  private currentLanguage = "es"

  setLanguage(lang: string) {
    this.currentLanguage = lang
    if (typeof window !== "undefined") {
      localStorage.setItem("ciudad_nueva_lang", lang)
    }
  }

  getCurrentLanguage(): string {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ciudad_nueva_lang")
      return saved || this.currentLanguage
    }
    return this.currentLanguage
  }

  t(key: string): string {
    const lang = this.getCurrentLanguage() as keyof typeof translations
    const langTranslations = translations[lang] || translations.es
    return (langTranslations as any)[key] || key
  }
}

export const i18n = new I18nManager()
