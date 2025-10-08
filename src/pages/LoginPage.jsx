import React, { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import {
  LogIn,
  User,
  Lock,
  Eye,
  EyeOff,
  Hospital,
  Shield,
  Stethoscope,
  Sparkles,
  ArrowRight,
} from "lucide-react"

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "patient",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { login, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        navigate("/admin/dashboard")
      } else {
        navigate("/patient/dashboard")
      }
    }
  }, [user, navigate])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    if (error) setError("")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await login(formData)
    } catch (error) {
      setError(error.message || "Login gagal. Silakan coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const demoCredentials = {
    admin: { email: "admin", password: "admin123" },
    patient: { email: "ahmad.santoso@email.com", password: "patient123" },
  }

  const fillDemoCredentials = () => {
    const credentials = demoCredentials[formData.role]
    setFormData({
      ...formData,
      email: credentials.email,
      password: credentials.password,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 flex items-center justify-center py-8 px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-sm opacity-75"></div>
              <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-2xl">
                <Hospital className="h-8 w-8 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">MedCare+</h1>
              <p className="text-gray-600">Sistem Manajemen Healthcare</p>
            </div>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <LogIn className="h-6 w-6" />
                <div>
                  <h2 className="text-xl font-bold">Masuk ke Akun</h2>
                  <p className="text-blue-100 text-sm">
                    {formData.role === "admin"
                      ? "Panel Administrator"
                      : "Portal Pasien"}
                  </p>
                </div>
              </div>
              <div
                className={`p-2 rounded-full ${
                  formData.role === "admin" ? "bg-blue-500" : "bg-green-500"
                }`}
              >
                {formData.role === "admin" ? (
                  <Shield className="h-4 w-4" />
                ) : (
                  <Stethoscope className="h-4 w-4" />
                )}
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-5 w-5 text-red-400">⚠️</div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Role Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Masuk Sebagai
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      role: "patient",
                      email: "",
                      password: "",
                    })
                  }
                  className={`p-4 border-2 rounded-xl text-center transition-all duration-300 ${
                    formData.role === "patient"
                      ? "border-blue-500 bg-blue-50 text-blue-700 shadow-lg scale-105"
                      : "border-gray-300 text-gray-600 hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <Stethoscope className="h-6 w-6 mx-auto mb-2" />
                  <span className="text-sm font-medium">Pasien</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      role: "admin",
                      email: "",
                      password: "",
                    })
                  }
                  className={`p-4 border-2 rounded-xl text-center transition-all duration-300 ${
                    formData.role === "admin"
                      ? "border-blue-500 bg-blue-50 text-blue-700 shadow-lg scale-105"
                      : "border-gray-300 text-gray-600 hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <Shield className="h-6 w-6 mx-auto mb-2" />
                  <span className="text-sm font-medium">Admin</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username/Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {formData.role === "admin"
                    ? "Username/Email"
                    : "Alamat Email"}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    name="email"
                    required
                    className="pl-10 pr-4 w-full rounded-xl border border-gray-300 px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    placeholder={
                      formData.role === "admin"
                        ? "admin atau admin@rumahsakit.com"
                        : "email@contoh.com"
                    }
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    className="pl-10 pr-12 w-full rounded-xl border border-gray-300 px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    placeholder="Masukkan password Anda"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Demo Credentials Button */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-amber-800">
                      Ingin mencoba?
                    </p>
                    <p className="text-xs text-amber-600">
                      Gunakan credentials demo untuk testing
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="bg-amber-500 text-white px-3 py-2 rounded-lg text-sm hover:bg-amber-600 transition-colors duration-300 font-medium"
                  >
                    Isi Demo
                  </button>
                </div>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg hover:shadow-xl group"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Memproses...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <LogIn className="h-5 w-5" />
                    <span>Masuk ke Sistem</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                )}
              </button>
            </form>

            {/* Register Link for Patients */}
            {formData.role === "patient" && (
              <div className="text-center mt-6 pt-6 border-t border-gray-200">
                <p className="text-gray-600">
                  Belum punya akun?{" "}
                  <Link
                    to="/register"
                    className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
                  >
                    Daftar di sini
                  </Link>
                </p>
              </div>
            )}
          </div>

          {/* Demo Credentials Info */}
          <div className="bg-gray-50 border-t border-gray-200 p-4">
            <details className="text-sm text-gray-600">
              <summary className="cursor-pointer font-medium flex items-center space-x-2">
                <Sparkles className="h-4 w-4" />
                <span>Demo Credentials</span>
              </summary>
              <div className="mt-3 space-y-2 p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-blue-600">Admin:</span>
                  <span className="text-gray-700">admin / admin</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-green-600">Patient:</span>
                  <span className="text-gray-700">
                    pasien@email.com / pasien
                  </span>
                </div>
              </div>
            </details>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">
            © 2025 Made in Muhammad Hana Haikal.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
  