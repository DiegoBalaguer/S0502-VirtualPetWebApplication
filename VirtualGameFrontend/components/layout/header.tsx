"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { CONFIG } from "@/lib/config"
import { authManager } from "@/lib/auth"
import { i18n } from "@/lib/i18n"
import { ProfileModal } from "@/components/modals/profile-modal"
import { Globe, Settings, Home, User, LogOut, Edit, Lock, ChevronDown } from "lucide-react"

export function Header() {
  const [showProfile, setShowProfile] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const checkAuthAndRoles = () => {
      const authenticated = authManager.isAuthenticated()
      const currentUser = authManager.getCurrentUser()

      setIsAuthenticated(authenticated)
      setUser(currentUser)

      if (currentUser) {
        const roleList = currentUser.roleList || ""
        const roles = currentUser.roles || []
        const hasAdminRole =
          roleList.toUpperCase().includes("ROLE_ADMIN") ||
          roles.some((role: string) => role.toUpperCase() === "ROLE_ADMIN") ||
          currentUser.isAdmin

        setIsAdmin(hasAdminRole)
      } else {
        setIsAdmin(false)
      }
    }

    checkAuthAndRoles()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false)
      }
    }

    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [showUserMenu])

  const toggleLanguage = () => {
    const currentLang = i18n.getCurrentLanguage()
    const newLang = currentLang === "es" ? "en" : "es"
    i18n.setLanguage(newLang)
    window.location.reload()
  }

  const handleLogout = () => {
    console.log("[v0] Cerrando sesión...")
    setIsAuthenticated(false)
    setUser(null)
    setIsAdmin(false)
    setShowUserMenu(false)

    authManager.logout()

    window.location.href = "/"
  }

  const handleViewProfile = () => {
    setIsEditingProfile(false)
    setIsChangingPassword(false)
    setShowProfile(true)
    setShowUserMenu(false)
  }

  const handleEditProfile = () => {
    setIsEditingProfile(true)
    setIsChangingPassword(false)
    setShowProfile(true)
    setShowUserMenu(false)
  }

  const handleChangePassword = () => {
    setIsEditingProfile(false)
    setIsChangingPassword(true)
    setShowProfile(true)
    setShowUserMenu(false)
  }

  return (
    <>
      <header className="cyber-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center glow">
              <span className="text-primary font-bold text-xl">NC</span>
            </div>
            <h1 className="text-xl font-bold text-foreground">{CONFIG.app.name}</h1>
          </div>

          <div className="flex items-center space-x-3">
            {isAuthenticated && (
              <>
                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => (window.location.href = "/admin")}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    {i18n.t("admin")}
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => (window.location.href = "/")}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Home className="w-4 h-4 mr-2" />
                  {i18n.t("myInhabitants")}
                </Button>
              </>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="text-muted-foreground hover:text-foreground"
            >
              <Globe className="w-4 h-4 mr-2" />
              {i18n.getCurrentLanguage().toUpperCase()}
            </Button>

            {isAuthenticated && (
              <div className="relative" ref={menuRef}>
                <Button
                  variant="ghost"
                  className="p-0 h-auto flex items-center gap-2"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  <Avatar className="w-10 h-10 glow">
                    <AvatarImage src={user?.imageUrl || CONFIG.images.defaultUser} />
                    <AvatarFallback className="bg-primary/20 text-primary">
                      {user?.nombre?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showUserMenu ? "rotate-180" : ""}`} />
                </Button>

                {showUserMenu && (
                  <Card className="absolute right-0 mt-2 w-56 p-2 shadow-lg z-50 cyber-border">
                    <div className="space-y-1">
                      <button
                        onClick={handleViewProfile}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors text-left"
                      >
                        <User className="w-4 h-4" />
                        {i18n.t("profile")}
                      </button>

                      <button
                        onClick={handleEditProfile}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors text-left"
                      >
                        <Edit className="w-4 h-4" />
                        {i18n.t("edit")} {i18n.t("profile")}
                      </button>

                      <button
                        onClick={handleChangePassword}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors text-left"
                      >
                        <Lock className="w-4 h-4" />
                        Cambiar Contraseña
                      </button>

                      <div className="h-px bg-border my-1" />

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-destructive hover:text-destructive-foreground transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        {i18n.t("logout")}
                      </button>
                    </div>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {isAuthenticated && (
        <ProfileModal
          isOpen={showProfile}
          onClose={() => setShowProfile(false)}
          initialMode={isEditingProfile ? "edit" : isChangingPassword ? "password" : "view"}
        />
      )}
    </>
  )
}
