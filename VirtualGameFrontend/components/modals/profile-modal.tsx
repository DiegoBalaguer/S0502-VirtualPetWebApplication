"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CONFIG, buildApiUrl } from "@/lib/config"
import { authManager, type User } from "@/lib/auth"
import { i18n } from "@/lib/i18n"
import { handleApiError } from "@/lib/error-handler"
import { Edit, Save, X, Lock, LogOut } from "lucide-react"

interface ProfileModalProps {
  isOpen: boolean
  onClose: () => void
  initialMode?: "view" | "edit" | "password"
}

export function ProfileModal({ isOpen, onClose, initialMode = "view" }: ProfileModalProps) {
  const [user, setUser] = useState<User | null>(null)
  const [mode, setMode] = useState<"view" | "edit" | "password">(initialMode)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Estados del formulario
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    imageUrl: "",
  })

  // Estados del cambio de contraseña
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    newPasswordRetype: "",
  })

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode)
      loadUserData()
    }
  }, [isOpen, initialMode])

  const loadUserData = async () => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser) return

    try {
      const response = await fetch(buildApiUrl(CONFIG.endpoints.userFind), {
        headers: authManager.getAuthHeaders(),
      })

      if (response.ok) {
        const userData = await response.json()
        const mappedUser: User = {
          id: userData.id,
          nombre: userData.username,
          email: userData.email,
          imageUrl: userData.imageUrl,
          isAdmin: currentUser.isAdmin,
        }

        setUser(mappedUser)
        setFormData({
          nombre: mappedUser.nombre || "",
          email: mappedUser.email || "",
          imageUrl: mappedUser.imageUrl || "",
        })
      }
    } catch (error) {
      console.error("Error loading user data:", error)
    }
  }

  const handleSaveProfile = async () => {
    if (!user) return

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(buildApiUrl(CONFIG.endpoints.userUpdate, { id: user.id }), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authManager.getAuthHeaders(),
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const updatedUser = await response.json()
        setUser(updatedUser)
        setMode("view")

        const currentAuth = authManager.getCurrentUser()
        if (currentAuth) {
          authManager.setAuth({
            jwt: authManager.getToken() || "",
            user: { ...currentAuth, ...updatedUser },
          })
        }
      } else {
        const errorMsg = await handleApiError(response)
        setError(errorMsg)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar")
    } finally {
      setIsLoading(false)
    }
  }

  const handleChangePassword = async () => {
    if (!user) return

    if (passwordData.newPassword !== passwordData.newPasswordRetype) {
      setError("Las contraseñas no coinciden")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(buildApiUrl(CONFIG.endpoints.userPassword, { id: user.id }), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authManager.getAuthHeaders(),
        },
        body: JSON.stringify({
          oldPassword: passwordData.oldPassword,
          newPassword: passwordData.newPassword,
          newPasswordRetype: passwordData.newPasswordRetype,
        }),
      })

      if (response.ok) {
        setMode("view")
        setPasswordData({
          oldPassword: "",
          newPassword: "",
          newPasswordRetype: "",
        })
        alert("Contraseña cambiada exitosamente")
      } else {
        const errorMsg = await handleApiError(response)
        setError(errorMsg)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cambiar contraseña")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    console.log("[v0] Botón de logout presionado")
    authManager.logout()
    console.log("[v0] Logout ejecutado, recargando página")
    window.location.reload()
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="cyber-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">{i18n.t("profile")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Avatar */}
          <div className="flex justify-center">
            <Avatar className="w-24 h-24 glow">
              <AvatarImage src={user.imageUrl || CONFIG.images.defaultUser} />
              <AvatarFallback className="bg-primary/20 text-primary text-2xl">
                {user.nombre?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Vista de información */}
          {mode === "view" && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Nombre</label>
                <p className="text-foreground">{user.nombre}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Email</label>
                <p className="text-foreground">{user.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => setMode("edit")} variant="outline" className="w-full">
                  <Edit className="w-4 h-4 mr-2" />
                  {i18n.t("edit")}
                </Button>
                <Button onClick={() => setMode("password")} variant="outline" className="w-full">
                  <Lock className="w-4 h-4 mr-2" />
                  Contraseña
                </Button>
              </div>

              <Button onClick={handleLogout} variant="destructive" className="w-full">
                <LogOut className="w-4 h-4 mr-2" />
                {i18n.t("logout")}
              </Button>
            </div>
          )}

          {/* Formulario de edición */}
          {mode === "edit" && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Nombre</label>
                <Input value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">URL de Imagen</label>
                <Input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                />
              </div>

              {error && <div className="text-destructive text-sm">{error}</div>}

              <div className="flex space-x-2">
                <Button onClick={handleSaveProfile} disabled={isLoading} className="flex-1 glow">
                  <Save className="w-4 h-4 mr-2" />
                  {i18n.t("save")}
                </Button>
                <Button onClick={() => setMode("view")} variant="outline" className="flex-1">
                  <X className="w-4 h-4 mr-2" />
                  {i18n.t("cancel")}
                </Button>
              </div>
            </div>
          )}

          {/* Formulario de cambio de contraseña */}
          {mode === "password" && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Contraseña Actual</label>
                <Input
                  type="password"
                  value={passwordData.oldPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Nueva Contraseña</label>
                <Input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Repetir Nueva Contraseña</label>
                <Input
                  type="password"
                  value={passwordData.newPasswordRetype}
                  onChange={(e) => setPasswordData({ ...passwordData, newPasswordRetype: e.target.value })}
                />
              </div>

              {error && <div className="text-destructive text-sm">{error}</div>}

              <div className="flex space-x-2">
                <Button onClick={handleChangePassword} disabled={isLoading} className="flex-1 glow">
                  <Save className="w-4 h-4 mr-2" />
                  Cambiar
                </Button>
                <Button onClick={() => setMode("view")} variant="outline" className="flex-1">
                  <X className="w-4 h-4 mr-2" />
                  {i18n.t("cancel")}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
