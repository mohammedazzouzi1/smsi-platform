"use client"
// SMSI Cybersecurity Platform - Landing Page
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Users, Award, BookOpen, Lock, CheckCircle } from "lucide-react"
import { motion } from "framer-motion"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-foreground">SMSI Platform</h1>
          </div>
          <nav className="flex items-center space-x-4">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="outline">Se connecter</Button>
            </Link>
            <Link href="/register">
              <Button>Commencer</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-4xl mx-auto rounded-3xl border border-white/30 dark:border-white/10 bg-white/60 dark:bg-card/50 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(31,38,135,0.20)] px-6 sm:px-10 py-12"
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
              Plateforme de sensibilisation à la cybersécurité
            </h2>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
              Un Système de Management de la Sécurité de l'Information (SMSI) moderne et conforme (ISO 27001/27002/27005, RGPD),
              avec des modules interactifs et des certificats vérifiables.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Commencer
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                  Accéder au tableau de bord
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-background">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center text-foreground mb-12">Une formation cybersécurité complète</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }}>
            <Card className="bg-white/70 dark:bg-card/50 backdrop-blur-md border border-white/30 dark:border-white/10">
              <CardHeader>
                <BookOpen className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Modules interactifs</CardTitle>
                <CardDescription>
                  Contenus engageants: phishing, mots de passe, sécurité physique, gestion des accès.
                </CardDescription>
              </CardHeader>
            </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.05 }}>
            <Card className="bg-white/70 dark:bg-card/50 backdrop-blur-md border border-white/30 dark:border-white/10">
              <CardHeader>
                <CheckCircle className="h-12 w-12 text-green-600 mb-4" />
                <CardTitle>Évaluations</CardTitle>
                <CardDescription>
                  Quiz interactifs avec retours immédiats pour mesurer votre progression.
                </CardDescription>
              </CardHeader>
            </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.1 }}>
            <Card className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-white/30 dark:border-white/10">
              <CardHeader>
                <Award className="h-12 w-12 text-yellow-600 mb-4" />
                <CardTitle>Certificats numériques</CardTitle>
                <CardDescription>
                  Obtenez des certificats PDF personnalisés après réussite des modules (≥ 80%).
                </CardDescription>
              </CardHeader>
            </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.15 }}>
            <Card className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-white/30 dark:border-white/10">
              <CardHeader>
                <Lock className="h-12 w-12 text-red-600 mb-4" />
                <CardTitle>Conformité</CardTitle>
                <CardDescription>
                  Aligné ISO 27001/27002/27005 et RGPD pour répondre aux exigences de conformité.
                </CardDescription>
              </CardHeader>
            </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.2 }}>
            <Card className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-white/30 dark:border-white/10">
              <CardHeader>
                <Users className="h-12 w-12 text-purple-600 mb-4" />
                <CardTitle>Gestion des utilisateurs</CardTitle>
                <CardDescription>
                  Tableau de bord d'admin pour gérer les utilisateurs, suivre la progression et générer des rapports.
                </CardDescription>
              </CardHeader>
            </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.25 }}>
            <Card className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-white/30 dark:border-white/10">
              <CardHeader>
                <Shield className="h-12 w-12 text-indigo-600 mb-4" />
                <CardTitle>Sécurité d'abord</CardTitle>
                <CardDescription>
                  Bonnes pratiques: chiffrement, journalisation d'audit, contrôle d'accès par rôles.
                </CardDescription>
              </CardHeader>
            </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section className="py-16 px-4 bg-background">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-3xl font-bold text-foreground mb-8">Conformité réglementaire</h3>
            <p className="text-lg text-muted-foreground mb-8">
              Aidez votre organisation à respecter les exigences de formation cybersécurité tout en restant conforme
              aux standards internationaux et aux réglementations locales.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white/80 dark:bg-card/50 backdrop-blur-md p-6 rounded-lg border border-white/30 dark:border-white/10">
                <h4 className="font-semibold text-foreground mb-2">ISO 27001</h4>
                <p className="text-sm text-muted-foreground">Information Security Management Systems</p>
              </div>
              <div className="bg-white/80 dark:bg-card/50 backdrop-blur-md p-6 rounded-lg border border-white/30 dark:border-white/10">
                <h4 className="font-semibold text-foreground mb-2">ISO 27002</h4>
                <p className="text-sm text-muted-foreground">Security Controls Implementation</p>
              </div>
              <div className="bg-white/80 dark:bg-card/50 backdrop-blur-md p-6 rounded-lg border border-white/30 dark:border-white/10">
                <h4 className="font-semibold text-foreground mb-2">ISO 27005</h4>
                <p className="text-sm text-muted-foreground">Information Security Risk Management</p>
              </div>
              <div className="bg-white/80 dark:bg-card/50 backdrop-blur-md p-6 rounded-lg border border-white/30 dark:border-white/10">
                <h4 className="font-semibold text-foreground mb-2">RGPD/GDPR</h4>
                <p className="text-sm text-muted-foreground">Data Protection Regulation</p>
              </div>
              <div className="bg-white/80 dark:bg-card/50 backdrop-blur-md p-6 rounded-lg border border-white/30 dark:border-white/10">
                <h4 className="font-semibold text-foreground mb-2">Loi 05.20</h4>
                <p className="text-sm text-muted-foreground">Cybersecurity of Sensitive Systems</p>
              </div>
              <div className="bg-white/80 dark:bg-card/50 backdrop-blur-md p-6 rounded-lg border border-white/30 dark:border-white/10">
                <h4 className="font-semibold text-foreground mb-2">Loi 09.08</h4>
                <p className="text-sm text-muted-foreground">Personal Data Protection</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white/40 dark:bg-background/60 backdrop-blur py-12 px-4 text-foreground">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Shield className="h-6 w-6" />
            <span className="text-lg font-semibold">SMSI Platform</span>
          </div>
          <p className="text-muted-foreground mb-4">
            Secure, compliant cybersecurity awareness training for modern organizations.
          </p>
          <p className="text-sm text-muted-foreground">© 2025 SMSI Platform. Sécurité et conformité par design.</p>
        </div>
      </footer>
    </div>
  )
}
