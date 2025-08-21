"use client"

import { useI18n, Lang } from "@/lib/i18n"
import { Button } from "@/components/ui/button"

export default function LanguageSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useI18n()
  const btn = (l: Lang, label: string, left?: boolean) => (
    <Button
      type="button"
      variant={lang === l ? "default" : "outline"}
      size="sm"
      onClick={() => setLang(l)}
      className={(left ? "rounded-r-none" : "rounded-l-none") + " h-8 px-3"}
      aria-pressed={lang === l}
    >
      {label}
    </Button>
  )
  return (
    <div className={"inline-flex items-center border rounded-md overflow-hidden " + className}>
      {btn("en", "EN", true)}
      {btn("fr", "FR")}
    </div>
  )
}
