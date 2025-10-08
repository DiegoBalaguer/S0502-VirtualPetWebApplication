// Gestión de autenticación JWT
export interface User {
  id: number
  nombre: string
  email: string
  imageUrl?: string
  isAdmin?: boolean
  roles?: string[]
  roleList?: string
}

export interface AuthResponseDto {
  username: string // Email del usuario
  message: string
  jwt: string
  status: boolean
}

export interface UserRespUserDto {
  id: number
  username: string
  email: string
  imageUrl: string
  roleList: string
}

class AuthManager {
  private tokenKey = "ciudad_nueva_token"

  // Verificar si localStorage está disponible
  private isLocalStorageAvailable(): boolean {
    try {
      const test = "__localStorage_test__"
      localStorage.setItem(test, test)
      localStorage.removeItem(test)
      return true
    } catch {
      return false
    }
  }

  async setAuth(authResponse: AuthResponseDto) {
    console.log("[v0] Guardando token JWT")

    if (!authResponse.status || !authResponse.jwt) {
      throw new Error(`Error de autenticación: ${authResponse.message}`)
    }

    try {
      if (this.isLocalStorageAvailable()) {
        localStorage.setItem(this.tokenKey, authResponse.jwt)
        console.log("[v0] Token guardado correctamente")
      } else {
        throw new Error("localStorage no disponible")
      }
    } catch (error) {
      console.error("[v0] Error guardando token:", error)
      throw error
    }
  }

  // Obtener token
  getToken(): string | null {
    if (this.isLocalStorageAvailable()) {
      return localStorage.getItem(this.tokenKey)
    }
    return null
  }

  // Obtener usuario actual desde el token
  getCurrentUser(): User | null {
    const token = this.getToken()
    if (!token) return null

    try {
      const base64Url = token.split(".")[1]
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/")
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      )

      const payload = JSON.parse(jsonPayload)

      const roles = payload.roles || payload.authorities || []
      const isAdmin =
        roles.some((role: string) => role.toUpperCase() === "ROLE_ADMIN") ||
        (payload.roleList && payload.roleList.toUpperCase().includes("ROLE_ADMIN"))

      return {
        id: payload.id || payload.userId || 0,
        nombre: payload.name || payload.username || payload.sub || "Usuario",
        email: payload.email || payload.sub || "",
        imageUrl: payload.imageUrl,
        isAdmin: isAdmin,
        roles: roles,
        roleList: payload.roleList,
      }
    } catch (error) {
      console.error("[v0] Error decodificando token:", error)
      return null
    }
  }

  isAuthenticated(): boolean {
    const token = this.getToken()
    return !!token
  }

  // Verificar si es administrador
  isAdmin(): boolean {
    const user = this.getCurrentUser()
    return user?.isAdmin || false
  }

  // Cerrar sesión
  logout() {
    if (this.isLocalStorageAvailable()) {
      localStorage.removeItem(this.tokenKey)
    }
    if (typeof window !== "undefined") {
      window.location.href = "/"
    }
  }

  // Headers para peticiones autenticadas
  getAuthHeaders() {
    const token = this.getToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  }
}

export const authManager = new AuthManager()
