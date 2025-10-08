import React, { useState, useEffect } from "react"
import { scheduleAPI, doctorAPI } from "../../services/api"
import ScheduleList from "./ScheduleList"
import ScheduleForm from "./ScheduleForm"
import { Calendar, Plus, RefreshCw, Filter, Download } from "lucide-react"

const ScheduleManagement = () => {
  const [schedules, setSchedules] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)
  const [message, setMessage] = useState({ type: "", text: "" })
  const [filter, setFilter] = useState("all") // all, active, inactive, passed

  // Load schedules and doctors
  const loadData = async () => {
    setLoading(true)
    try {
      const [schedulesResponse, doctorsResponse] = await Promise.all([
        scheduleAPI.getAll(),
        doctorAPI.getAll(),
      ])
      setSchedules(schedulesResponse.data.data || schedulesResponse.data)
      setDoctors(doctorsResponse.data.data || doctorsResponse.data)
    } catch (error) {
      showMessage(
        "error",
        "Error loading data: " +
          (error.response?.data?.message || error.message)
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const showMessage = (type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage({ type: "", text: "" }), 5000)
  }

  // Filter schedules
  const filteredSchedules = schedules.filter((schedule) => {
    const isPassed =
      new Date(`${schedule.date}T${schedule.endTime}`) < new Date()

    switch (filter) {
      case "active":
        return schedule.isActive !== false && !isPassed
      case "inactive":
        return schedule.isActive === false
      case "passed":
        return isPassed
      default:
        return true
    }
  })

  // Create schedule
  const handleCreateSchedule = async (scheduleData) => {
    try {
      await scheduleAPI.create(scheduleData)
      showMessage("success", "Jadwal berhasil dibuat")
      setShowForm(false)
      loadData()
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message || "Error creating schedule"
      )
    }
  }

  // Update schedule
  const handleUpdateSchedule = async (scheduleData) => {
    try {
      await scheduleAPI.update(editingSchedule._id, scheduleData)
      showMessage("success", "Jadwal berhasil diupdate")
      setShowForm(false)
      setEditingSchedule(null)
      loadData()
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message || "Error updating schedule"
      )
    }
  }

  // Delete schedule
  const handleDeleteSchedule = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus jadwal ini?")) {
      try {
        await scheduleAPI.delete(id)
        showMessage("success", "Jadwal berhasil dihapus")
        loadData()
      } catch (error) {
        showMessage(
          "error",
          error.response?.data?.message || "Error deleting schedule"
        )
      }
    }
  }

  // Toggle status
  const handleToggleStatus = async (id) => {
    try {
      await scheduleAPI.toggleStatus(id)
      showMessage("success", "Status jadwal berhasil diupdate")
      loadData()
    } catch (error) {
      showMessage(
        "error",
        error.response?.data?.message || "Error updating schedule status"
      )
    }
  }

  // Edit schedule
  const handleEditSchedule = (schedule) => {
    setEditingSchedule(schedule)
    setShowForm(true)
  }

  // Add new schedule
  const handleAddSchedule = () => {
    setEditingSchedule(null)
    setShowForm(true)
  }

  // Cancel form
  const handleCancelForm = () => {
    setShowForm(false)
    setEditingSchedule(null)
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
            Manajemen Jadwal
          </h1>
          <p className="text-gray-600 mt-2">
            Kelola jadwal praktik dokter dan waktu ketersediaan
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button
            onClick={handleAddSchedule}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
          >
            <Plus className="h-5 w-5" />
            <span>Tambah Jadwal</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      {!showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-600" />
              <span className="font-medium text-gray-900">Filter:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { value: "all", label: "Semua Jadwal", color: "gray" },
                { value: "active", label: "Aktif", color: "green" },
                { value: "inactive", label: "Nonaktif", color: "red" },
                { value: "passed", label: "Sudah Lewat", color: "orange" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    filter === option.value
                      ? `bg-${option.color}-100 text-${option.color}-800 border border-${option.color}-200 shadow-inner`
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="flex-1"></div>
            <button
              onClick={loadData}
              className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      )}

      {/* Schedule Form */}
      {showForm && (
        <ScheduleForm
          schedule={editingSchedule}
          doctors={doctors}
          onSubmit={
            editingSchedule ? handleUpdateSchedule : handleCreateSchedule
          }
          onCancel={handleCancelForm}
        />
      )}

      {/* Schedule List */}
      {!showForm && (
        <ScheduleList
          schedules={filteredSchedules}
          loading={loading}
          onEdit={handleEditSchedule}
          onDelete={handleDeleteSchedule}
          onToggleStatus={handleToggleStatus}
        />
      )}
    </div>
  )
}

export default ScheduleManagement
