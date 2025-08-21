"use client"

import React, { createContext, useContext, useEffect, useMemo, useState } from "react"

export type Lang = "en" | "fr"

type Messages = typeof messages.en

const messages = {
  en: {
    appTitle: "SMSI Platform",
    welcome: (name?: string) => `Welcome back, ${name ?? ""}!`.trim(),
    welcomeSub: "Continue your cybersecurity awareness training journey.",
    profile: "Profile",
    logout: "Logout",
    quickActions: "Quick Actions",
    quickActionsDesc: "Common tasks and resources",
    viewCertificates: "View Certificates",
    learningResources: "Learning Resources",
    securityGuidelines: "Security Guidelines",
    overallProgress: "Overall Progress",
    modulesCompleted: "Modules Completed",
    modulesPassed: "Modules Passed",
    availableModules: "Available Modules",
    trainingModules: "Training Modules",
    trainingModulesNoun: "training modules",
    searchModules: "Search modules...",
    difficulty: "Difficulty",
    allLevels: "All levels",
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    completion: "Completion",
    all: "All",
    completed: "Completed",
    notCompleted: "Not completed",
    reset: "Reset",
    min: "min",
    score: "Score",
    passed: "Passed",
    failed: "Failed",
    reviewModule: "Review Module",
    startModule: "Start Module",
    of: "of",
    scoreGte80: "≥80% score",
    // Dashboard extras
    resume: "Resume",
    resumeWhereLeft: "Resume where you left off",
    continue: "Continue",
    tipOfDay: "Tip of the day",
    securityHub: "Security Hub",
    securityHubDesc: "Best practices, frameworks, and references",
    openSecurityHub: "Open Security Hub",
    guides: "Guides",
    referentials: "Referentials",
    backToDashboard: "Back to Dashboard",
    // Quiz page
    quiz: "Quiz",
    exitQuiz: "Exit Quiz",
    progress: "Progress",
    completePercent: "% Complete",
    questionNumber: "Question",
    questionOf: "of",
    previous: "Previous",
    nextQuestion: "Next Question",
    submitQuiz: "Submit Quiz",
    submitting: "Submitting...",
    mustScore80: "You need to score 80% or higher to pass this quiz and earn your certificate. Take your time and read each question carefully.",
    point: "point",
    points: "points",
    // Results page
    quizResults: "Quiz Results",
    congratulations: "Congratulations!",
    quizComplete: "Quiz Complete",
    yourScore: "Your Score",
    passThreshold: "Pass Threshold: 80%",
    passedLabel: "PASSED",
    failedLabel: "FAILED",
    certificateEarnedTitle: "Certificate Earned!",
    certificateEarnedDesc: "You've earned a certificate for completing this cybersecurity training module.",
    generatingCertificate: "Generating Certificate...",
    downloadCertificate: "Download Certificate",
    performanceSummary: "Performance Summary",
    finalScore: "Final Score",
    status: "Status",
    nextSteps: "Next Steps",
    nextStepsPassed: "• Continue to the next training module\n• Download and save your certificate\n• Apply what you've learned in your daily work\n• Share your achievement with your team",
    nextStepsFailed: "• Review the training material again\n• Focus on areas where you had difficulty\n• Retake the quiz when you feel ready\n• Ask your supervisor for additional resources",
    retakeQuiz: "Retake Quiz",
    continueLearning: "Continue Learning",
    detailedReview: "Detailed Review",
    seeExplanations: "See correct answers and explanations",
    yourAnswer: "Your answer",
    correctAnswer: "Correct answer",
    correct: "Correct",
    incorrect: "Incorrect",
    // Certificates page
    back: "Back",
    certificateOverview: "Certificate Overview",
    certificateOverviewDesc: "Your cybersecurity training achievements",
    certificatesEarned: "Certificates Earned",
    averageScore: "Average Score",
    downloaded: "Downloaded",
    certificateSubtitle: "Cybersecurity Training Certificate",
    downloadPdf: "Download PDF",
    iso27001Compliant: "ISO 27001 Compliant",
    noCertsTitle: "No Certificates Yet",
    noCertsCta: "Start Training",
    certInfo: "Certificate Information",
    certInfoB1: "Certificates are automatically generated when you pass a training module with 80% or higher score.",
    certInfoB2: "Each certificate includes a unique ID for verification purposes.",
    certInfoB3: "All certificates are compliant with ISO 27001, ISO 27002, ISO 27005, and RGPD regulations.",
    certInfoB4: "Certificates can be downloaded multiple times and are valid indefinitely.",
    certInfoB5: "Share your certificates with employers or include them in your professional portfolio.",
    errorLoadCertificates: "Failed to load certificates",
    errorDownloadCertificate: "Failed to download certificate. Please try again.",
    startTraining: "Start Training",
    errorLoadModules: "Failed to load training modules",
    // Certificate verification
    verificationCode: "Verification code",
    scanToVerify: "Scan to verify",
    noVerificationCodeYet: "Verification code will appear after generating the PDF.",
    // Profile specific
    photo: "Photo",
    name: "Name",
    email: "Email",
    phone: "Phone number",
    save: "Save",
    saving: "Saving...",
    achievements: "Achievements",
    achievementsDesc: "Your current training rank based on earned certificates",
    xp: "XP",
    streak: "Streak",
    days: "days",
    leaderboardOptIn: "Show me on the leaderboard",
    leaderboardOptInDesc: "Allow displaying your name and stats on the leaderboard",
    certificates: "My Certificates",
    certificatesDesc: "Download certificates for modules you have passed",
    generating: "Generating...",
    download: "Download",
    noCerts: "No certificates yet. Pass modules with ≥80% to earn one.",
    completedOn: "Completed",
    // Language
    langEnglish: "English",
    langFrench: "Français",
    // Leaderboard
    leaderboard: "Leaderboard",
    leaderboardDesc: "Top performers (only users who opted in)",
    user: "User",
    avgScore: "Avg. score",
    timeSpent: "Time spent",
    loading: "Loading...",
    noData: "No data",
  },
  fr: {
    appTitle: "Plateforme SMSI",
    welcome: (name?: string) => `Bon retour, ${name ?? ""}!`.trim(),
    welcomeSub: "Poursuivez votre parcours de sensibilisation à la cybersécurité.",
    profile: "Profil",
    logout: "Déconnexion",
    quickActions: "Actions rapides",
    quickActionsDesc: "Tâches et ressources courantes",
    viewCertificates: "Mes certificats",
    learningResources: "Ressources d'apprentissage",
    securityGuidelines: "Bonnes pratiques sécurité",
    overallProgress: "Progression globale",
    modulesCompleted: "Modules terminés",
    modulesPassed: "Modules réussis",
    availableModules: "Modules disponibles",
    trainingModules: "Modules de formation",
    trainingModulesNoun: "modules de formation",
    searchModules: "Rechercher des modules...",
    difficulty: "Difficulté",
    allLevels: "Tous niveaux",
    beginner: "Débutant",
    intermediate: "Intermédiaire",
    advanced: "Avancé",
    completion: "Avancement",
    all: "Tous",
    completed: "Terminé",
    notCompleted: "Non terminé",
    reset: "Réinitialiser",
    min: "min",
    score: "Score",
    passed: "Réussi",
    failed: "Échoué",
    reviewModule: "Revoir le module",
    startModule: "Commencer le module",
    of: "sur",
    scoreGte80: ">=80% de score",
    // Dashboard extras
    resume: "Reprendre",
    resumeWhereLeft: "Reprendre là où vous vous êtes arrêté",
    continue: "Continuer",
    tipOfDay: "Conseil du jour",
    securityHub: "Espace Sécurité",
    securityHubDesc: "Bonnes pratiques, référentiels et ressources",
    openSecurityHub: "Ouvrir l'Espace Sécurité",
    guides: "Guides",
    referentials: "Référentiels",
    backToDashboard: "Retour au tableau de bord",
    // Quiz page
    quiz: "Quiz",
    exitQuiz: "Quitter le quiz",
    progress: "Progression",
    completePercent: "% terminé",
    questionNumber: "Question",
    questionOf: "sur",
    previous: "Précédent",
    nextQuestion: "Question suivante",
    submitQuiz: "Soumettre le quiz",
    submitting: "Envoi...",
    mustScore80: "Vous devez obtenir 80% ou plus pour réussir ce quiz et obtenir votre certificat. Prenez votre temps et lisez attentivement chaque question.",
    point: "point",
    points: "points",
    // Results page
    quizResults: "Résultats du quiz",
    congratulations: "Félicitations !",
    quizComplete: "Quiz terminé",
    yourScore: "Votre score",
    passThreshold: "Seuil de réussite : 80%",
    passedLabel: "RÉUSSI",
    failedLabel: "ÉCHOUÉ",
    certificateEarnedTitle: "Certificat obtenu !",
    certificateEarnedDesc: "Vous avez obtenu un certificat pour avoir terminé ce module de formation en cybersécurité.",
    generatingCertificate: "Génération du certificat...",
    downloadCertificate: "Télécharger le certificat",
    performanceSummary: "Résumé des performances",
    finalScore: "Score final",
    status: "Statut",
    nextSteps: "Étapes suivantes",
    nextStepsPassed: "• Passez au module suivant\n• Téléchargez et enregistrez votre certificat\n• Appliquez ce que vous avez appris au quotidien\n• Partagez votre réussite avec votre équipe",
    nextStepsFailed: "• Revoyez le contenu de formation\n• Concentrez-vous sur les points de difficulté\n• Reprenez le quiz lorsque vous êtes prêt\n• Demandez des ressources supplémentaires à votre responsable",
    retakeQuiz: "Reprendre le quiz",
    continueLearning: "Continuer l'apprentissage",
    detailedReview: "Revue détaillée",
    seeExplanations: "Voir les bonnes réponses et les explications",
    yourAnswer: "Votre réponse",
    correctAnswer: "Bonne réponse",
    correct: "Correct",
    incorrect: "Incorrect",
    // Certificates page
    back: "Retour",
    certificateOverview: "Aperçu des certificats",
    certificateOverviewDesc: "Vos accomplissements de formation en cybersécurité",
    certificatesEarned: "Certificats obtenus",
    averageScore: "Score moyen",
    downloaded: "Téléchargés",
    certificateSubtitle: "Certificat de formation en cybersécurité",
    downloadPdf: "Télécharger le PDF",
    iso27001Compliant: "Conforme ISO 27001",
    noCertsTitle: "Aucun certificat",
    noCertsCta: "Commencer la formation",
    certInfo: "Informations sur les certificats",
    certInfoB1: "Les certificats sont générés automatiquement lorsque vous réussissez un module avec un score de 80% ou plus.",
    certInfoB2: "Chaque certificat inclut un identifiant unique pour la vérification.",
    certInfoB3: "Tous les certificats sont conformes aux normes ISO 27001, ISO 27002, ISO 27005 et au RGPD.",
    certInfoB4: "Les certificats peuvent être téléchargés plusieurs fois et sont valables indéfiniment.",
    certInfoB5: "Partagez vos certificats avec des employeurs ou ajoutez-les à votre portfolio professionnel.",
    errorLoadCertificates: "Échec du chargement des certificats",
    errorDownloadCertificate: "Échec du téléchargement du certificat. Veuillez réessayer.",
    startTraining: "Commencer la formation",
    errorLoadModules: "Échec du chargement des modules de formation",
    // Certificate verification
    verificationCode: "Code de vérification",
    scanToVerify: "Scanner pour vérifier",
    noVerificationCodeYet: "Le code de vérification apparaîtra après la génération du PDF.",
    // Profile specific
    photo: "Photo",
    name: "Nom",
    email: "E-mail",
    phone: "Numéro de téléphone",
    save: "Enregistrer",
    saving: "Enregistrement...",
    achievements: "Succès",
    achievementsDesc: "Votre niveau actuel basé sur les certificats obtenus",
    xp: "XP",
    streak: "Série",
    days: "jours",
    leaderboardOptIn: "M'afficher dans le classement",
    leaderboardOptInDesc: "Autoriser l'affichage de votre nom et de vos statistiques dans le classement",
    certificates: "Mes Certificats",
    certificatesDesc: "Téléchargez les certificats des modules réussis",
    generating: "Génération...",
    download: "Télécharger",
    noCerts: "Aucun certificat pour le moment. Réussissez un module avec ≥80% pour en obtenir un.",
    completedOn: "Terminé le",
    // Language
    langEnglish: "English",
    langFrench: "Français",
    // Leaderboard
    leaderboard: "Classement",
    leaderboardDesc: "Meilleurs performeurs (uniquement les utilisateurs ayant opté pour l'affichage)",
    user: "Utilisateur",
    avgScore: "Score moy.",
    timeSpent: "Temps passé",
    loading: "Chargement...",
    noData: "Aucune donnée",
  },
}

interface I18nContextType {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: keyof Messages, ...args: any[]) => any
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en")

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang") as Lang | null
      if (saved === "en" || saved === "fr") setLang(saved)
    } catch {}
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem("lang", lang)
    } catch {}
  }, [lang])

  const t = useMemo(() => {
    return (key: keyof Messages, ...args: any[]) => {
      const value = (messages as any)[lang][key]
      return typeof value === "function" ? value(...args) : value
    }
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n must be used within I18nProvider")
  return ctx
}
