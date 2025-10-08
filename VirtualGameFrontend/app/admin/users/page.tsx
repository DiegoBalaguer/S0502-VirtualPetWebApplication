"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { authManager } from "@/lib/auth"
import { CONFIG, buildApiUrl } from "@/lib/config"
import { ArrowLeft, Plus, Pencil, Trash2, Users } from "lucide-react"
import { extractErrorMessage } from "@/lib/error-handler"
import Image from "next/image"

interface User {
  id: number
  username: string
  email: string
  imageUrl?: string
  roleList: string
}

export default function AdminUsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  })

  useEffect(() => {
    const checkAuth = () => {
      const user = authManager.getCurrentUser()
      if (!user?.isAdmin) {
        alert("No tienes permisos de administrador")
        router.push("/")
        return
      }
      loadUsers()
    }
    checkAuth()
  }, [router])

  const loadUsers = async () => {
    try {
      const token = authManager.getToken()
      if (!token) {
        router.push("/")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminUsersList), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      } else {
        console.error("Error cargando usuarios:", response.status)
      }
    } catch (error) {
      console.error("Error cargando usuarios:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setIsEditing(false)
    setCurrentUser(null)
    setFormData({
      username: "",
      email: "",
      password: "",
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (user: User) => {
    setIsEditing(true)
    setCurrentUser(user)
    setFormData({
      username: user.username,
      email: user.email,
      password: "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (userId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este usuario?")) {
      return
    }

    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminUsersDelete, { userId }), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        alert("Usuario eliminado correctamente")
        loadUsers()
      } else {
        const errorMessage = await extractErrorMessage(response)
        alert(`Error al eliminar usuario: ${errorMessage}`)
      }
    } catch (error) {
      console.error("Error eliminando usuario:", error)
      alert("Error de conexión")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const token = authManager.getToken()
      if (!token) return

      const url = isEditing
        ? buildApiUrl(CONFIG.endpoints.adminUsersUpdate, { userId: currentUser?.id })
        : buildApiUrl(CONFIG.endpoints.register)

      const body = isEditing
        ? {
            username: formData.username,
            email: formData.email,
            ...(formData.password && { password: formData.password }),
          }
        : {
            username: formData.username,
            email: formData.email,
            password: formData.password,
            photoUrl: null,
            roleRequest: {
              roles: ["ROLE_USER"],
            },
          }

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          ...(isEditing && { Authorization: `Bearer ${token}` }),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      })

      if (response.ok) {
        alert(isEditing ? "Usuario actualizado correctamente" : "Usuario creado correctamente")
        setIsDialogOpen(false)
        loadUsers()
      } else {
        const errorMessage = await extractErrorMessage(response)
        alert(`Error: ${errorMessage}`)
      }
    } catch (error) {
      console.error("Error guardando usuario:", error)
      alert("Error de conexión")
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando usuarios...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Gestión de Usuarios</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/admin")} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Volver
            </Button>
            <Button onClick={handleCreate} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nuevo Usuario
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <Card key={user.id} className="cyber-border">
              <CardHeader>
                <CardTitle className="text-lg">{user.username}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 mb-4">
                  <div className="flex-shrink-0">
                    <Image
                      src={user.imageUrl || CONFIG.images.defaultUser}
                      alt={user.username}
                      width={80}
                      height={80}
                      className="rounded-lg object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <p className="text-sm text-muted-foreground truncate">
                      <span className="font-semibold">Email:</span> {user.email}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(user)} className="flex-1">
                    <Pencil className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(user.id)} className="flex-1">
                    <Trash2 className="w-4 h-4 mr-1" />
                    Eliminar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEditing ? "Editar Usuario" : "Crear Nuevo Usuario"}</DialogTitle>
              <DialogDescription>
                {isEditing
                  ? "Modifica los datos del usuario. Deja la contraseña vacía si no quieres cambiarla."
                  : "Completa los datos para crear un nuevo usuario."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Nombre de usuario</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña {isEditing && "(dejar vacío para no cambiar)"}</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!isEditing}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">{isEditing ? "Actualizar" : "Crear"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  )
}
