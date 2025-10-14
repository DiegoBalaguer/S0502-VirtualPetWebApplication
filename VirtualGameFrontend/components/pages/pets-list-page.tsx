"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CONFIG, buildApiUrl } from "@/lib/config"
import { authManager } from "@/lib/auth"
import { i18n } from "@/lib/i18n"
import { CreatePetModal } from "@/components/modals/create-pet-modal"
import { Plus, Heart, Battery, Utensils, AlertTriangle } from "lucide-react"
import { getCachedPetImage } from "@/lib/pet-image"

interface Pet {
  id: number
  name: string
  petTypeId: number
  petTypeName: string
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
  petHabitatName?: string
}

interface DangerParams {
  defaultPetHappyDangerReps: number
  defaultPetTiredDangerReps: number
  defaultPetHungryDangerReps: number
}

export function PetsListPage() {
  const [pets, setPets] = useState<Pet[]>([])
  const [dangerParams, setDangerParams] = useState<DangerParams | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [petImages, setPetImages] = useState<Record<number, string>>({})
  const router = useRouter()
  const user = authManager.getCurrentUser()

  useEffect(() => {
    if (user && authManager.isAuthenticated()) {
      loadPets()
      loadDangerParams()
    } else {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (pets.length > 0) {
      loadPetImages()
    }
  }, [pets])

  const loadPetImages = async () => {
    const imagePromises = pets.map(async (pet) => {
      if (pet.imageUrl) {
        return { petId: pet.id, imageUrl: pet.imageUrl }
      }
      const imageUrl = await getCachedPetImage(pet.id, pet.age)
      return { petId: pet.id, imageUrl }
    })

    const images = await Promise.all(imagePromises)
    const imageMap = images.reduce(
      (acc, { petId, imageUrl }) => {
        acc[petId] = imageUrl
        return acc
      },
      {} as Record<number, string>,
    )

    setPetImages(imageMap)
  }

  const loadPets = async () => {
    if (!user || !authManager.isAuthenticated()) {
      setIsLoading(false)
      return
    }

    try {
      const token = authManager.getToken()
      if (!token) {
        setIsLoading(false)
        return
      }

      const url = buildApiUrl(CONFIG.endpoints.petUsersList, { userId: user.id })

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.status === 401 || response.status === 403) {
        setIsLoading(false)
        return
      }

      if (response.ok) {
        const petsData = await response.json()
        setPets(petsData)
      }
    } catch (error) {
      if (authManager.isAuthenticated()) {
        console.error("Error loading pets:", error)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const loadDangerParams = async () => {
    if (!authManager.isAuthenticated()) {
      return
    }

    try {
      const token = authManager.getToken()
      if (!token) {
        return
      }

      const url = buildApiUrl(CONFIG.endpoints.parametersList)

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.status === 401 || response.status === 403) {
        return
      }

      if (response.ok) {
        const params = await response.json()
        const dangerParamsObj: DangerParams = {
          defaultPetHappyDangerReps: 10,
          defaultPetTiredDangerReps: 10,
          defaultPetHungryDangerReps: 10,
        }

        params.forEach((param: any) => {
          if (param.keyName === "defaultPetHappyDangerReps") {
            dangerParamsObj.defaultPetHappyDangerReps = Number.parseInt(param.keyValue)
          } else if (param.keyName === "defaultPetTiredDangerReps") {
            dangerParamsObj.defaultPetTiredDangerReps = Number.parseInt(param.keyValue)
          } else if (param.keyName === "defaultPetHungryDangerReps") {
            dangerParamsObj.defaultPetHungryDangerReps = Number.parseInt(param.keyValue)
          }
        })

        setDangerParams(dangerParamsObj)
      }
    } catch (error) {
      if (authManager.isAuthenticated()) {
        console.error("Error loading danger params:", error)
      }
    }
  }

  const getStatusColor = (value: number, reps: number, dangerValue: number) => {
    if (reps >= dangerValue * 0.8) return "text-destructive"
    if (reps >= dangerValue * 0.6) return "text-warning"
    return "text-success"
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <p className="text-muted-foreground">Por favor, inicia sesión para ver tus habitantes</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando habitantes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pets-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{i18n.t("myInhabitants")}</h1>
          <p className="text-muted-foreground">Gestiona tus habitantes virtuales</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="glow">
          <Plus className="w-4 h-4 mr-2" />
          {i18n.t("createPet")}
        </Button>
      </div>

      {/* Lista de habitantes */}
      {pets.length === 0 ? (
        <Card className="cyber-border">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No tienes habitantes aún</h3>
            <p className="text-muted-foreground mb-4">Crea tu primer habitante virtual para comenzar</p>
            <Button onClick={() => setShowCreateModal(true)} className="glow">
              <Plus className="w-4 h-4 mr-2" />
              {i18n.t("createPet")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <Card
              key={pet.id}
              className={`cyber-border cursor-pointer transition-all hover:glow ${pet.deathDate ? "opacity-60" : ""}`}
              onClick={() => router.push(`/pet/${pet.id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-foreground">{pet.name}</CardTitle>
                  {pet.deathDate && (
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-destructive bg-destructive/20 px-2 py-1 rounded">
                        {i18n.t("dead")}
                      </span>
                      {pet.deathReason && <p className="text-xs text-destructive/80 mt-1">{pet.deathReason}</p>}
                    </div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {pet.petTypeName} • {pet.age} años, {pet.months} meses
                  {pet.petHabitatName && ` • ${pet.petHabitatName}`}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-24 h-24 bg-muted/20 rounded-lg overflow-hidden">
                    <img
                      src={pet.imageUrl || petImages[pet.id] || CONFIG.images.defaultPet}
                      alt={pet.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = CONFIG.images.defaultPet
                      }}
                    />
                  </div>

                  {!pet.deathDate && dangerParams ? (
                    <div className="flex-1 space-y-2">
                      {/* Felicidad */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5">
                            <Heart className="w-3.5 h-3.5 text-pink-500" />
                            <span className="font-medium">{i18n.t("happy")}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">
                              {pet.happyReps}/{pet.happyRepsMax}
                            </span>
                            <span
                              className={`font-semibold ${getStatusColor(
                                pet.happy,
                                pet.happyReps,
                                dangerParams.defaultPetHappyDangerReps,
                              )}`}
                            >
                              {pet.happy}%
                            </span>
                            {pet.happyReps >= dangerParams.defaultPetHappyDangerReps * 0.8 && (
                              <AlertTriangle className="w-3 h-3 text-destructive" />
                            )}
                          </div>
                        </div>
                        <Progress value={pet.happy} className="h-1.5" />
                      </div>

                      {/* Cansancio */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5">
                            <Battery className="w-3.5 h-3.5 text-blue-500" />
                            <span className="font-medium">{i18n.t("tired")}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">
                              {pet.tiredReps}/{pet.tiredMax}
                            </span>
                            <span
                              className={`font-semibold ${getStatusColor(
                                pet.tired,
                                pet.tiredReps,
                                dangerParams.defaultPetTiredDangerReps,
                              )}`}
                            >
                              {pet.tired}%
                            </span>
                            {pet.tiredReps >= dangerParams.defaultPetTiredDangerReps * 0.8 && (
                              <AlertTriangle className="w-3 h-3 text-destructive" />
                            )}
                          </div>
                        </div>
                        <Progress value={pet.tired} className="h-1.5" />
                      </div>

                      {/* Hambre */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5">
                            <Utensils className="w-3.5 h-3.5 text-orange-500" />
                            <span className="font-medium">{i18n.t("hungry")}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">
                              {pet.hungryReps}/{pet.hungryRepsMax}
                            </span>
                            <span
                              className={`font-semibold ${getStatusColor(
                                pet.hungry,
                                pet.hungryReps,
                                dangerParams.defaultPetHungryDangerReps,
                              )}`}
                            >
                              {pet.hungry}%
                            </span>
                            {pet.hungryReps >= dangerParams.defaultPetHungryDangerReps * 0.8 && (
                              <AlertTriangle className="w-3 h-3 text-destructive" />
                            )}
                          </div>
                        </div>
                        <Progress value={pet.hungry} className="h-1.5" />
                      </div>
                    </div>
                  ) : pet.deathDate ? (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                      {i18n.t("dead")}
                    </div>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de crear habitante */}
      <CreatePetModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPetCreated={() => {
          loadPets()
          setPetImages({})
        }}
      />
    </div>
  )
}
