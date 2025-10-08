"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CONFIG, buildApiUrl } from "@/lib/config"
import { authManager } from "@/lib/auth"
import { i18n } from "@/lib/i18n"
import { Save, X } from "lucide-react"

interface PetType {
  id: number
  name: string
  description: string
}

interface CreatePetModalProps {
  isOpen: boolean
  onClose: () => void
  onPetCreated: () => void
}

export function CreatePetModal({ isOpen, onClose, onPetCreated }: CreatePetModalProps) {
  const [petTypes, setPetTypes] = useState<PetType[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    petTypeId: "",
  })

  useEffect(() => {
    if (isOpen) {
      loadPetTypes()
      setFormData({
        name: "",
        petTypeId: "",
      })
      setError("")
    }
  }, [isOpen])

  const loadPetTypes = async () => {
    try {
      const response = await fetch(buildApiUrl(CONFIG.endpoints.petList), {
        headers: authManager.getAuthHeaders(),
      })

      if (response.ok) {
        const types = await response.json()
        setPetTypes(types)
      }
    } catch (error) {
      console.error("Error loading pet types:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const user = authManager.getCurrentUser()
    if (!user) return

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(buildApiUrl(CONFIG.endpoints.petUsersCreate), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authManager.getAuthHeaders(),
        },
        body: JSON.stringify({
          name: formData.name,
          petTypeId: Number.parseInt(formData.petTypeId),
          userId: user.id,
        }),
      })

      if (response.ok) {
        onPetCreated()
        onClose()
      } else {
        throw new Error("Error al crear el habitante")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear el habitante")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="cyber-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">{i18n.t("createPet")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">{i18n.t("petName")}</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nombre de tu habitante"
              required
            />
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">{i18n.t("petType")}</label>
            <Select
              value={formData.petTypeId}
              onValueChange={(value) => setFormData({ ...formData, petTypeId: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un tipo de habitante" />
              </SelectTrigger>
              <SelectContent>
                {petTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id.toString()}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && <div className="text-destructive text-sm">{error}</div>}

          <div className="flex space-x-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1 glow">
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Creando..." : i18n.t("create")}
            </Button>
            <Button type="button" onClick={onClose} variant="outline" className="flex-1 bg-transparent">
              <X className="w-4 h-4 mr-2" />
              {i18n.t("cancel")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
