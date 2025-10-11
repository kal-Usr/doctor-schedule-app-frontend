import React, { useState, useEffect } from "react"
import {
  Search,
  Edit,
  Trash2,
  User,
  Phone,
  Mail,
  RefreshCw,
  MapPin,
  IdCard,
  Plus,
  Filter,
  Download,
  X,
  Calendar,
} from "lucide-react"
import { patientAPI } from "../../services/api"

const PatientManagement = () => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [lastUpdated, setLastUpdated] = useState(null)
  const [error, setError] = useState("")
  const [genderFilter, setGenderFilter] = useState("all")
  const [showAddModal, setShowAddModal] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState("")
  const [formSuccess, setFormSuccess] = useState("")

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    nik: "",
    email: "",
    phone: "",
    gender: "L",
    address: "",
    birthDate: "",
  })

  const loadPatients = async () => {
    try {
      setError("")
      console.log("🔄 Loading patients data...")

      const response = await patientAPI.getAll()
      console.log("✅ Patients API response:", response.data)

      const patientsData = response.data.data || response.data || []
      setPatients(patientsData)
      setLastUpdated(new Date())
    } catch (error) {
      console.error("❌ Error loading patients:", error)
      setError("Gagal memuat data pasien. Pastikan backend berjalan.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients()
  }, [])

  const filteredPatients = patients.filter((patient) => {
    if (!patient) return false

    const matchesSearch =
      patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.nik?.includes(searchTerm) ||
      patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone?.includes(searchTerm) ||
      patient.address?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesGender =
      genderFilter === "all" || patient.gender === genderFilter

    return matchesSearch && matchesGender
  })

  const handleDelete = async (patientId) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus pasien ini?")) {
      try {
        await patientAPI.delete(patientId)
        loadPatients()
      } catch (error) {
        alert(
          "Gagal menghapus pasien: " +
            (error.response?.data?.message || error.message)
        )
      }
    }
  }

  const handleEdit = (patient) => {
    alert(
      `Edit pasien: ${patient.name}\nFitur edit akan diimplementasikan kemudian.`
    )
  }

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Calculate age from birth date
  const calculateAge = (birthDate) => {
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--
    }

    return age
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormLoading(true)
    setFormError("")
    setFormSuccess("")

    try {
      // Validate required fields
      if (
        !formData.name ||
        !formData.nik ||
        !formData.email ||
        !formData.phone ||
        !formData.birthDate
      ) {
        setFormError("Semua field wajib diisi!")
        setFormLoading(false)
        return
      }

      // Validate NIK length (16 digits for Indonesian NIK)
      if (formData.nik.length !== 16) {
        setFormError("NIK harus 16 digit!")
        setFormLoading(false)
        return
      }

      // Calculate age
      const age = calculateAge(formData.birthDate)

      // Prepare patient data
      const patientData = {
        ...formData,
        age: age,
      }

      console.log("📤 Submitting patient data:", patientData)

      // Call API to create patient
      const response = await patientAPI.create(patientData)

      if (response.data.success) {
        setFormSuccess("Pasien berhasil ditambahkan!")

        // Reset form
        setFormData({
          name: "",
          nik: "",
          email: "",
          phone: "",
          gender: "L",
          address: "",
          birthDate: "",
        })

        // Close modal after 2 seconds
        setTimeout(() => {
          setShowAddModal(false)
          setFormSuccess("")
        }, 2000)

        // Reload patients list
        loadPatients()
      }
    } catch (error) {
      console.error("❌ Error adding patient:", error)
      setFormError(
        error.response?.data?.message ||
          "Gagal menambahkan pasien. Silakan coba lagi."
      )
    } finally {
      setFormLoading(false)
    }
  }

  // Reset form when modal opens/closes
  const handleAddButtonClick = () => {
    setFormData({
      name: "",
      nik: "",
      email: "",
      phone: "",
      gender: "L",
      address: "",
      birthDate: "",
    })
    setFormError("")
    setFormSuccess("")
    setShowAddModal(true)
  }

  const handleCloseModal = () => {
    setShowAddModal(false)
    setFormError("")
    setFormSuccess("")
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Memuat data pasien...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Manajemen Pasien
          </h1>
          <p className="text-gray-600 mt-2">Kelola data pasien terdaftar</p>
        </div>
        <div className="flex items-center space-x-3">
          {lastUpdated && (
            <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500 bg-white px-3 py-2 rounded-xl shadow-sm border border-gray-200">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>{patients.length} pasien terdaftar</span>
            </div>
          )}
          <button className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button
            onClick={handleAddButtonClick}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Pasien</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-xl mr-4">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">!</span>
              </div>
            </div>
            <div>
              <p className="text-red-700 font-medium">{error}</p>
              <p className="text-red-600 text-sm mt-1">
                Pastikan backend server berjalan di http://localhost:5001
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Cari pasien berdasarkan nama, NIK, email, telepon, atau alamat..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Gender Filter */}
          <div className="flex space-x-3">
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">Semua Gender</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
            <button
              onClick={loadPatients}
              className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200"
            >
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* Patients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPatients.map((patient) => (
            <div
              key={patient._id}
              className="bg-white border border-gray-200 rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {patient.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 truncate">
                      {patient.name}
                    </h3>
                    <p className="text-sm text-gray-600 flex items-center">
                      <Mail className="h-3 w-3 mr-1" />
                      {patient.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <IdCard className="h-4 w-4 text-blue-600" />
                    <span className="font-mono">{patient.nik}</span>
                  </div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                      patient.gender === "L"
                        ? "bg-blue-100 text-blue-800 border border-blue-200"
                        : "bg-pink-100 text-pink-800 border border-pink-200"
                    }`}
                  >
                    {patient.gender === "L" ? "Laki-laki" : "Perempuan"}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4 text-green-600" />
                  <span>{patient.phone}</span>
                </div>

                <div className="flex items-start space-x-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{patient.address}</span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <span className="text-sm text-gray-500">
                    {patient.age} tahun
                  </span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(patient)}
                      className="flex items-center space-x-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                    >
                      <Edit className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(patient._id)}
                      className="flex items-center space-x-1 bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors duration-200 text-sm font-medium"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPatients.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-gradient-to-r from-blue-100 to-purple-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <User className="h-10 w-10 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm || genderFilter !== "all"
                ? "Pasien tidak ditemukan"
                : "Belum ada data pasien"}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {searchTerm
                ? "Coba ubah kata kunci pencarian atau filter yang digunakan."
                : "Mulai dengan menambahkan pasien pertama Anda."}
            </p>
            {!searchTerm && (
              <button
                onClick={handleAddButtonClick}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
              >
                Tambah Pasien Pertama
              </button>
            )}
          </div>
        )}

        {/* Summary */}
        {filteredPatients.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-600">
                Menampilkan{" "}
                <span className="font-semibold text-gray-900">
                  {filteredPatients.length}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-gray-900">
                  {patients.length}
                </span>{" "}
                pasien
                {searchTerm && ` untuk pencarian "${searchTerm}"`}
                {genderFilter !== "all" &&
                  ` (${genderFilter === "L" ? "Laki-laki" : "Perempuan"})`}
              </p>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span>
                  🔄 Terakhir update: {lastUpdated?.toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Patient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                Tambah Pasien Baru
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200"
              >
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {formError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-700 text-sm">{formError}</p>
                </div>
              )}

              {formSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-green-700 text-sm">{formSuccess}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>

                {/* NIK */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    NIK (16 digit) *
                  </label>
                  <input
                    type="text"
                    name="nik"
                    value={formData.nik}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Masukkan NIK 16 digit"
                    maxLength={16}
                    required
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Masukkan email"
                    required
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Nomor Telepon *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Masukkan nomor telepon"
                    required
                  />
                </div>

                {/* Gender */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Jenis Kelamin *
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>

                {/* Birth Date */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Tanggal Lahir *
                  </label>
                  <input
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Alamat Lengkap *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                  placeholder="Masukkan alamat lengkap"
                  required
                />
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {formLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>Tambah Pasien</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PatientManagement
