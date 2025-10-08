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

      const response = await authAPI.login(credentials)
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

      // Handle network errors
      if (
        error.code === "NETWORK_ERROR" ||
        error.message.includes("Network Error")
      ) {
        throw new Error(
          "Tidak dapat terhubung ke server. Pastikan backend berjalan di http://localhost:5001"
        )
      }

      throw new Error(
        error.response?.data?.message || error.message || "Login failed"
      )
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
