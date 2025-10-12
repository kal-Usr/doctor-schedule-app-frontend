// frontend/src/components/admin/PatientList.jsx
import React, { useState } from "react"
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
  Eye,
  Calendar,
} from "lucide-react"

const PatientList = ({
  patients,
  loading,
  error,
  searchTerm,
  genderFilter,
  deleteLoading,
  onSearchChange,
  onGenderFilterChange,
  onRefresh,
  onEdit,
  onDelete,
  onClearError,
}) => {
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  // Utility functions
  const getGenderText = (gender) => {
    return gender === "L" ? "Laki-laki" : "Perempuan"
  }

  const getGenderColor = (gender) => {
    return gender === "L"
      ? "bg-blue-100 text-blue-800 border border-blue-200"
      : "bg-pink-100 text-pink-800 border border-pink-200"
  }

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  // Filter patients based on search and gender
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

  // Handle view detail
  const handleViewDetail = (patient) => {
    setSelectedPatient(patient)
    setShowDetailModal(true)
  }

  // Loading State
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Memuat data pasien...</p>
        <p className="text-gray-500 text-sm mt-2">Mohon tunggu sebentar</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-xl mr-4">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">!</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-red-700 font-medium">{error}</p>
              <p className="text-red-600 text-sm mt-1">
                Pastikan backend server berjalan dengan benar
              </p>
            </div>
            <button
              onClick={onClearError}
              className="text-red-500 hover:text-red-700 ml-4"
            >
              ✕
            </button>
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
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => onSearchChange("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="flex space-x-3">
            <select
              value={genderFilter}
              onChange={(e) => onGenderFilterChange(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="all">Semua Gender</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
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
                      {getInitials(patient.name)}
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
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getGenderColor(
                      patient.gender
                    )}`}
                  >
                    {getGenderText(patient.gender)}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4 text-green-600" />
                  <span>{patient.phone}</span>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4 text-orange-600" />
                  <span>{patient.age} tahun</span>
                </div>

                <div className="flex items-start space-x-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{patient.address}</span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    Terdaftar: {formatDate(patient.createdAt)}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleViewDetail(patient)}
                      className="flex items-center space-x-1 bg-gray-100 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm font-medium"
                      title="Lihat Detail"
                    >
                      <Eye className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => onEdit(patient)}
                      className="flex items-center space-x-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                      title="Edit Pasien"
                    >
                      <Edit className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => onDelete(patient._id, patient.name)}
                      disabled={deleteLoading === patient._id}
                      className="flex items-center space-x-1 bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors duration-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Hapus Pasien"
                    >
                      {deleteLoading === patient._id ? (
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-red-700"></div>
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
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
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {searchTerm && (
                <button
                  onClick={() => {
                    onSearchChange("")
                    onGenderFilterChange("all")
                  }}
                  className="bg-white text-gray-700 px-6 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200 font-medium"
                >
                  Reset Pencarian
                </button>
              )}
            </div>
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
                {genderFilter !== "all" && ` (${getGenderText(genderFilter)})`}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Patient Detail Modal */}
      {showDetailModal && selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">
                  Detail Pasien
                </h3>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-200 text-2xl"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Profile Header */}
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {getInitials(selectedPatient.name)}
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">
                    {selectedPatient.name}
                  </h4>
                  <p className="text-gray-600 flex items-center">
                    <Mail className="h-4 w-4 mr-1" />
                    {selectedPatient.email}
                  </p>
                </div>
              </div>

              {/* Personal Information */}
              <div className="space-y-4">
                <h5 className="font-semibold text-gray-900">
                  Informasi Pribadi
                </h5>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="font-medium text-gray-700">NIK</label>
                    <p className="text-gray-900 font-mono mt-1">
                      {selectedPatient.nik}
                    </p>
                  </div>
                  <div>
                    <label className="font-medium text-gray-700">
                      Jenis Kelamin
                    </label>
                    <p className="text-gray-900 mt-1">
                      {getGenderText(selectedPatient.gender)}
                    </p>
                  </div>
                  <div>
                    <label className="font-medium text-gray-700">Usia</label>
                    <p className="text-gray-900 mt-1">
                      {selectedPatient.age} tahun
                    </p>
                  </div>
                  <div>
                    <label className="font-medium text-gray-700">Telepon</label>
                    <p className="text-gray-900 mt-1">
                      {selectedPatient.phone}
                    </p>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="font-medium text-gray-700">Alamat</label>
                <p className="text-gray-900 mt-1 text-sm">
                  {selectedPatient.address}
                </p>
              </div>

              {/* Timestamps */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="font-medium text-gray-700">Terdaftar</label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(selectedPatient.createdAt)}
                  </p>
                </div>
                <div>
                  <label className="font-medium text-gray-700">Diupdate</label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(selectedPatient.updatedAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors duration-200 font-medium"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setShowDetailModal(false)
                  onEdit(selectedPatient)
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 font-medium"
              >
                Edit Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PatientList
