"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { authManager } from "@/lib/auth"
import { Shield, Users, Settings, Database, Zap, MapPin } from "lucide-react"

export default function AdminPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const checkAuth = () => {
      const currentUser = authManager.getCurrentUser()
      const isAuthenticated = authManager.isAuthenticated()

      if (!isAuthenticated) {
        router.push("/")
        return
      }

      if (!currentUser?.isAdmin) {
        alert("No tienes permisos de administrador")
        router.push("/")
        return
      }

      setUser(currentUser)
      setIsLoading(false)
    }

    checkAuth()
  }, [router])

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Verificando permisos...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Panel de Administración</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Gestión de Usuarios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Administra los usuarios del sistema, sus roles y permisos.
              </p>
              <Button className="w-full" onClick={() => router.push("/admin/users")}>
                Gestionar Usuarios
              </Button>
            </CardContent>
          </Card>

          <Card className="cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                Gestión de Habitantes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Visualiza y elimina habitantes del sistema.</p>
              <Button className="w-full" onClick={() => router.push("/admin/inhabitants")}>
                Gestionar Habitantes
              </Button>
            </CardContent>
          </Card>

          <Card className="cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Parámetros del Sistema
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Configura los parámetros de peligro y comportamiento del sistema.
              </p>
              <Button className="w-full" onClick={() => router.push("/admin/parameters")}>
                Gestionar Parámetros
              </Button>
            </CardContent>
          </Card>

          <Card className="cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Gestión de Acciones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Administra las acciones disponibles para los habitantes.
              </p>
              <Button className="w-full" onClick={() => router.push("/admin/actions")}>
                Gestionar Acciones
              </Button>
            </CardContent>
          </Card>

          <Card className="cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Gestión de Hábitats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Administra los hábitats disponibles en el sistema.</p>
              <Button className="w-full" onClick={() => router.push("/admin/habitats")}>
                Gestionar Hábitats
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="cyber-border">
          <CardHeader>
            <CardTitle>Información del Administrador</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p>
                <span className="font-semibold">Nombre:</span> {user?.nombre}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {user?.email}
              </p>
              <p>
                <span className="font-semibold">Roles:</span> {user?.roleList || user?.roles?.join(", ")}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
