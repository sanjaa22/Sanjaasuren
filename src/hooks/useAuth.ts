'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser)
        const idToken = await firebaseUser.getIdToken()
        setToken(idToken)
        localStorage.setItem('auth_token', idToken)
      } else {
        setUser(null)
        setToken(null)
        localStorage.removeItem('auth_token')
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password)
      const idToken = await credential.user.getIdToken()
      setToken(idToken)
      return { success: true, user: credential.user }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign in failed'
      return { success: false, error: message }
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth)
      localStorage.removeItem('auth_token')
      return { success: true }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign out failed'
      return { success: false, error: message }
    }
  }, [])

  const getAuthHeaders = useCallback(async () => {
    if (user) {
      const freshToken = await user.getIdToken()
      return { Authorization: `Bearer ${freshToken}` }
    }
    const storedToken = localStorage.getItem('auth_token')
    if (storedToken) {
      return { Authorization: `Bearer ${storedToken}` }
    }
    return {}
  }, [user])

  return { user, loading, token, signIn, signOut, getAuthHeaders }
}
