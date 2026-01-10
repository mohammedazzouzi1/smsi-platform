"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function SecuritySummaryCard() {
  // Placeholder values – to be wired to real API later
  const twoFAEnabled = false
  const emailVerified = true
  const lastLogin = "—"
  const riskScore = "Medium"

  return (
    <Card>
      <CardHeader>
        <CardTitle>Résumé sécurité</CardTitle>
        <CardDescription>État de sécurité de votre compte</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center justify-between">
            <span>Vérification e-mail</span>
            <Badge variant="outline" className={emailVerified ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"}>
              {emailVerified ? "Vérifié" : "À vérifier"}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>2FA</span>
            <Badge variant="outline" className={twoFAEnabled ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}>
              {twoFAEnabled ? "Activée" : "Désactivée"}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Dernière connexion</span>
            <span className="text-gray-600">{lastLogin}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Score de risque</span>
            <Badge variant="outline">{riskScore}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
