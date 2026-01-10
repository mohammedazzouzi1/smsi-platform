"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import React from "react"

interface BackButtonProps {
  label?: string
  className?: string
  fallbackHref?: string
}

export function BackButton({ label = "Back", className, fallbackHref }: BackButtonProps) {
  const router = useRouter()

  const goBack = () => {
    if (typeof window !== "undefined" && document.referrer && window.location.host === new URL(document.referrer).host) {
      router.back()
    } else if (typeof window !== "undefined" && window.history.length > 1) {
      router.back()
    } else {
      router.push(fallbackHref || "/")
    }
  }

  return (
    <Button type="button" variant="ghost" size="sm" className={className} onClick={goBack}>
      <ArrowLeft className="mr-2 h-4 w-4" /> {label}
    </Button>
  )
}
