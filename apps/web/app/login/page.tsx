"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Database, Mail, Lock, ArrowRight, Eye, EyeOff, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { authApi } from "@/lib/api"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [conflictEmail, setConflictEmail] = useState<string | null>(null)
  const [forceLogoutLoading, setForceLogoutLoading] = useState(false)

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setError("")
    setConflictEmail(null)

    if (!email || !password) {
      setError("Please fill in all fields")
      return
    }

    try {
      setSubmitting(true)
      await authApi.login(email, password)
      router.push("/dashboard")
    } catch (err: unknown) {
      const typedErr = err as { status?: number; data?: { code?: string; current_user_email?: string }; message?: string }
      
      // Handle session conflict (409)
      if (typedErr.status === 409 && typedErr.data?.code === "SESSION_CONFLICT") {
        setConflictEmail(typedErr.data.current_user_email || "another user")
        return
      }
      
      const msg = typedErr.message || 'Login failed'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleForceLogout = async () => {
    try {
      setForceLogoutLoading(true)
      await authApi.forceLogout()
      setConflictEmail(null)
      // Retry login after clearing session
      await handleSubmit()
    } catch {
      setError("Failed to clear existing session")
      setConflictEmail(null)
    } finally {
      setForceLogoutLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <Database className="h-8 w-8" />
            <span className="font-mono text-2xl font-bold">FuckDB</span>
          </div>
          <p className="text-center text-sm text-muted-foreground">Database schema visualization and design tool</p>
        </div>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>Sign in to your account to continue</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-destructive"
                >
                  {error}
                </motion.p>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? "Signing in..." : "Sign in"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-medium text-foreground underline-offset-4 hover:underline">
                Sign up
              </Link>
            </p>
          </CardFooter>
        </Card>
      </motion.div>

      {/* Session Conflict Dialog */}
      <Dialog open={!!conflictEmail} onOpenChange={() => setConflictEmail(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Session Conflict
            </DialogTitle>
            <DialogDescription className="pt-2">
              <strong className="text-foreground">{conflictEmail}</strong> is currently logged in on this browser.
              You must logout first to continue.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setConflictEmail(null)} disabled={forceLogoutLoading}>
              Cancel
            </Button>
            <Button onClick={handleForceLogout} disabled={forceLogoutLoading}>
              {forceLogoutLoading ? "Logging out..." : "Logout & Continue"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
