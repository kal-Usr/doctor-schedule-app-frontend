// frontend/src/components/admin/PatientManagement.jsx
import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { patientAPI } from "../../services/api"
import PatientList from "./PatientList"
import { Plus } from "lucide-react"

const PatientManagement = () => {
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [genderFilter, setGenderFilter] = useState("all")
  const [deleteLoading, setDeleteLoading] = useState(null)

  // Load patients data
  const loadPatients = async () => {
    try {
      setError("")
      setLoading(true)
      console.log("🔄 Loading patients data...")

      const response = await patientAPI.getAll()
      console.log("✅ Patients API response:", response)

      const patientsData = response.data.data || response.data || []
      setPatients(patientsData)
    } catch (error) {
      console.error("❌ Error loading patients:", error)
      setError("Gagal memuat data pasien. Pastikan backend berjalan.")
    } finally {
      setLoading(false)
    }
  }

  // Load data on component mount
  useEffect(() => {
    loadPatients()
  }, [])

  // Handle delete patient
  const handleDelete = async (patientId, patientName) => {
    if (
      !window.confirm(
        `Apakah Anda yakin ingin menghapus pasien "${patientName}"?`
      )
    ) {
      return
    }

    try {
      setDeleteLoading(patientId)
      await patientAPI.delete(patientId)
      await loadPatients() // Reload data after delete
    } catch (error) {
      console.error("❌ Error deleting patient:", error)
      const errorMessage =
        error.response?.data?.message || "Gagal menghapus pasien"
      setError(errorMessage)
    } finally {
      setDeleteLoading(null)
    }
  }

  // Handle edit patient
  const handleEdit = (patient) => {
    navigate(`/admin/patients/edit/${patient._id}`)
  }

  // Handle add new patient
  const handleAddPatient = () => {
    navigate("/admin/patients/new")
  }

  // Handle refresh
  const handleRefresh = () => {
    loadPatients()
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
          <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500 bg-white px-3 py-2 rounded-xl shadow-sm border border-gray-200">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>{patients.length} pasien terdaftar</span>
          </div>

          <button
            onClick={handleAddPatient}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Pasien</span>
          </button>
        </div>
      </div>

      {/* Patient List Component */}
      <PatientList
        patients={patients}
        loading={loading}
        error={error}
        searchTerm={searchTerm}
        genderFilter={genderFilter}
        deleteLoading={deleteLoading}
        onSearchChange={setSearchTerm}
        onGenderFilterChange={setGenderFilter}
        onRefresh={handleRefresh}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onClearError={() => setError("")}
      />
    </div>
  )
}

export default PatientManagement
