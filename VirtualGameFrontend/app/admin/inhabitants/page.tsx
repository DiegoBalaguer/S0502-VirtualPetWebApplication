"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { authManager } from "@/lib/auth"
import { CONFIG, buildApiUrl } from "@/lib/config"
import { ArrowLeft, Trash2, Database } from "lucide-react"

interface Inhabitant {
  id: number
  name: string
  petTypeName?: string
  petHabitatName?: string
  imageUrl?: string
  happy?: number
  tired?: number
  hungry?: number
  deathDate?: string
  userId: number
  username?: string
}

export default function AdminInhabitantsPage() {
  const router = useRouter()
  const [inhabitants, setInhabitants] = useState<Inhabitant[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      const user = authManager.getCurrentUser()
      if (!user?.isAdmin) {
        alert("No tienes permisos de administrador")
        router.push("/")
        return
      }
      loadInhabitants()
    }
    checkAuth()
  }, [router])

  const loadInhabitants = async () => {
    try {
      const token = authManager.getToken()
      if (!token) {
        router.push("/")
        return
      }

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminPetsList), {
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
        const mappedData = data.map((item: any) => ({
          id: item.id,
          name: item.name,
          petTypeName: item.petTypeName,
          petHabitatName: item.petHabitatName,
          imageUrl: item.imageUrl,
          happy: item.happy,
          tired: item.tired,
          hungry: item.hungry,
          deathDate: item.deathDate,
          userId: item.userId,
          username: item.username,
        }))
        setInhabitants(mappedData)
      } else if (response.status !== 404) {
        console.error("Error cargando habitantes:", response.status)
      }
    } catch (error) {
      console.error("Error cargando habitantes:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (inhabitantId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este habitante?")) {
      return
    }

    try {
      const token = authManager.getToken()
      if (!token) return

      const response = await fetch(buildApiUrl(CONFIG.endpoints.adminPetsDelete, { id: inhabitantId }), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        alert("Habitante eliminado correctamente")
        loadInhabitants()
      } else {
        alert("Error al eliminar habitante")
      }
    } catch (error) {
      console.error("Error eliminando habitante:", error)
      alert("Error de conexión")
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando habitantes...</p>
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
            <Database className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Gestión de Habitantes</h1>
          </div>
          <Button variant="outline" onClick={() => router.push("/admin")} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {inhabitants.map((inhabitant) => (
            <Card key={inhabitant.id} className="cyber-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{inhabitant.name}</CardTitle>
                  <span
                    className={
                      !inhabitant.deathDate
                        ? "text-green-500 text-sm font-semibold"
                        : "text-red-500 text-sm font-semibold"
                    }
                  >
                    {!inhabitant.deathDate ? "Vivo" : "Muerto"}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 mb-4">
                  {inhabitant.imageUrl && (
                    <div className="flex-shrink-0">
                      <img
                        src={inhabitant.imageUrl || "/placeholder.svg"}
                        alt={inhabitant.name}
                        className="w-24 h-24 object-cover rounded-md"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.src = CONFIG.images.defaultPet
                        }}
                      />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold">Tipo:</span> {inhabitant.petTypeName || "N/A"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold">Hábitat:</span> {inhabitant.petHabitatName || "N/A"}
                    </p>
                    {!inhabitant.deathDate && (
                      <>
                        <p className="text-sm text-muted-foreground">
                          <span className="font-semibold">Felicidad:</span> {inhabitant.happy || 0}%
                        </p>
                        <p className="text-sm text-muted-foreground">
                          <span className="font-semibold">Cansancio:</span> {inhabitant.tired || 0}%
                        </p>
                        <p className="text-sm text-muted-foreground">
                          <span className="font-semibold">Hambre:</span> {inhabitant.hungry || 0}%
                        </p>
                      </>
                    )}
                    {inhabitant.username && (
                      <p className="text-sm text-muted-foreground">
                        <span className="font-semibold">Propietario:</span> {inhabitant.username}
                      </p>
                    )}
                  </div>
                </div>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(inhabitant.id)} className="w-full">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Eliminar
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {inhabitants.length === 0 && (
          <Card className="cyber-border">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No hay habitantes en el sistema</p>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  )
}
