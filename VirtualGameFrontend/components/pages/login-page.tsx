"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CONFIG, buildApiUrl } from "@/lib/config"
import { authManager, type AuthResponseDto } from "@/lib/auth"
import { i18n } from "@/lib/i18n"
import { Eye, EyeOff, User, Mail, Lock } from "lucide-react"
import { extractErrorMessage } from "@/lib/error-handler"

interface LoginPageProps {
  onLogin: () => void
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Estados del formulario de login
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  })

  // Estados del formulario de registro
  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    password: "",
    photoUrl: "",
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(buildApiUrl(CONFIG.endpoints.login), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginData.email,
          password: loginData.password,
        }),
      })

      if (!response.ok) {
        const errorMessage = await extractErrorMessage(response)

        if (response.status === 401 || response.status === 400) {
          throw new Error(`Credenciales incorrectas: ${errorMessage}`)
        } else if (response.status >= 500) {
          throw new Error(`Error del servidor: ${errorMessage}`)
        } else {
          throw new Error(errorMessage)
        }
      }

      const authResponse: AuthResponseDto = await response.json()
      console.log("[v0] Respuesta del servidor:", authResponse)

      await authManager.setAuth(authResponse)
      onLogin()
    } catch (err) {
      if (err instanceof TypeError && err.message.includes("fetch")) {
        setError("Sin conexión a internet. Verifica tu conexión y vuelve a intentar.")
      } else {
        setError(err instanceof Error ? err.message : "Error al iniciar sesión")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(buildApiUrl(CONFIG.endpoints.register), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: registerData.username,
          email: registerData.email,
          password: registerData.password,
          photoUrl: registerData.photoUrl || null,
          roleRequest: {
            roles: ["ROLE_USER"], // Rol por defecto para nuevos usuarios
          },
        }),
      })

      if (!response.ok) {
        const errorMessage = await extractErrorMessage(response)

        if (response.status === 409) {
          throw new Error(`Este email ya está registrado: ${errorMessage}`)
        } else if (response.status >= 500) {
          throw new Error(`Error del servidor: ${errorMessage}`)
        } else {
          throw new Error(errorMessage)
        }
      }

      const authResponse: AuthResponseDto = await response.json()
      console.log("[v0] Respuesta del servidor (registro):", authResponse)

      authManager.setAuth(authResponse)
      onLogin()
    } catch (err) {
      if (err instanceof TypeError && err.message.includes("fetch")) {
        setError("Sin conexión a internet. Verifica tu conexión y vuelve a intentar.")
      } else {
        setError(err instanceof Error ? err.message : "Error al registrarse")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const clearError = () => {
    if (error) setError("")
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(/images/login-background-roman.jpg)`,
        backgroundSize: "90% auto",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="w-full max-w-md">
        {/* Header de la aplicación */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 glow backdrop-blur-sm">
            <span className="text-primary font-bold text-3xl">CN</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 drop-shadow-lg">{CONFIG.app.name}</h1>
          <p className="text-white/90 drop-shadow-md">{i18n.t("welcomeMessage")}</p>
        </div>

        {/* Formularios de autenticación */}
        <Card className="cyber-border backdrop-blur-md bg-background/95">
          <CardHeader>
            <CardTitle className="text-center text-foreground">Acceso al Sistema</CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              Inicia sesión o regístrate para continuar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">{i18n.t("login")}</TabsTrigger>
                <TabsTrigger value="register">{i18n.t("register")}</TabsTrigger>
              </TabsList>

              {/* Formulario de Login */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder={i18n.t("email")}
                        value={loginData.email}
                        onChange={(e) => {
                          setLoginData({ ...loginData, email: e.target.value })
                          clearError()
                        }}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder={i18n.t("password")}
                        value={loginData.password}
                        onChange={(e) => {
                          setLoginData({ ...loginData, password: e.target.value })
                          clearError()
                        }}
                        className="pl-10 pr-10"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 space-y-2">
                      <div className="flex items-start justify-between">
                        <p className="text-destructive text-sm flex-1">{error}</p>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-auto p-1 text-destructive hover:text-destructive/80"
                          onClick={() => setError("")}
                        >
                          ×
                        </Button>
                      </div>
                      {error.includes("conexión") && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full text-xs bg-transparent"
                          onClick={() => {
                            setError("")
                            handleLogin(new Event("submit") as any)
                          }}
                          disabled={isLoading}
                        >
                          Reintentar
                        </Button>
                      )}
                    </div>
                  )}

                  <Button type="submit" className="w-full glow" disabled={isLoading}>
                    {isLoading ? "Iniciando..." : i18n.t("login")}
                  </Button>
                </form>
              </TabsContent>

              {/* Formulario de Registro */}
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder={i18n.t("username")}
                        value={registerData.username}
                        onChange={(e) => {
                          setRegisterData({ ...registerData, username: e.target.value })
                          clearError()
                        }}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder={i18n.t("email")}
                        value={registerData.email}
                        onChange={(e) => {
                          setRegisterData({ ...registerData, email: e.target.value })
                          clearError()
                        }}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder={i18n.t("password")}
                        value={registerData.password}
                        onChange={(e) => {
                          setRegisterData({ ...registerData, password: e.target.value })
                          clearError()
                        }}
                        className="pl-10 pr-10"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Input
                      type="url"
                      placeholder="URL de foto (opcional)"
                      value={registerData.photoUrl}
                      onChange={(e) => {
                        setRegisterData({ ...registerData, photoUrl: e.target.value })
                        clearError()
                      }}
                    />
                  </div>

                  {error && (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 space-y-2">
                      <div className="flex items-start justify-between">
                        <p className="text-destructive text-sm flex-1">{error}</p>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-auto p-1 text-destructive hover:text-destructive/80"
                          onClick={() => setError("")}
                        >
                          ×
                        </Button>
                      </div>
                      {error.includes("conexión") && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full text-xs bg-transparent"
                          onClick={() => {
                            setError("")
                            handleRegister(new Event("submit") as any)
                          }}
                          disabled={isLoading}
                        >
                          Reintentar
                        </Button>
                      )}
                    </div>
                  )}

                  <Button type="submit" className="w-full glow" disabled={isLoading}>
                    {isLoading ? "Registrando..." : i18n.t("register")}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
