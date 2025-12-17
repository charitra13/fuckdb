"use client"

import { useState, useEffect } from "react"
import { authApi } from "@/lib/api"

export interface User {
  id: string
  email: string
  full_name?: string
}

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function fetchUser() {
      try {
        setLoading(true)
        const response = await authApi.me()
        
        if (mounted && response) {
          // The API returns { status, user: { id, email, user_metadata: { full_name } } }
          const userData = response.user
          
          if (userData) {
            setUser({
              id: userData.id || userData.sub,
              email: userData.email,
              full_name: userData.user_metadata?.full_name || userData.full_name,
            })
          }
        }
      } catch (err) {
        if (mounted) {
          setError("Failed to load user")
          // If auth fails, redirect to login
          if ((err as any)?.status === 401) {
            window.location.assign("/login")
          }
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    fetchUser()

    return () => {
      mounted = false
    }
  }, [])

  return { user, loading, error }
}

