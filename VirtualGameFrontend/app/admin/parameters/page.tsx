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
import { ArrowLeft, Plus, Pencil, Trash2, Settings } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Parameter {
  id: number
  keyName: string
  keyType: string
  keyValue: string
  keyDescription?: string
}

export default function AdminParametersPage() {
  const router = useRouter()
  const [parameters, setParameters] = useState<Parameter[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [currentParameter, setCurrentParameter] = useState<Parameter | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    type: "STRING",
    value: "",
    description: "",
  })

  useEffect(() => {
    const checkAuth = () => {
      const user = authManager.getCurrentUser()
      if (!user?.isAdmin) {
        alert("No tienes permisos de administrador")
        router.push("/")
        return
      }
      loadParameters()
    }
    checkAuth()
  }, [router])

  const loadParameters = async () => {
    try {
      const token = authManager.getToken()
      if (!token) {
        router.push("/")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminParametersList), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.status === 401 || response.status === 403) {
        alert("Sesión expirada")
        router.push("/")
        return
      }

      if (response.ok) {
        const data = await response.json()
        setParameters(data)
      } else if (response.status !== 404) {
        console.error("Error cargando parámetros:", response.status)
      }
    } catch (error) {
      console.error("Error cargando parámetros:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setIsEditing(false)
    setCurrentParameter(null)
    setFormData({
      name: "",
      type: "STRING",
      value: "",
      description: "",
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (parameter: Parameter) => {
    setIsEditing(true)
    setCurrentParameter(parameter)
    setFormData({
      name: parameter.keyName,
      type: parameter.keyType,
      value: parameter.keyValue,
      description: parameter.keyDescription || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (parameterId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este parámetro?")) {
      return
    }

    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminParametersDelete, { parameterId }), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        alert("Parámetro eliminado correctamente")
        loadParameters()
      } else {
        alert("Error al eliminar parámetro")
      }
    } catch (error) {
      console.error("Error eliminando parámetro:", error)
      alert("Error de conexión")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const token = authManager.getToken()
      if (!token) return

      const url = isEditing
        ? buildApiUrl(CONFIG.endpoints.adminParametersUpdate, { parameterId: currentParameter?.id })
        : buildApiUrl(CONFIG.endpoints.adminParametersCreate)

      const body = isEditing
        ? {
            id: currentParameter?.id,
            keyName: formData.name,
            keyType: formData.type,
            keyValue: formData.value,
            keyDescription: formData.description,
          }
        : {
            keyName: formData.name,
            keyType: formData.type,
            keyValue: formData.value,
            keyDescription: formData.description,
          }

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      })

      if (response.ok) {
        alert(isEditing ? "Parámetro actualizado correctamente" : "Parámetro creado correctamente")
        setIsDialogOpen(false)
        loadParameters()
      } else {
        const error = await response.text()
        alert(`Error: ${error}`)
      }
    } catch (error) {
      console.error("Error guardando parámetro:", error)
      alert("Error de conexión")
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando parámetros...</p>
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
            <Settings className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Parámetros del Sistema</h1>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/admin")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver
            </Button>
            <Button onClick={handleCreate} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nuevo Parámetro
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {parameters.map((parameter) => (
            <Card key={parameter.id} className="cyber-border">
              <CardHeader>
                <CardTitle className="text-lg">{parameter.keyName}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold">Valor:</span> {parameter.keyValue}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold">Tipo:</span> {parameter.keyType}
                  </p>
                  {parameter.keyDescription && (
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold">Descripción:</span> {parameter.keyDescription}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(parameter)} className="flex-1">
                    <Pencil className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(parameter.id)} className="flex-1">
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
              <DialogTitle>{isEditing ? "Editar Parámetro" : "Crear Nuevo Parámetro"}</DialogTitle>
              <DialogDescription>
                {isEditing ? "Modifica los datos del parámetro." : "Completa los datos para crear un nuevo parámetro."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STRING">STRING</SelectItem>
                      <SelectItem value="INTEGER">INTEGER</SelectItem>
                      <SelectItem value="LONG">LONG</SelectItem>
                      <SelectItem value="DOUBLE">DOUBLE</SelectItem>
                      <SelectItem value="FLOAT">FLOAT</SelectItem>
                      <SelectItem value="BOOLEAN">BOOLEAN</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="value">Valor</Label>
                  <Input
                    id="value"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descripción (opcional)</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
