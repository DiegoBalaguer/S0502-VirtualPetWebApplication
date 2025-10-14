"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent } from "@/components/ui/card"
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

        <Card className="cyber-border">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {/* Header de la lista */}
              <div className="grid grid-cols-12 gap-4 p-4 bg-muted/30 font-semibold text-base">
                <div className="col-span-3">Nombre</div>
                <div className="col-span-1">Tipo</div>
                <div className="col-span-3">Valor</div>
                <div className="col-span-4">Descripción</div>
                <div className="col-span-1 text-right">Acciones</div>
              </div>

              {/* Filas de parámetros */}
              {parameters.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No hay parámetros configurados. Crea uno nuevo para comenzar.
                </div>
              ) : (
                parameters.map((parameter) => (
                  <div
                    key={parameter.id}
                    className="grid grid-cols-12 gap-4 p-4 hover:bg-muted/20 transition-colors items-center"
                  >
                    <div className="col-span-3 font-medium text-foreground text-base">{parameter.keyName}</div>
                    <div className="col-span-1 text-base text-muted-foreground">
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">{parameter.keyType}</span>
                    </div>
                    <div className="col-span-3 text-base text-foreground truncate" title={parameter.keyValue}>
                      {parameter.keyValue}
                    </div>
                    <div
                      className="col-span-4 text-base text-muted-foreground truncate"
                      title={parameter.keyDescription}
                    >
                      {parameter.keyDescription || "-"}
                    </div>
                    <div className="col-span-1 flex gap-2 justify-end">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(parameter)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(parameter.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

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
