import React, { useState, useEffect } from "react"
import { doctorAPI } from "../../services/api"
import DoctorList from "./DoctorList"
import DoctorForm from "./DoctorForm"
import { Users, Search, Filter, Plus, Download } from "lucide-react"

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [message, setMessage] = useState({ type: "", text: "" })
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Load doctors
  const loadDoctors = async () => {
    setLoading(true)
    try {
      const response = await doctorAPI.getAll()
      setDoctors(response.data.data || response.data)
    } catch (error) {
      showMessage(
        "error",
        "Error loading doctors: " +
          (error.response?.data?.message || error.message)
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDoctors()
  }, [])

  const showMessage = (type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage({ type: "", text: "" }), 5000)
  }

  // Filter doctors based on search and status
  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specializationLabel
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && doctor.isActive) ||
      (statusFilter === "inactive" && !doctor.isActive)

    return matchesSearch && matchesStatus
  })

  // Create doctor
  const handleCreateDoctor = async (doctorData) => {
    try {
      await doctorAPI.create(doctorData)
      showMessage("success", "Dokter berhasil ditambahkan")
      setShowForm(false)
      loadDoctors()
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message || "Error creating doctor"
      )
    }
  }

  // Update doctor
  const handleUpdateDoctor = async (doctorData) => {
    try {
      await doctorAPI.update(editingDoctor._id, doctorData)
      showMessage("success", "Data dokter berhasil diperbarui")
      setShowForm(false)
      setEditingDoctor(null)
      loadDoctors()
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message || "Error updating doctor"
      )
    }
  }

  // Delete doctor
  const handleDeleteDoctor = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus dokter ini?")) {
      try {
        await doctorAPI.delete(id)
        showMessage("success", "Dokter berhasil dihapus")
        loadDoctors()
      } catch (error) {
        showMessage(
          "error",
          error.response?.data?.message || "Error deleting doctor"
        )
      }
    }
  }

  // Toggle status
  const handleToggleStatus = async (id) => {
    try {
      const doctor = doctors.find((d) => d._id === id)
      const updatedData = { ...doctor, isActive: !doctor.isActive }
      await doctorAPI.update(id, updatedData)
      showMessage("success", "Status dokter berhasil diubah")
      loadDoctors()
    } catch (error) {
      showMessage("error", "Error updating doctor status")
    }
  }

  // Edit doctor
  const handleEditDoctor = (doctor) => {
    setEditingDoctor(doctor)
    setShowForm(true)
  }

  // Add new doctor
  const handleAddDoctor = () => {
    setEditingDoctor(null)
    setShowForm(true)
  }

  // Cancel form
  const handleCancelForm = () => {
    setShowForm(false)
    setEditingDoctor(null)
  }

  return (
    <div className="space-y-6">
      {/* Message Alert */}
      {message.text && (
        <div
          className={`p-4 rounded-2xl border-l-4 ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border-green-400"
              : "bg-red-50 text-red-800 border-red-400"
          } shadow-sm`}
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {message.type === "success" ? (
                <div className="w-5 h-5 bg-green-400 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              ) : (
                <div className="w-5 h-5 bg-red-400 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              )}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Manajemen Dokter
          </h1>
          <p className="text-gray-600 mt-2">
            Kelola data dokter, spesialisasi, dan jadwal praktek
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button
            onClick={handleAddDoctor}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
          >
            <Plus className="h-5 w-5" />
            <span>Tambah Dokter</span>
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      {!showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Cari dokter berdasarkan nama, email, atau spesialisasi..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex space-x-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Form */}
      {showForm && (
        <DoctorForm
          doctor={editingDoctor}
          onSubmit={editingDoctor ? handleUpdateDoctor : handleCreateDoctor}
          onCancel={handleCancelForm}
        />
      )}

      {/* Doctor List */}
      {!showForm && (
        <DoctorList
          doctors={filteredDoctors}
          loading={loading}
          onEdit={handleEditDoctor}
          onDelete={handleDeleteDoctor}
          onToggleStatus={handleToggleStatus}
        />
      )}
    </div>
  )
}

export default DoctorManagement
