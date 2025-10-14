"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Header } from "./header"
import { Footer } from "./footer"
import { authManager } from "@/lib/auth"
import { LoginPage } from "@/components/pages/login-page"

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const checkAuthentication = () => {
    try {
      const authenticated = authManager.isAuthenticated()
      console.log("[v0] Verificando autenticación:", authenticated)
      setIsAuthenticated(authenticated)
      return authenticated
    } catch (error) {
      console.error("[v0] Error verificando autenticación:", error)
      authManager.logout()
      setIsAuthenticated(false)
      return false
    }
  }

  useEffect(() => {
    // Verificar autenticación al cargar
    console.log("[v0] MainLayout montado, verificando autenticación...")

    const timer = setTimeout(() => {
      checkAuthentication()
      setIsLoading(false)
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  const handleLogin = () => {
    console.log("[v0] Login exitoso, verificando estado...")
    setIsLoading(true)

    const verifyAuth = (attempt = 1) => {
      const token = authManager.getToken()
      const user = authManager.getCurrentUser()
      console.log(`[v0] Verificación intento ${attempt}:`, { tokenSaved: !!token, userSaved: !!user })

      if (token && user) {
        console.log("[v0] Autenticación confirmada")
        setIsAuthenticated(true)
        setIsLoading(false)
      } else if (attempt < 3) {
        // Reintentar hasta 3 veces con delays incrementales
        setTimeout(() => verifyAuth(attempt + 1), attempt * 300)
      } else {
        console.error("[v0] Error persistente: Limpiando datos corruptos")
        authManager.logout()
        setIsAuthenticated(false)
        setIsLoading(false)
      }
    }

    // Iniciar verificación después de un pequeño delay
    setTimeout(() => verifyAuth(), 200)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando Ciudad Nueva...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="h-screen bg-background flex flex-col overflow-hidden">
        <Header />
        {/* Removiendo py-6 para evitar overflow y centrando mejor el contenido */}
        <main className="flex-1 container mx-auto px-4 overflow-y-auto flex items-center justify-center">
          <LoginPage onLogin={handleLogin} />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 overflow-y-auto">{children}</main>
      <Footer />
    </div>
  )
}
