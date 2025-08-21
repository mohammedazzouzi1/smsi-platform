import { NextResponse } from "next/server"
export const runtime = "nodejs"
import { requireAuth } from "@/lib/middleware/auth"
import { promises as fs } from "fs"
import path from "path"
import { UserModel } from "@/lib/models/User"

export const POST = requireAuth(async (req) => {
  // ensure multipart
  const contentType = req.headers.get("content-type") || ""
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return NextResponse.json({ error: "Content-Type must be multipart/form-data" }, { status: 400 })
  }

  const form = await req.formData()
  const file = form.get("file") as File | null
  if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 })

  const allowed = ["image/jpeg", "image/png", "image/webp"]
  if (!allowed.includes(file.type)) {
    return NextResponse.json({ error: "Invalid file type" }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const ext = file.type === "image/png" ? ".png" : file.type === "image/webp" ? ".webp" : ".jpg"

  // @ts-ignore added by requireAuth
  const userId = req.user!.userId
  const dir = path.join(process.cwd(), "public", "avatars")
  await fs.mkdir(dir, { recursive: true })
  const filename = `${userId}-${Date.now()}${ext}`
  const filePath = path.join(dir, filename)
  await fs.writeFile(filePath, buffer)

  const url = `/avatars/${filename}`
  await UserModel.updateProfile(userId, { avatar_url: url })

  return NextResponse.json({ url })
})
