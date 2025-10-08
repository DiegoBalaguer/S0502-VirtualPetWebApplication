"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { CONFIG, buildApiUrl } from "@/lib/config"
import { authManager } from "@/lib/auth"
import { i18n } from "@/lib/i18n"
import { ArrowLeft, Heart, Battery, Utensils, AlertTriangle, Pencil, Trash2 } from "lucide-react"
import { getCachedPetImage } from "@/lib/pet-image"
import { MainLayout } from "@/components/layout/main-layout"
import { extractErrorMessage } from "@/lib/error-handler"

interface Pet {
  id: number
  name: string
  petType: string
  petTypeName?: string
  imageUrl: string
  happy: number
  tired: number
  hungry: number
  happyReps: number
  tiredReps: number
  hungryReps: number
  happyRepsMax: number
  tiredMax: number
  hungryRepsMax: number
  deathDate?: string
  deathReason?: string
  age: number
  months: number
  habitatId?: number
  petHabitatId?: number
  petHabitatName?: string
  petHabitatImageUrl?: string
  petActionId?: number
  petActionName?: string
}

interface DangerParams {
  defaultPetHappyDangerReps: number
  defaultPetTiredDangerReps: number
  defaultPetHungryDangerReps: number
}

interface Action {
  id: number
  name: string
  imageUrl?: string
  happy: number
  tired: number
  hungry: number
}

interface Habitat {
  id: number
  name: string
  description: string
  imageUrl?: string
  happy: number
  tired: number
  hungry: number
}

