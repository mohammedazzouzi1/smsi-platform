// Captcha verification utility. Supports Cloudflare Turnstile or Google reCAPTCHA v3 via env configuration.
// Set one of the following envs to enable verification:
// - TURNSTILE_SECRET
// - RECAPTCHA_SECRET

export async function verifyCaptcha(token: string | undefined, ip?: string): Promise<{ ok: boolean; message?: string }> {
  if (!process.env.TURNSTILE_SECRET && !process.env.RECAPTCHA_SECRET) {
    // Captcha disabled
    return { ok: true }
  }

  if (!token) return { ok: false, message: "Missing captcha token" }

  try {
    if (process.env.TURNSTILE_SECRET) {
      const resp = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET, response: token, remoteip: ip || "" }),
      })
      const data = (await resp.json()) as { success: boolean; "error-codes"?: string[] }
      return data.success ? { ok: true } : { ok: false, message: data["error-codes"]?.join(", ") || "Captcha failed" }
    }

    // reCAPTCHA v3
    const recaptcha = new URL("https://www.google.com/recaptcha/api/siteverify")
    const params = new URLSearchParams({ secret: process.env.RECAPTCHA_SECRET!, response: token })
    if (ip) params.set("remoteip", ip)
    const resp = await fetch(recaptcha, { method: "POST", body: params })
    const data = (await resp.json()) as { success: boolean; score?: number }
    // Optionally enforce score >= 0.5
    if (!data.success || (typeof data.score === "number" && data.score < 0.5)) return { ok: false, message: "Captcha failed" }
    return { ok: true }
  } catch (e) {
    return { ok: false, message: "Captcha verification error" }
  }
}
