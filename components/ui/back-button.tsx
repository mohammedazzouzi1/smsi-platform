"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import React from "react"

interface BackButtonProps {
  label?: string
  className?: string
}

export function BackButton({ label = "Back", className }: BackButtonProps) {
  const router = useRouter()
  return (
    <Button type="button" variant="ghost" size="sm" className={className} onClick={() => router.back()}>
      <ArrowLeft className="mr-2 h-4 w-4" /> {label}
    </Button>
  )
}
