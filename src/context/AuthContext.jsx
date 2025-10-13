// frontend/src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from "react"
import { authAPI } from "../services/api"

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem("token")
    if (token) {
      try {
        const response = await authAPI.getProfile()
        setUser(response.data.user)
      } catch (error) {
        console.error("Auth check failed:", error)
        localStorage.removeItem("token")
        localStorage.removeItem("userRole")
      }
    }
    setLoading(false)
  }

  const login = async (credentials) => {
    try {
      console.log("🔐 Attempting login with:", credentials)

      // ✅ PASTIKAN ROLE DIKIRIM KE BACKEND
      const loginCredentials = {
        email: credentials.email,
        password: credentials.password,
        role: credentials.role || "patient", // Default ke patient jika tidak ada
      }

      console.log("📤 Sending login request:", loginCredentials)

      const response = await authAPI.login(loginCredentials)
      console.log("✅ Login response:", response.data)

      if (response.data.success) {
        localStorage.setItem("token", response.data.token)
        localStorage.setItem("userRole", response.data.user.role)
        setUser(response.data.user)
        return response.data
      }
      throw new Error(response.data.message || "Login failed")
    } catch (error) {
      console.error("❌ Login error:", error)

      // Handle specific error cases
      if (error.response) {
        // Server responded with error status
        const errorMessage = error.response.data?.message || "Login failed"
        console.error("❌ Server error response:", error.response.data)
        throw new Error(errorMessage)
      } else if (error.request) {
        // Request was made but no response received
        console.error("❌ No response from server:", error.request)
        throw new Error(
          "Tidak dapat terhubung ke server. Pastikan backend berjalan di http://localhost:5001"
        )
      } else {
        // Something else happened
        console.error("❌ Unexpected error:", error.message)
        throw new Error(error.message || "Login failed")
      }
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userRole")
    setUser(null)
  }

  const value = {
    user,
    login,
    logout,
    loading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
