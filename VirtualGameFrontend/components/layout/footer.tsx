"use client"

import { useState, useEffect } from "react"
import { i18n } from "@/lib/i18n"
import { Bell, CheckCircle } from "lucide-react"

export function Footer() {
  const [notifications, setNotifications] = useState<string[]>([])
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <footer className="cyber-border bg-card/30 backdrop-blur-sm mt-auto">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between text-sm">
          {/* Mensajes y notificaciones */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-success">
              <CheckCircle className="w-4 h-4" />
              <span>{i18n.t("cityOperating")}</span>
            </div>

            {notifications.length > 0 && (
              <div className="flex items-center space-x-2 text-info">
                <Bell className="w-4 h-4" />
                <span>{notifications.length} notificaciones</span>
              </div>
            )}
          </div>

          {/* Hora del sistema */}
          <div className="text-muted-foreground font-mono">{currentTime.toLocaleTimeString()}</div>
        </div>
      </div>
    </footer>
  )
}
