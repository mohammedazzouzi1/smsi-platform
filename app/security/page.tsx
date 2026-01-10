"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, ExternalLink } from "lucide-react"
import { useI18n } from "@/lib/i18n"
import { SecuritySummaryCard } from "@/components/security/SecuritySummaryCard"

export default function SecurityHubPage() {
  const { t } = useI18n()
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">{t("securityHub")}</h1>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">{t("backToDashboard")}</Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <SecuritySummaryCard />

        <Card>
          <CardHeader>
            <CardTitle>{t("securityHub")}</CardTitle>
            <CardDescription>{t("securityHubDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">{t("guides")}</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                  <li>
                    <a className="text-blue-600 hover:underline" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noreferrer noopener">
                      OWASP Top 10 <ExternalLink className="inline h-3 w-3 ml-1" />
                    </a>
                  </li>
                  <li>
                    <a className="text-blue-600 hover:underline" href="https://www.cisecurity.org/controls/cis-controls/" target="_blank" rel="noreferrer noopener">
                      CIS Controls <ExternalLink className="inline h-3 w-3 ml-1" />
                    </a>
                  </li>
                  <li>
                    <a className="text-blue-600 hover:underline" href="https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online" target="_blank" rel="noreferrer noopener">
                      NCSC Top Tips <ExternalLink className="inline h-3 w-3 ml-1" />
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">{t("referentials")}</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                  <li>ISO 27001 / 27002</li>
                  <li>ISO 27005 (Gestion des risques)</li>
                  <li>RGPD / GDPR</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Sessions et appareils</CardTitle>
              <CardDescription>Voir et révoquer les connexions actives</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Bientôt: liste des sessions et bouton révoquer</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Authentification à deux facteurs (2FA)</CardTitle>
              <CardDescription>Activer TOTP et gérer les codes de secours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Bientôt: QR code TOTP, saisie du code, gestion 2FA</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Passkeys (WebAuthn)</CardTitle>
              <CardDescription>Enregistrer et gérer vos clés de sécurité</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Bientôt: enregistrement/suppression de passkeys</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mot de passe</CardTitle>
              <CardDescription>Changer votre mot de passe</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Bientôt: formulaire de changement avec zxcvbn</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alertes de sécurité</CardTitle>
              <CardDescription>Recevoir un e-mail pour les connexions suspectes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Bientôt: interrupteur d'activation et préférences</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>Derniers événements liés à la sécurité</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Bientôt: liste des événements avec pagination</div>
            </CardContent>
          </Card>
        </div>

        <div className="text-right">
          <Link href="/dashboard">
            <Button variant="secondary">{t("backToDashboard")}</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
