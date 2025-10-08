"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { PetsListPage } from "@/components/pages/pets-list-page"
import { useEffect, useState } from "react"

export default function HomePage() {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // Esperar a que el componente esté montado antes de verificar autenticación
    setIsReady(true)
  }, [])

  if (!isReady) {
    return null
  }

  return (
    <MainLayout>
      <PetsListPage />
    </MainLayout>
  )
}
