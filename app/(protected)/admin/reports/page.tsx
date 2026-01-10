"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BackButton } from "@/components/ui/back-button"
import { Button } from "@/components/ui/button"
import { Download, FileSpreadsheet, Users, BookOpen, Percent } from "lucide-react"

export default function AdminReportsPage() {
  const router = useRouter()
  const [error, setError] = useState("")

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    const parsed = JSON.parse(userData)
    if (parsed.role !== "admin") router.push("/dashboard")
  }, [router])

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="container mx-auto space-y-6">
        <BackButton className="mb-2" />
        <h1 className="text-2xl font-bold">Reports</h1>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Overview CSV */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" /> Overview (CSV)
              </CardTitle>
              <CardDescription>Global KPIs: users, modules, difficulty breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/api/admin/reports/overview">
                <Button className="w-full">
                  <Download className="h-4 w-4 mr-2" /> Download CSV
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Users & Plans (download) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" /> Users & Plans
              </CardTitle>
              <CardDescription>Plan, status, trial end</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/api/admin/reports/users-plans">
                <Button className="w-full" variant="outline">
                  <Download className="h-4 w-4 mr-2" /> Download CSV
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Modules Performance (download) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" /> Modules Performance
              </CardTitle>
              <CardDescription>Attempts, pass rate per module</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/api/admin/reports/modules-performance">
                <Button className="w-full" variant="outline">
                  <Download className="h-4 w-4 mr-2" /> Download CSV
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Coupons (placeholder) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5" /> Coupons
              </CardTitle>
              <CardDescription>Usage, expiry, redemptions (coming soon)</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin/coupons">
                <Button className="w-full" variant="outline">
                  Manage coupons
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