export default function PetDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [pet, setPet] = useState<Pet | null>(null)
  const [dangerParams, setDangerParams] = useState<DangerParams | null>(null)
  const [actions, setActions] = useState<Action[]>([])
  const [habitats, setHabitats] = useState<Habitat[]>([])
  const [petTypes, setPetTypes] = useState<{ id: number; name: string }[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExecutingAction, setIsExecutingAction] = useState(false)
  const [isMovingPet, setIsMovingPet] = useState(false)
  const [petImageUrl, setPetImageUrl] = useState<string>("")
  const [showDeathMessage, setShowDeathMessage] = useState(false)
  const [justDied, setJustDied] = useState(false)

  const [showEditDialog, setShowEditDialog] = useState(false)
  const [editName, setEditName] = useState("")
  const [editPetType, setEditPetType] = useState("")
  const [editAge, setEditAge] = useState(0)
  const [editMonths, setEditMonths] = useState(0)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const token = authManager.getToken()
    if (!token) {
      router.push("/")
      return
    }

    if (params.id) {
      loadPetData()
      loadPetTypes()
    }
  }, [params.id])

  useEffect(() => {
    if (pet) {
      console.log("[v0] Pet loaded, habitatId:", pet.habitatId || pet.petHabitatId)
      loadPetImage()
      if (pet.deathDate && pet.deathReason && !justDied) {
        console.log("[v0] Pet ya estaba muerta al cargar, no mostrar halo")
      }
      const habitatId = pet.habitatId || pet.petHabitatId
      if (habitatId && !pet.deathDate) {
        console.log("[v0] Pet has habitatId, loading actions and habitats for:", habitatId)
        loadActions()
        loadHabitats()
      }
    }
  }, [pet])

  const loadPetData = async () => {
    if (!params.id) {
      console.log("[v0] No hay ID de habitante disponible")
      return
    }

    try {
      await Promise.all([loadPet(), loadDangerParams()])
    } catch (error) {
      console.error("Error loading pet data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadPet = async () => {
    if (!params.id) return

    try {
      console.log("[v0] Cargando datos del habitante para ID:", params.id)
      const token = authManager.getToken()
      if (!token) {
        console.error("[v0] No hay token disponible")
        router.push("/")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.petUsersList), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      console.log("[v0] Respuesta de carga de mascota:", response.status)

      if (response.status === 401 || response.status === 403) {
        console.error("[v0] Error de autenticación al cargar mascota")
        authManager.logout()
        return
      }

      if (response.ok) {
        const pets = await response.json()
        console.log("[v0] Mascotas obtenidas:", pets.length)
        const currentPet = pets.find((p: Pet) => p.id === Number.parseInt(params.id as string))

        if (currentPet) {
          console.log("[v0] Mascota encontrada:", currentPet)
          setPet({
            ...currentPet,
            habitatId: currentPet.habitatId || currentPet.petHabitatId,
            deathReason: currentPet.deathReason,
          })
        } else {
          console.error("Pet not found")
          router.push("/")
        }
      } else {
        console.error("Error loading pet details")
        router.push("/")
      }
    } catch (error) {
      console.error("Error loading pet:", error)
      router.push("/")
    }
  }

  const loadDangerParams = async () => {
    try {
      const token = authManager.getToken()
      if (!token) {
        console.error("[v0] No hay token disponible")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.parametersList), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      console.log("[v0] Respuesta de carga de parámetros:", response.status)

      if (response.status === 401 || response.status === 403) {
        console.error("[v0] Error de autenticación al cargar parámetros")
        authManager.logout()
        return
      }

      if (response.ok) {
        const params = await response.json()
        console.log("[v0] Parámetros cargados:", params)
        setDangerParams(params)
      }
    } catch (error) {
      console.error("Error loading danger params:", error)
    }
  }

  const loadActionsForHabitat = async (habitatId: number) => {
    try {
      console.log("[v0] Loading actions for habitatId:", habitatId)
      const token = authManager.getToken()
      if (!token) {
        console.error("[v0] No hay token disponible")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.actionList, { parentId: habitatId }), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      console.log("[v0] Respuesta de carga de acciones:", response.status)

      if (response.status === 401 || response.status === 403) {
        console.error("[v0] Error de autenticación al cargar acciones")
        authManager.logout()
        return
      }

      if (response.ok) {
        const actionsData = await response.json()
        console.log("[v0] Actions loaded:", actionsData)
        setActions(actionsData)
      } else {
        console.error("Error loading actions:", response.status)
      }
    } catch (error) {
      console.error("Error loading actions:", error)
    }
  }

  const loadHabitatsForHabitat = async (habitatId: number) => {
    try {
      console.log("[v0] Loading habitats for habitatId:", habitatId)
      const token = authManager.getToken()
      if (!token) {
        console.error("[v0] No hay token disponible")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.habitatList, { parentId: habitatId }), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      console.log("[v0] Respuesta de carga de hábitats:", response.status)

      if (response.status === 401 || response.status === 403) {
        console.error("[v0] Error de autenticación al cargar hábitats")
        authManager.logout()
        return
      }

      if (response.ok) {
        const habitatsData = await response.json()
        console.log("[v0] Habitats loaded:", habitatsData)
        setHabitats(habitatsData)
      } else {
        console.error("Error loading habitats:", response.status)
      }
    } catch (error) {
      console.error("Error loading habitats:", error)
    }
  }

  const loadActions = async () => {
    const habitatId = pet?.habitatId || pet?.petHabitatId
    if (!habitatId) {
      console.log("[v0] No habitatId available, skipping actions load. Pet:", pet)
      return
    }
    console.log("[v0] Loading actions for habitatId:", habitatId)
    await loadActionsForHabitat(habitatId)
  }

  const loadHabitats = async () => {
    const habitatId = pet?.habitatId || pet?.petHabitatId
    if (!habitatId) {
      console.log("[v0] No habitatId available, skipping habitats load. Pet:", pet)
      return
    }
    console.log("[v0] Loading habitats for habitatId:", habitatId)
    await loadHabitatsForHabitat(habitatId)
  }

  const loadPetImage = async () => {
    if (!pet) return

    try {
      if (pet.imageUrl) {
        setPetImageUrl(pet.imageUrl)
      } else {
        const imageUrl = await getCachedPetImage(pet.id, pet.age)
        setPetImageUrl(imageUrl)
      }
    } catch (error) {
      console.error("Error loading pet image:", error)
      setPetImageUrl(CONFIG.images.defaultPet)
    }
  }

  const executeAction = async (actionId: number) => {
    if (!pet || isExecutingAction) return

    setIsExecutingAction(true)
    try {
      const token = authManager.getToken()
      if (!token) {
        console.error("[v0] No hay token disponible para ejecutar acción")
        alert("Tu sesión ha expirado. Por favor, inicia sesión nuevamente.")
        authManager.logout()
        return
      }

      console.log("[v0] Ejecutando acción con token:", token.substring(0, 20) + "...")

      const response = await fetch(buildApiUrl(CONFIG.endpoints.petUsersAction), {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          petUserId: pet.id,
          petUserTaskId: actionId,
        }),
      })

      console.log("[v0] Respuesta de acción:", response.status)

      if (response.status === 401 || response.status === 403) {
        console.error("[v0] Error de autenticación:", response.status)
        const errorMessage = await extractErrorMessage(response)
        console.error("[v0] Detalle del error:", errorMessage)
        alert(`Error de autenticación: ${errorMessage}`)
        authManager.logout()
        return
      }

      if (response.ok) {
        const updatedPetData = await response.json()
        console.log("[v0] Acción ejecutada correctamente:", updatedPetData)

        setPet({
          id: updatedPetData.id,
          name: updatedPetData.name,
          petType: pet.petType,
          petTypeName: updatedPetData.petTypeName,
          imageUrl: updatedPetData.imageUrl,
          happy: updatedPetData.happy,
          tired: updatedPetData.tired,
          hungry: updatedPetData.hungry,
          happyReps: updatedPetData.happyReps,
          tiredReps: updatedPetData.tiredReps,
          hungryReps: updatedPetData.hungryReps,
          happyRepsMax: updatedPetData.happyRepsMax,
          tiredMax: updatedPetData.tiredMax,
          hungryRepsMax: updatedPetData.hungryRepsMax,
          deathDate: updatedPetData.deathDate,
          deathReason: updatedPetData.deathReason,
          age: updatedPetData.age,
          months: updatedPetData.months,
          habitatId: updatedPetData.petHabitatId,
          petHabitatId: updatedPetData.petHabitatId,
          petHabitatName: updatedPetData.petHabitatName,
          petHabitatImageUrl: updatedPetData.petHabitatImageUrl,
          petActionId: updatedPetData.petActionId,
          petActionName: updatedPetData.petActionName,
        })

        if (updatedPetData.deathDate && updatedPetData.deathReason && !pet.deathDate) {
          setJustDied(true)
          setShowDeathMessage(true)
          setTimeout(() => {
            setShowDeathMessage(false)
          }, 5000)
          console.log("[v0] Pet has died, clearing actions and habitats")
          setActions([])
          setHabitats([])
        } else {
          if (updatedPetData.petHabitatId && !updatedPetData.deathDate) {
            await loadActionsForHabitat(updatedPetData.petHabitatId)
            await loadHabitatsForHabitat(updatedPetData.petHabitatId)
          }
        }

        if (updatedPetData.imageUrl) {
          setPetImageUrl(updatedPetData.imageUrl)
        } else {
          const newImageUrl = await getCachedPetImage(updatedPetData.id, updatedPetData.age)
          setPetImageUrl(newImageUrl)
        }
      } else {
        const errorMessage = await extractErrorMessage(response)
        console.error("Error ejecutando acción:", response.status, errorMessage)
        alert(`Error al ejecutar la acción: ${errorMessage}`)
      }
    } catch (error) {
      console.error("Error ejecutando acción:", error)
      alert("Error de conexión al ejecutar la acción")
    } finally {
      setIsExecutingAction(false)
    }
  }

  const movePetToHabitat = async (habitatId: number) => {
    if (!pet || isMovingPet) return

    setIsMovingPet(true)
    try {
      const token = authManager.getToken()
      if (!token) {
        console.error("[v0] No hay token disponible para mover mascota")
        alert("Tu sesión ha expirado. Por favor, inicia sesión nuevamente.")
        authManager.logout()
        return
      }

      console.log("[v0] Moviendo mascota con token:", token.substring(0, 20) + "...")

      const response = await fetch(buildApiUrl(CONFIG.endpoints.petUsersMove), {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          petUserId: pet.id,
          petUserTaskId: habitatId,
        }),
      })

      console.log("[v0] Respuesta de movimiento:", response.status)

      if (response.status === 401 || response.status === 403) {
        console.error("[v0] Error de autenticación:", response.status)
        const errorMessage = await extractErrorMessage(response)
        console.error("[v0] Detalle del error:", errorMessage)
        alert(`Error de autenticación: ${errorMessage}`)
        authManager.logout()
        return
      }

      if (response.ok) {
        const updatedPetData = await response.json()
        console.log("[v0] Mascota movida correctamente:", updatedPetData)

        setPet({
          id: updatedPetData.id,
          name: updatedPetData.name,
          petType: pet.petType,
          petTypeName: updatedPetData.petTypeName,
          imageUrl: updatedPetData.imageUrl,
          happy: updatedPetData.happy,
          tired: updatedPetData.tired,
          hungry: updatedPetData.hungry,
          happyReps: updatedPetData.happyReps,
          tiredReps: updatedPetData.tiredReps,
          hungryReps: updatedPetData.hungryReps,
          happyRepsMax: updatedPetData.happyRepsMax,
          tiredMax: updatedPetData.tiredMax,
          hungryRepsMax: updatedPetData.hungryRepsMax,
          deathDate: updatedPetData.deathDate,
          deathReason: updatedPetData.deathReason,
          age: updatedPetData.age,
          months: updatedPetData.months,
          habitatId: updatedPetData.petHabitatId,
          petHabitatId: updatedPetData.petHabitatId,
          petHabitatName: updatedPetData.petHabitatName,
          petHabitatImageUrl: updatedPetData.petHabitatImageUrl,
          petActionId: updatedPetData.petActionId,
          petActionName: updatedPetData.petActionName,
        })

        if (updatedPetData.deathDate && updatedPetData.deathReason && !pet.deathDate) {
          setJustDied(true)
          setShowDeathMessage(true)
          setTimeout(() => {
            setShowDeathMessage(false)
          }, 5000)
          console.log("[v0] Pet has died during move, clearing actions and habitats")
          setActions([])
          setHabitats([])
        } else {
          if (updatedPetData.petHabitatId && !updatedPetData.deathDate) {
            await loadActionsForHabitat(updatedPetData.petHabitatId)
            await loadHabitatsForHabitat(updatedPetData.petHabitatId)
          }
        }

        if (updatedPetData.imageUrl) {
          setPetImageUrl(updatedPetData.imageUrl)
        }
      } else {
        const errorMessage = await extractErrorMessage(response)
        console.error("Error moviendo mascota:", response.status, errorMessage)
        alert(`Error al mover la mascota: ${errorMessage}`)
      }
    } catch (error) {
      console.error("Error moviendo mascota:", error)
      alert("Error de conexión al mover la mascota")
    } finally {
      setIsMovingPet(false)
    }
  }

  const getStatusColor = (value: number, reps: number, dangerValue: number) => {
    if (reps >= dangerValue * 0.8) return "text-destructive"
    if (reps >= dangerValue * 0.6) return "text-warning"
    return "text-success"
  }

  const loadPetTypes = async () => {
    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.petList), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const types = await response.json()
        setPetTypes(types)
      }
    } catch (error) {
      console.error("Error loading pet types:", error)
    }
  }

  const openEditDialog = () => {
    if (!pet) return
    setEditName(pet.name)
    setEditPetType(pet.petType)
    setEditAge(pet.age)
    setEditMonths(pet.months)
    setShowEditDialog(true)
  }

  const saveChanges = async () => {
    if (!pet) return

    setIsSaving(true)
    try {
      const token = authManager.getToken()
      if (!token) {
        alert(i18n.t("sessionExpired"))
        authManager.logout()
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.petUsersUpdate, { id: pet.id }), {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editName,
          petTypeId: Number.parseInt(editPetType),
          age: editAge,
          months: editMonths,
        }),
      })

      if (response.ok) {
        await loadPet()
        setShowEditDialog(false)
      } else {
        const errorMessage = await extractErrorMessage(response)
        alert(`Error al actualizar: ${errorMessage}`)
      }
    } catch (error) {
      console.error("Error updating pet:", error)
      alert(i18n.t("connectionError"))
    } finally {
      setIsSaving(false)
    }
  }

  const deletePet = async () => {
    if (!pet) return

    setIsDeleting(true)
    try {
      const token = authManager.getToken()
      if (!token) {
        alert(i18n.t("sessionExpired"))
        authManager.logout()
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.petUsersDelete, { id: pet.id }), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        router.push("/")
      } else {
        const errorMessage = await extractErrorMessage(response)
        alert(`Error al eliminar: ${errorMessage}`)
      }
    } catch (error) {
      console.error("Error deleting pet:", error)
      alert(i18n.t("connectionError"))
    } finally {
      setIsDeleting(false)
      setShowDeleteDialog(false)
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">{i18n.t("loading")}...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!pet) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Habitante no encontrado</p>
          <Button onClick={() => router.push("/")} className="mt-4">
            {i18n.t("back")}
          </Button>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      {showDeathMessage && pet?.deathReason && (
        <div className="fixed inset-0 bg-red-600/30 z-40 flex items-center justify-center pointer-events-none backdrop-blur-sm animate-pulse">
          <div className="bg-destructive text-destructive-foreground px-8 py-4 rounded-lg shadow-2xl max-w-md text-center pointer-events-auto animate-pulse">
            <h3 className="text-xl font-bold mb-2">¡Tu habitante ha fallecido!</h3>
            <p className="text-sm">{pet.deathReason}</p>
          </div>
        </div>
      )}

      <div className="space-y-6 pets-scrollbar">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.push("/")} className="p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">{pet?.name}</h1>
              <div className="flex flex-wrap gap-2 items-center text-sm text-muted-foreground mt-1">
                <span>{pet?.petTypeName || pet?.petType}</span>
                {pet?.petHabitatName && (
                  <>
                    <span>•</span>
                    <span>Hábitat: {pet.petHabitatName}</span>
                  </>
                )}
                <span>•</span>
                <span>
                  {pet?.age} años, {pet?.months} meses
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {pet?.deathDate && (
              <div className="flex flex-col items-end gap-1">
                <span className="text-sm text-destructive bg-destructive/20 px-3 py-1 rounded">{i18n.t("dead")}</span>
                {pet.deathReason && (
                  <span className="text-xs text-muted-foreground max-w-xs text-right">{pet.deathReason}</span>
                )}
              </div>
            )}
            <Button onClick={openEditDialog} size="sm" variant="outline" className="gap-2 bg-transparent">
              <Pencil className="w-4 h-4" />
              {i18n.t("edit")}
            </Button>
            <Button onClick={() => setShowDeleteDialog(true)} size="sm" variant="destructive" className="gap-2">
              <Trash2 className="w-4 h-4" />
              {i18n.t("delete")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[auto_1fr] gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex gap-4">
              <div className="flex flex-col gap-4 h-[571px]">
                <Card className="cyber-border w-[264px] flex-1">
                  <CardContent className="p-3 h-full flex flex-col">
                    <div className="flex-1 bg-muted/20 rounded-lg overflow-hidden relative">
                      <img
                        src={petImageUrl || pet.imageUrl || CONFIG.images.defaultPet}
                        alt={pet.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.src = CONFIG.images.defaultPet
                        }}
                      />
                      {!petImageUrl && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="cyber-border w-[264px]">
                  <CardContent className="space-y-3 p-4">
                    {!pet.deathDate && dangerParams ? (
                      <>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center space-x-2">
                              <Heart className="w-4 h-4 text-pink-500" />
                              <span className="font-medium text-sm">{i18n.t("happy")}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {pet.happyReps}/{pet.happyRepsMax}
                            </span>
                            <span
                              className={`font-bold text-sm ${getStatusColor(pet.happy, pet.happyReps, dangerParams.defaultPetHappyDangerReps)}`}
                            >
                              {pet.happy}%
                              {pet.happyReps >= dangerParams.defaultPetHappyDangerReps * 0.8 && (
                                <AlertTriangle className="w-3 h-3 inline ml-1" />
                              )}
                            </span>
                          </div>
                          <Progress value={pet.happy} className="h-2" />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center space-x-2">
                              <Battery className="w-4 h-4 text-blue-500" />
                              <span className="font-medium text-sm">{i18n.t("tired")}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {pet.tiredReps}/{pet.tiredMax}
                            </span>
                            <span
                              className={`font-bold text-sm ${getStatusColor(pet.tired, pet.tiredReps, dangerParams.defaultPetTiredDangerReps)}`}
                            >
                              {pet.tired}%
                              {pet.tiredReps >= dangerParams.defaultPetTiredDangerReps * 0.8 && (
                                <AlertTriangle className="w-3 h-3 inline ml-1" />
                              )}
                            </span>
                          </div>
                          <Progress value={pet.tired} className="h-2" />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center space-x-2">
                              <Utensils className="w-4 h-4 text-orange-500" />
                              <span className="font-medium text-sm">{i18n.t("hungry")}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {pet.hungryReps}/{pet.hungryRepsMax}
                            </span>
                            <span
                              className={`font-bold text-sm ${getStatusColor(pet.hungry, pet.hungryReps, dangerParams.defaultPetHungryDangerReps)}`}
                            >
                              {pet.hungry}%
                              {pet.hungryReps >= dangerParams.defaultPetHungryDangerReps * 0.8 && (
                                <AlertTriangle className="w-3 h-3 inline ml-1" />
                              )}
                            </span>
                          </div>
                          <Progress value={pet.hungry} className="h-2" />
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-muted-foreground">Este habitante ha fallecido</p>
                        {pet.deathDate && (
                          <p className="text-sm text-muted-foreground mt-2">
                            Fecha de fallecimiento: {new Date(pet.deathDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {pet.petHabitatImageUrl && (
                <Card className="cyber-border w-[554px] h-[571px]">
                  <CardContent className="p-3 h-full flex flex-col">
                    <h3 className="text-sm font-semibold mb-2">Hábitat Actual</h3>
                    <div className="flex-1 bg-muted/20 rounded-lg overflow-hidden relative">
                      <img
                        src={pet.petHabitatImageUrl || "/placeholder.svg"}
                        alt={pet.petHabitatName || "Hábitat"}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.src = CONFIG.images.habitats.city
                        }}
                      />
                    </div>
                    {pet.petHabitatName && (
                      <p className="text-xs text-muted-foreground mt-2 text-center">{pet.petHabitatName}</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Columna derecha con acciones y hábitats */}
          <div className="flex flex-col gap-6">
            {/* Acciones y hábitats */}
            {!pet.deathDate && (
              <div className="flex flex-col lg:flex-row gap-6">
                {actions.length > 0 && (
                  <Card className="cyber-border w-fit h-fit">
                    <CardContent className="p-4">
                      <h3 className="text-lg font-semibold text-foreground mb-3">Acciones Disponibles</h3>
                      <div className="grid grid-cols-1 gap-3">
                        {actions.map((action) => (
                          <Button
                            key={action.id}
                            onClick={() => executeAction(action.id)}
                            disabled={isExecutingAction}
                            className="glow h-14 p-0 flex items-center justify-start relative overflow-hidden w-[240px]"
                          >
                            {action.imageUrl && (
                              <div
                                className="h-full w-14 flex-shrink-0 bg-cover bg-center"
                                style={{
                                  backgroundImage: `url(${action.imageUrl})`,
                                }}
                              />
                            )}
                            <div className="flex-1 px-3 bg-background/80 backdrop-blur-sm h-full flex flex-col items-center justify-center">
                              <div className="font-medium text-xs">{action.name}</div>
                              <div className="text-[10px] mt-1 flex gap-1">
                                {action.happy !== 0 && (
                                  <span className="text-pink-300">
                                    ❤️ {action.happy > 0 ? "+" : ""}
                                    {action.happy}
                                  </span>
                                )}
                                {action.tired !== 0 && (
                                  <span className="text-blue-300">
                                    🔋 {action.tired > 0 ? "+" : ""}
                                    {action.tired}
                                  </span>
                                )}
                                {action.hungry !== 0 && (
                                  <span className="text-orange-300">
                                    🍽️ {action.hungry > 0 ? "+" : ""}
                                    {action.hungry}
                                  </span>
                                )}
                              </div>
                            </div>
                          </Button>
                        ))}
                      </div>
                      {isExecutingAction && (
                        <div className="text-center mt-4">
                          <p className="text-sm text-muted-foreground">Ejecutando acción...</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {habitats.length > 0 && (
                  <Card className="cyber-border w-fit h-fit">
                    <CardContent className="p-4">
                      <h3 className="text-lg font-semibold text-foreground mb-3">Hábitats Disponibles</h3>
                      <div className="grid grid-cols-1 gap-3">
                        {habitats.map((habitat) => (
                          <Button
                            key={habitat.id}
                            onClick={() => movePetToHabitat(habitat.id)}
                            disabled={isMovingPet}
                            variant="outline"
                            className="h-14 p-0 flex items-center justify-start relative overflow-hidden w-[240px]"
                          >
                            {habitat.imageUrl && (
                              <div
                                className="h-full w-14 flex-shrink-0 bg-cover bg-center"
                                style={{
                                  backgroundImage: `url(${habitat.imageUrl})`,
                                }}
                              />
                            )}
                            <div className="flex-1 px-3 bg-background/80 backdrop-blur-sm h-full flex flex-col items-center justify-center">
                              <div className="font-medium text-xs">{habitat.name}</div>
                              <div className="text-[10px] mt-1 flex gap-1">
                                {habitat.happy !== 0 && (
                                  <span className="text-pink-300">
                                    ❤️ {habitat.happy > 0 ? "+" : ""}
                                    {habitat.happy}
                                  </span>
                                )}
                                {habitat.tired !== 0 && (
                                  <span className="text-blue-300">
                                    🔋 {habitat.tired > 0 ? "+" : ""}
                                    {habitat.tired}
                                  </span>
                                )}
                                {habitat.hungry !== 0 && (
                                  <span className="text-orange-300">
                                    🍽️ {habitat.hungry > 0 ? "+" : ""}
                                    {habitat.hungry}
                                  </span>
                                )}
                              </div>
                            </div>
                          </Button>
                        ))}
                      </div>
                      {isMovingPet && (
                        <div className="text-center mt-4">
                          <p className="text-sm text-muted-foreground">Moviendo habitante...</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Habitante</DialogTitle>
            <DialogDescription>Modifica los datos de tu habitante</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">{i18n.t("name")}</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Nombre del habitante"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-type">{i18n.t("type")}</Label>
              <Select value={editPetType} onValueChange={setEditPetType}>
                <SelectTrigger id="edit-type">
                  <SelectValue placeholder="Selecciona un tipo" />
                </SelectTrigger>
                <SelectContent>
                  {petTypes.map((type) => (
                    <SelectItem key={type.id} value={String(type.id)}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-age">Años</Label>
                <Input
                  id="edit-age"
                  type="number"
                  value={editAge}
                  onChange={(e) => setEditAge(Number.parseInt(e.target.value) || 0)}
                  min="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-months">Meses</Label>
                <Input
                  id="edit-months"
                  type="number"
                  value={editMonths}
                  onChange={(e) => setEditMonths(Number.parseInt(e.target.value) || 0)}
                  min="0"
                  max="11"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)} disabled={isSaving}>
              {i18n.t("cancel")}
            </Button>
            <Button onClick={saveChanges} disabled={isSaving}>
              {isSaving ? i18n.t("loading") : i18n.t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{i18n.t("confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que quieres eliminar a {pet?.name}? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>{i18n.t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={deletePet}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground"
            >
              {isDeleting ? i18n.t("loading") : i18n.t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  )
}
