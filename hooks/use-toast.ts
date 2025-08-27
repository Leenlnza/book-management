type ToastProps = {
  title?: string
  description?: string
  variant?: "default" | "destructive"
}

export const useToast = () => {
  const toast = ({ title, description, variant = "default" }: ToastProps) => {
    // Simple alert implementation - can be replaced with proper toast library
    const message = `${title || ""}${description ? `\n${description}` : ""}`
    if (variant === "destructive") {
      alert(`❌ ${message}`)
    } else {
      alert(`✅ ${message}`)
    }
  }

  return { toast }
}
