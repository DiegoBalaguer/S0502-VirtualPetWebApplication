export async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const contentType = response.headers.get("content-type")

    if (contentType?.includes("application/json")) {
      const errorData = await response.json()
      // El backend puede devolver el mensaje en diferentes formatos
      return errorData.message || errorData.error || errorData.details || JSON.stringify(errorData)
    } else {
      const errorText = await response.text()
      try {
        // Intentar parsear como JSON por si acaso
        const errorData = JSON.parse(errorText)
        return errorData.message || errorData.error || errorText
      } catch {
        return errorText || `Error ${response.status}: ${response.statusText}`
      }
    }
  } catch (error) {
    return `Error ${response.status}: ${response.statusText}`
  }
}

export function showErrorToast(message: string) {
  // Usar alert por ahora, pero se puede reemplazar con un toast más elegante
  alert(message)
}

export async function handleApiError(response: Response): Promise<string> {
  const errorMessage = await extractErrorMessage(response)
  return errorMessage
}
