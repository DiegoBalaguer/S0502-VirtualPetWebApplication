import { CONFIG, buildApiUrl } from "./config"
import { authManager } from "./auth"

export interface PetImageRequestDto {
  petId: number
  age: number
}

export interface PetImageRespUserDto {
  id: number
  petId: number
  age: number
  imageUrl: string
}

export const getPetImage = async (petId: number, age: number): Promise<string> => {
  try {
    const response = await fetch(buildApiUrl(CONFIG.endpoints.petImage), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authManager.getAuthHeaders(),
      },
      body: JSON.stringify({
        petId,
        age,
      } as PetImageRequestDto),
    })

    if (response.ok) {
      const imageData: PetImageRespUserDto = await response.json()
      return imageData.imageUrl
    } else {
      console.error("Error fetching pet image:", response.statusText)
      return CONFIG.images.defaultPet
    }
  } catch (error) {
    console.error("Error fetching pet image:", error)
    return CONFIG.images.defaultPet
  }
}

const imageCache = new Map<string, string>()

export const getCachedPetImage = async (petId: number, age: number): Promise<string> => {
  const cacheKey = `${petId}-${age}`

  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey)!
  }

  const imageUrl = await getPetImage(petId, age)
  imageCache.set(cacheKey, imageUrl)
  return imageUrl
}
