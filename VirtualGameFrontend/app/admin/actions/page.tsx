"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { authManager } from "@/lib/auth"
import { buildApiUrl } from "@/lib/config"
import { ArrowLeft, Plus, Pencil, Trash2, Zap } from "lucide-react"
import { CONFIG } from "@/lib/config"

interface Action {
  id: number
  name: string
  imageUrl?: string
  happy: number
  tired: number
  hungry: number
  months: number
  age: number
  ageMin: number
  habitatId?: number | null
}

interface HabitatParent {
  id: number
  name: string
}

export default function AdminActionsPage() {
  const router = useRouter()
  const [actions, setActions] = useState<Action[]>([])
  const [habitatsParent, setHabitatsParent] = useState<HabitatParent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [currentAction, setCurrentAction] = useState<Action | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    imageUrl: "",
    happy: "",
    tired: "",
    hungry: "",
    months: "",
    age: "",
    ageMin: "",
    habitatId: null,
  })

  useEffect(() => {
    const checkAuth = () => {
      const user = authManager.getCurrentUser()
      if (!user?.isAdmin) {
        alert("No tienes permisos de administrador")
        router.push("/")
        return
      }
      loadActions()
      loadHabitatsParent()
    }
    checkAuth()
  }, [router])

  const loadActions = async () => {
    try {
      const token = authManager.getToken()
      if (!token) {
        router.push("/")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminActionsList), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setActions(data)
      } else {
        console.error("Error cargando acciones:", response.status)
      }
    } catch (error) {
      console.error("Error cargando acciones:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadHabitatsParent = async () => {
    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminHabitatsParentList), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setHabitatsParent(data)
      } else {
        console.error("Error cargando hábitats padre:", response.status)
      }
    } catch (error) {
      console.error("Error cargando hábitats padre:", error)
    }
  }

  const handleCreate = () => {
    setIsEditing(false)
    setCurrentAction(null)
    setFormData({
      name: "",
      imageUrl: "",
      happy: "",
      tired: "",
      hungry: "",
      months: "",
      age: "",
      ageMin: "",
      habitatId: null,
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (action: Action) => {
    setIsEditing(true)
    setCurrentAction(action)
    setFormData({
      name: action.name,
      imageUrl: action.imageUrl || "",
      happy: action.happy?.toString() || "",
      tired: action.tired?.toString() || "",
      hungry: action.hungry?.toString() || "",
      months: action.months?.toString() || "",
      age: action.age?.toString() || "",
      ageMin: action.ageMin?.toString() || "",
      habitatId: action.habitatId ? action.habitatId.toString() : "null",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (actionId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar esta acción?")) {
      return
    }

    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminActionsDelete, { actionId }), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        alert("Acción eliminada correctamente")
        loadActions()
      } else {
        alert("Error al eliminar acción")
      }
    } catch (error) {
      console.error("Error eliminando acción:", error)
      alert("Error de conexión")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const token = authManager.getToken()
      if (!token) return

      const url = isEditing
        ? buildApiUrl(CONFIG.endpoints.adminActionsUpdate, { actionId: currentAction?.id })
        : buildApiUrl(CONFIG.endpoints.adminActionsCreate)

      const body = isEditing
        ? {
            id: currentAction?.id,
            name: formData.name,
            imageUrl: formData.imageUrl,
            happy: formData.happy ? Number.parseInt(formData.happy) : 0,
            tired: formData.tired ? Number.parseInt(formData.tired) : 0,
            hungry: formData.hungry ? Number.parseInt(formData.hungry) : 0,
            months: formData.months ? Number.parseInt(formData.months) : 0,
            age: formData.age ? Number.parseInt(formData.age) : 0,
            ageMin: formData.ageMin ? Number.parseInt(formData.ageMin) : 0,
            habitatId: formData.habitatId,
          }
        : {
            name: formData.name,
            imageUrl: formData.imageUrl,
            happy: formData.happy ? Number.parseInt(formData.happy) : 0,
            tired: formData.tired ? Number.parseInt(formData.tired) : 0,
            hungry: formData.hungry ? Number.parseInt(formData.hungry) : 0,
            months: formData.months ? Number.parseInt(formData.months) : 0,
            age: formData.age ? Number.parseInt(formData.age) : 0,
            ageMin: formData.ageMin ? Number.parseInt(formData.ageMin) : 0,
            habitatId: formData.habitatId,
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
        alert(isEditing ? "Acción actualizada correctamente" : "Acción creada correctamente")
        setIsDialogOpen(false)
        await loadActions()
      } else {
        const error = await response.text()
        alert(`Error: ${error}`)
      }
    } catch (error) {
      console.error("Error guardando acción:", error)
      alert("Error de conexión")
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando acciones...</p>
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
            <Zap className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Gestión de Acciones</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/admin")} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Volver
            </Button>
            <Button onClick={handleCreate} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nueva Acción
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((action) => (
            <Card key={action.id} className="cyber-border">
              <CardHeader>
                <CardTitle className="text-lg">{action.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 mb-4">
                  {action.imageUrl && (
                    <div className="flex-shrink-0">
                      <img
                        src={action.imageUrl || "/placeholder.svg"}
                        alt={action.name}
                        className="w-24 h-24 object-cover rounded-md"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.src = CONFIG.images.defaultPet
                        }}
                      />
                    </div>
                  )}
                  <div className="flex-1 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                    <div className="space-y-1">
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Felicidad:</span> {action.happy || 0}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Cansancio:</span> {action.tired || 0}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Hambre:</span> {action.hungry || 0}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Meses:</span> {action.months || 0}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Edad:</span> {action.age || 0}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Edad mín:</span> {action.ageMin || 0}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mb-4 text-xs">
                  <p className="text-muted-foreground">
                    <span className="font-semibold">Hábitat:</span>{" "}
                    {action.habitatId
                      ? habitatsParent.find((h) => h.id === action.habitatId)?.name || `ID: ${action.habitatId}`
                      : "Ninguno"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(action)} className="flex-1">
                    <Pencil className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(action.id)} className="flex-1">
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
              <DialogTitle>{isEditing ? "Editar Acción" : "Crear Nueva Acción"}</DialogTitle>
              <DialogDescription>
                {isEditing ? "Modifica los datos de la acción." : "Completa los datos para crear una nueva acción."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="imageUrl">URL de Imagen</Label>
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
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tired">Cansancio</Label>
                    <Input
                      id="tired"
                      type="number"
                      value={formData.tired}
                      onChange={(e) => setFormData({ ...formData, tired: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hungry">Hambre</Label>
                    <Input
                      id="hungry"
                      type="number"
                      value={formData.hungry}
                      onChange={(e) => setFormData({ ...formData, hungry: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="months">Meses</Label>
                    <Input
                      id="months"
                      type="number"
                      value={formData.months}
                      onChange={(e) => setFormData({ ...formData, months: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">Edad</Label>
                    <Input
                      id="age"
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ageMin">Edad Mínima</Label>
                    <Input
                      id="ageMin"
                      type="number"
                      value={formData.ageMin}
                      onChange={(e) => setFormData({ ...formData, ageMin: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="habitatId">Hábitat (opcional)</Label>
                  <Select
                    value={formData.habitatId ? formData.habitatId.toString() : "null"}
                    onValueChange={(value) =>
                      setFormData({ ...formData, habitatId: value === "null" ? null : Number.parseInt(value) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar hábitat" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="null">Ninguno</SelectItem>
                      {habitatsParent.map((habitat) => (
                        <SelectItem key={habitat.id} value={habitat.id.toString()}>
                          {habitat.name}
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
