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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { authManager } from "@/lib/auth"
import { buildApiUrl } from "@/lib/config"
import { ArrowLeft, Plus, Pencil, Trash2, MapPin } from "lucide-react"
import { CONFIG } from "@/lib/config"

interface Habitat {
  id: number
  parentId?: number
  name: string
  imageUrl?: string
  happy: number
  tired: number
  hungry: number
  months?: number
  age?: number
  ageMin?: number
}

interface ParentHabitat {
  id: number
  name: string
}

export default function AdminHabitatsPage() {
  const router = useRouter()
  const [habitats, setHabitats] = useState<Habitat[]>([])
  const [parentHabitats, setParentHabitats] = useState<ParentHabitat[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [currentHabitat, setCurrentHabitat] = useState<Habitat | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    parentId: "",
    imageUrl: "",
    happy: "",
    tired: "",
    hungry: "",
    months: "",
    age: "",
    ageMin: "",
  })

  useEffect(() => {
    const checkAuth = () => {
      const user = authManager.getCurrentUser()
      if (!user?.isAdmin) {
        alert("No tienes permisos de administrador")
        router.push("/")
        return
      }
      loadHabitats()
      loadParentHabitats()
    }
    checkAuth()
  }, [router])

  const loadParentHabitats = async () => {
    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminHabitatsListIdName), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setParentHabitats(data)
      }
    } catch (error) {
      console.error("Error cargando lista de hábitats padre:", error)
    }
  }

  const loadHabitats = async () => {
    try {
      const token = authManager.getToken()
      if (!token) {
        router.push("/")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminHabitatsList), {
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
        setHabitats(data)
      } else if (response.status !== 404) {
        console.error("Error cargando hábitats:", response.status)
      }
    } catch (error) {
      console.error("Error cargando hábitats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setIsEditing(false)
    setCurrentHabitat(null)
    setFormData({
      name: "",
      parentId: "",
      imageUrl: "",
      happy: "",
      tired: "",
      hungry: "",
      months: "",
      age: "",
      ageMin: "",
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (habitat: Habitat) => {
    setIsEditing(true)
    setCurrentHabitat(habitat)
    setFormData({
      name: habitat.name,
      parentId: habitat.parentId?.toString() || "",
      imageUrl: habitat.imageUrl || "",
      happy: habitat.happy?.toString() || "",
      tired: habitat.tired?.toString() || "",
      hungry: habitat.hungry?.toString() || "",
      months: habitat.months?.toString() || "",
      age: habitat.age?.toString() || "",
      ageMin: habitat.ageMin?.toString() || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (habitatId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este hábitat?")) {
      return
    }

    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminHabitatsDelete, { habitatId }), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        alert("Hábitat eliminado correctamente")
        loadHabitats()
      } else {
        alert("Error al eliminar hábitat")
      }
    } catch (error) {
      console.error("Error eliminando hábitat:", error)
      alert("Error de conexión")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const token = authManager.getToken()
      if (!token) return

      const url = isEditing
        ? buildApiUrl(CONFIG.endpoints.adminHabitatsUpdate, { habitatId: currentHabitat?.id })
        : buildApiUrl(CONFIG.endpoints.adminHabitatsCreate)

      const body = isEditing
        ? {
            id: currentHabitat?.id,
            name: formData.name,
            parentId: formData.parentId ? Number.parseInt(formData.parentId) : null,
            imageUrl: formData.imageUrl,
            happy: formData.happy ? Number.parseInt(formData.happy) : 0,
            tired: formData.tired ? Number.parseInt(formData.tired) : 0,
            hungry: formData.hungry ? Number.parseInt(formData.hungry) : 0,
            months: formData.months ? Number.parseInt(formData.months) : 0,
            age: formData.age ? Number.parseInt(formData.age) : 0,
            ageMin: formData.ageMin ? Number.parseInt(formData.ageMin) : 0,
          }
        : {
            name: formData.name,
            parentId: formData.parentId ? Number.parseInt(formData.parentId) : null,
            imageUrl: formData.imageUrl,
            happy: formData.happy ? Number.parseInt(formData.happy) : 0,
            tired: formData.tired ? Number.parseInt(formData.tired) : 0,
            hungry: formData.hungry ? Number.parseInt(formData.hungry) : 0,
            months: formData.months ? Number.parseInt(formData.months) : 0,
            age: formData.age ? Number.parseInt(formData.age) : 0,
            ageMin: formData.ageMin ? Number.parseInt(formData.ageMin) : 0,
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
        alert(isEditing ? "Hábitat actualizado correctamente" : "Hábitat creado correctamente")
        setIsDialogOpen(false)
        await loadHabitats()
      } else {
        const error = await response.text()
        alert(`Error: ${error}`)
      }
    } catch (error) {
      console.error("Error guardando hábitat:", error)
      alert("Error de conexión")
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando hábitats...</p>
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
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Gestión de Hábitats</h1>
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
              Nuevo Hábitat
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {habitats.map((habitat) => (
            <Card key={habitat.id} className="cyber-border">
              <CardHeader>
                <CardTitle className="text-lg">{habitat.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {habitat.imageUrl && (
                  <div className="w-full">
                    <img
                      src={habitat.imageUrl || "/placeholder.svg"}
                      alt={habitat.name}
                      className="w-full h-32 object-cover rounded-md"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground">
                      <span className="font-semibold">Felicidad:</span> {habitat.happy || 0}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold">Cansancio:</span> {habitat.tired || 0}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold">Hambre:</span> {habitat.hungry || 0}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground">
                      <span className="font-semibold">Meses:</span> {habitat.months || 0}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold">Edad:</span> {habitat.age || 0}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold">Edad Mín:</span> {habitat.ageMin || 0}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold">Hábitat Padre:</span>{" "}
                    {habitat.parentId
                      ? parentHabitats.find((h) => h.id === habitat.parentId)?.name || habitat.parentId
                      : "Ninguno"}
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(habitat)} className="flex-1">
                    <Pencil className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(habitat.id)} className="flex-1">
                    <Trash2 className="w-4 h-4 mr-1" />
                    Eliminar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isEditing ? "Editar Hábitat" : "Crear Nuevo Hábitat"}</DialogTitle>
              <DialogDescription>
                {isEditing ? "Modifica los datos del hábitat." : "Completa los datos para crear un nuevo hábitat."}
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
                  <Label htmlFor="imageUrl">URL de Imagen (opcional)</Label>
                  <Input
                    id="imageUrl"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="happy">Felicidad</Label>
                    <Input
                      id="happy"
                      type="number"
                      value={formData.happy}
                      onChange={(e) => setFormData({ ...formData, happy: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="months">Meses</Label>
                    <Input
                      id="months"
                      type="number"
                      value={formData.months}
                      onChange={(e) => setFormData({ ...formData, months: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tired">Cansancio</Label>
                    <Input
                      id="tired"
                      type="number"
                      value={formData.tired}
                      onChange={(e) => setFormData({ ...formData, tired: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Edad</Label>
                    <Input
                      id="age"
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hungry">Hambre</Label>
                    <Input
                      id="hungry"
                      type="number"
                      value={formData.hungry}
                      onChange={(e) => setFormData({ ...formData, hungry: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ageMin">Edad Mínima</Label>
                    <Input
                      id="ageMin"
                      type="number"
                      value={formData.ageMin}
                      onChange={(e) => setFormData({ ...formData, ageMin: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parentId">Hábitat Padre (requerido)</Label>
                  <Select
                    value={formData.parentId}
                    onValueChange={(value) => setFormData({ ...formData, parentId: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un hábitat padre" />
                    </SelectTrigger>
                    <SelectContent>
                      {parentHabitats.map((parent) => (
                        <SelectItem key={parent.id} value={parent.id.toString()}>
                          {parent.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
