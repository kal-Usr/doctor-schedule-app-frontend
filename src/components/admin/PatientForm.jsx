// frontend/src/components/admin/PatientForm.jsx
import React, { useState, useEffect } from "react"
import {
  ArrowLeft,
  Save,
  User,
  IdCard,
  MapPin,
  Phone,
  Mail,
  Lock,
  Calendar,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react"
import { patientAPI } from "../../services/api"
import { useNavigate, useParams } from "react-router-dom"

const PatientForm = ({ mode = "create" }) => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [patientData, setPatientData] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  const [formData, setFormData] = useState({
    name: "",
    nik: "",
    address: "",
    gender: "L",
    age: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  // Load patient data for edit mode
  useEffect(() => {
    if (mode === "edit" && id) {
      loadPatientData()
    }
  }, [mode, id])

  const loadPatientData = async () => {
    try {
      setLoading(true)
      const response = await patientAPI.getById(id)
      const patient = response.data.data || response.data
      setPatientData(patient)

      setFormData({
        name: patient.name || "",
        nik: patient.nik || "",
        address: patient.address || "",
        gender: patient.gender || "L",
        age: patient.age || "",
        phone: patient.phone || "",
        email: patient.email || "",
        password: "********", // Placeholder for edit mode
        confirmPassword: "********", // Placeholder for edit mode
      })
    } catch (error) {
      console.error("Error loading patient data:", error)
      setError("Gagal memuat data pasien")
    } finally {
      setLoading(false)
    }
  }

  const validateField = (name, value) => {
    const errors = { ...formErrors }

    switch (name) {
      case "name":
        if (!value.trim()) errors.name = "Nama harus diisi"
        else if (value.trim().length < 2)
          errors.name = "Nama minimal 2 karakter"
        else delete errors.name
        break

      case "nik":
        if (!value) errors.nik = "NIK harus diisi"
        else if (value.length !== 16) errors.nik = "NIK harus 16 digit"
        else if (!/^\d+$/.test(value)) errors.nik = "NIK harus berupa angka"
        else delete errors.nik
        break

      case "email":
        if (!value) errors.email = "Email harus diisi"
        else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value))
          errors.email = "Format email tidak valid"
        else delete errors.email
        break

      case "phone":
        if (!value) errors.phone = "Nomor telepon harus diisi"
        else if (value.length < 10)
          errors.phone = "Nomor telepon minimal 10 digit"
        else delete errors.phone
        break

      case "age":
        if (!value) errors.age = "Usia harus diisi"
        else if (value < 1 || value > 120)
          errors.age = "Usia harus antara 1-120 tahun"
        else delete errors.age
        break

      case "password":
        if (mode === "create" && !value)
          errors.password = "Password harus diisi"
        else if (value && value !== "********" && value.length < 6)
          errors.password = "Password minimal 6 karakter"
        else delete errors.password
        break

      case "confirmPassword":
        if (mode === "create" && !value)
          errors.confirmPassword = "Konfirmasi password harus diisi"
        else if (value && formData.password !== value && value !== "********")
          errors.confirmPassword = "Password tidak cocok"
        else delete errors.confirmPassword
        break

      default:
        break
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Validate field in real-time
    validateField(name, value)
  }

  const validateForm = () => {
    const fieldsToValidate = ["name", "nik", "email", "phone", "age", "address"]
    if (mode === "create") fieldsToValidate.push("password", "confirmPassword")

    let isValid = true
    fieldsToValidate.forEach((field) => {
      if (!validateField(field, formData[field])) {
        isValid = false
      }
    })

    return isValid
  }

  // Di handleSubmit function, perbaiki data yang dikirim:
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      setError("Harap perbaiki error pada form sebelum submit")
      return
    }

    setLoading(true)
    setError("")

    try {
      // ✅ PERBAIKAN: Hanya kirim data yang diperlukan, tanpa confirmPassword
      const submitData = {
        name: formData.name,
        nik: formData.nik,
        address: formData.address,
        gender: formData.gender,
        age: formData.age,
        phone: formData.phone,
        email: formData.email,
        password: formData.password, // ✅ Hanya kirim password, tanpa confirmPassword
      }

      // ✅ Untuk edit mode, jika password tidak diubah, hapus field password
      if (mode === "edit" && formData.password === "********") {
        delete submitData.password
      }

      console.log("🚀 Sending data to backend:", submitData)

      let response
      if (mode === "create") {
        response = await patientAPI.create(submitData)
        console.log("✅ Create success:", response.data)
      } else {
        response = await patientAPI.update(id, submitData)
        console.log("✅ Update success:", response.data)
      }

      // Show success message
      alert(
        mode === "create"
          ? "Pasien berhasil ditambahkan!"
          : "Data pasien berhasil diupdate!"
      )

      // Redirect back to patient management
      navigate("/admin/patients")
    } catch (error) {
      console.error("❌ Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      })

      setError(
        error.response?.data?.message ||
          `Gagal ${mode === "create" ? "menambah" : "mengupdate"} pasien`
      )
    } finally {
      setLoading(false)
    }
  }

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword)
  }

  // Handle password field change for edit mode
  const handlePasswordChange = (e) => {
    const { value } = e.target
    setFormData((prev) => ({
      ...prev,
      password: value,
      // Reset confirm password if user starts typing new password
      confirmPassword:
        value === "********"
          ? "********"
          : prev.confirmPassword === "********"
          ? ""
          : prev.confirmPassword,
    }))
    validateField("password", value)
    validateField("confirmPassword", formData.confirmPassword)
  }

  if (loading && mode === "edit") {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Memuat data pasien...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <button
          onClick={() => navigate("/admin/patients")}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 p-2 rounded-lg hover:bg-gray-100"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Kembali</span>
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {mode === "create" ? "Tambah Pasien Baru" : "Edit Data Pasien"}
          </h1>
          <p className="text-gray-600 mt-2">
            {mode === "create"
              ? "Isi form berikut untuk menambah pasien baru"
              : "Perbarui data pasien yang sudah terdaftar"}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-center">
              <div className="bg-red-100 p-2 rounded-lg mr-3">
                <AlertCircle className="h-5 w-5 text-red-500" />
              </div>
              <p className="text-red-700 text-sm flex-1">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="h-5 w-5 mr-2 text-blue-600" />
              Informasi Pribadi
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                      formErrors.name ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>
                {formErrors.name && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {formErrors.name}
                  </p>
                )}
              </div>

              {/* NIK */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  NIK (16 digit) *
                </label>
                <div className="relative">
                  <IdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    name="nik"
                    value={formData.nik}
                    onChange={handleChange}
                    maxLength={16}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 font-mono ${
                      formErrors.nik ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="16 digit NIK"
                    required
                  />
                </div>
                <div className="flex justify-between">
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.nik.length}/16 digit
                  </p>
                  {formErrors.nik && (
                    <p className="text-red-500 text-xs mt-1 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {formErrors.nik}
                    </p>
                  )}
                </div>
              </div>

              {/* Gender and Age */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jenis Kelamin *
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Usia (tahun) *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    min="1"
                    max="120"
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                      formErrors.age ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="Usia pasien"
                    required
                  />
                </div>
                {formErrors.age && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {formErrors.age}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Contact Information Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Phone className="h-5 w-5 mr-2 text-green-600" />
              Informasi Kontak
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Telepon *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                      formErrors.phone ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="Contoh: 081234567890"
                    required
                  />
                </div>
                {formErrors.phone && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {formErrors.phone}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                      formErrors.email ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="email@contoh.com"
                    required
                  />
                </div>
                {formErrors.email && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {formErrors.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Alamat Lengkap *
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                placeholder="Masukkan alamat lengkap pasien"
                required
              />
            </div>
          </div>

          {/* Password Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Lock className="h-5 w-5 mr-2 text-purple-600" />
              {mode === "create" ? "Password" : "Ubah Password (Opsional)"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password {mode === "create" && "*"}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handlePasswordChange}
                    className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                      formErrors.password ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder={
                      mode === "create"
                        ? "Minimal 6 karakter"
                        : "Kosongkan jika tidak diubah"
                    }
                    required={mode === "create"}
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {mode === "create"
                    ? "Password minimal 6 karakter"
                    : "Isi untuk mengubah password"}
                </p>
                {formErrors.password && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {formErrors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Konfirmasi Password {mode === "create" && "*"}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                      formErrors.confirmPassword
                        ? "border-red-300"
                        : "border-gray-300"
                    }`}
                    placeholder="Konfirmasi password"
                    required={mode === "create"}
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={toggleConfirmPasswordVisibility}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Harus sama dengan password
                </p>
                {formErrors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {formErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Password Match Indicator */}
            {formData.password &&
              formData.confirmPassword &&
              formData.password !== "********" && (
                <div
                  className={`mt-2 p-2 rounded-lg text-sm ${
                    formData.password === formData.confirmPassword
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {formData.password === formData.confirmPassword
                    ? "✓ Password cocok"
                    : "✗ Password tidak cocok"}
                </div>
              )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/admin/patients")}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || Object.keys(formErrors).length > 0}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>
                    {mode === "create" ? "Tambah Pasien" : "Update Pasien"}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PatientForm
