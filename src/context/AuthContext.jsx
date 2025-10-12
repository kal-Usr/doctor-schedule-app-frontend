// frontend/src/context/AuthContext.jsx - Updated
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
  const [connectionError, setConnectionError] = useState(null)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkConnection = async () => {
    try {
      const result = await authAPI.testConnection()
      if (!result.success) {
        setConnectionError(result.error)
      } else {
        setConnectionError(null)
      }
      return result.success
    } catch (error) {
      setConnectionError(error.message)
      return false
    }
  }

  const checkAuth = async () => {
    const token = localStorage.getItem("token")

    // First check connection
    const isConnected = await checkConnection()
    if (!isConnected) {
      setLoading(false)
      return
    }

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

      // Check connection first
      const isConnected = await checkConnection()
      if (!isConnected) {
        throw new Error(
          "Cannot connect to server. Please check your internet connection."
        )
      }

      const response = await authAPI.login(credentials)
      console.log("✅ Login response:", response.data)

      if (response.data.success) {
        localStorage.setItem("token", response.data.token)
        localStorage.setItem("userRole", response.data.user.role)
        setUser(response.data.user)
        setConnectionError(null)
        return response.data
      }
      throw new Error(response.data.message || "Login failed")
    } catch (error) {
      console.error("❌ Login error:", error)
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
    connectionError,
    testConnection: checkConnection,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
