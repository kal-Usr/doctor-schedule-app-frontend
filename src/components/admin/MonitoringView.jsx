import React, { useState, useEffect } from "react"
import {
  Eye,
  Calendar,
  User,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Activity,
  TrendingUp,
  Users,
} from "lucide-react"
import { adminAPI } from "../../services/api"

const MonitoringView = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    loadMonitoringData()
    const interval = setInterval(loadMonitoringData, 30000) // Auto-refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const loadMonitoringData = async () => {
    try {
      const response = await adminAPI.getLiveMonitoring()
      setAppointments(response.data.data.appointments || [])
      setLastUpdated(new Date())
    } catch (error) {
      console.error("Error loading monitoring data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-blue-100 text-blue-800 border-blue-200"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return CheckCircle
      case "cancelled":
        return XCircle
      default:
        return Clock
    }
  }

  const stats = [
    {
      label: "Total Hari Ini",
      value: appointments.length,
      icon: Users,
      color: "blue",
      gradient: "from-blue-500 to-blue-600",
    },
    {
      label: "Terjadwal",
      value: appointments.filter((a) => a.status === "scheduled").length,
      icon: Clock,
      color: "yellow",
      gradient: "from-yellow-500 to-yellow-600",
    },
    {
      label: "Selesai",
      value: appointments.filter((a) => a.status === "completed").length,
      icon: CheckCircle,
      color: "green",
      gradient: "from-green-500 to-green-600",
    },
    {
      label: "Dibatalkan",
      value: appointments.filter((a) => a.status === "cancelled").length,
      icon: XCircle,
      color: "red",
      gradient: "from-red-500 to-red-600",
    },
  ]

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Memuat data monitoring...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Live Monitoring
          </h1>
          <p className="text-gray-600 mt-2">
            Pantau appointment hari ini secara real-time
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {lastUpdated && (
            <div className="flex items-center space-x-2 text-sm text-gray-500 bg-white px-3 py-2 rounded-xl shadow-sm border border-gray-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Update: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          )}
          <button
            onClick={loadMonitoringData}
            className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200 hover:shadow-md"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-2">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`bg-gradient-to-r ${stat.gradient} p-3 rounded-xl shadow-lg`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`bg-gradient-to-r ${stat.gradient} h-2 rounded-full transition-all duration-500`}
                  style={{
                    width: `${
                      appointments.length > 0
                        ? (stat.value / appointments.length) * 100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Appointments List */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Activity className="h-5 w-5 mr-2 text-blue-600" />
                Appointment Hari Ini
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {appointments.length} appointment ditemukan
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">
                Auto-refresh setiap 30 detik
              </span>
            </div>
          </div>
        </div>

        <div className="p-6">
          {appointments.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-gradient-to-r from-blue-100 to-purple-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tidak ada appointment hari ini
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Semua appointment untuk hari ini telah selesai atau belum ada
                appointment yang dijadwalkan.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appointment) => {
                const StatusIcon = getStatusIcon(appointment.status)
                return (
                  <div
                    key={appointment._id}
                    className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all duration-200 bg-white hover:border-blue-200"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                          <h4 className="font-bold text-gray-900 text-lg">
                            {appointment.patient?.name}
                          </h4>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                              appointment.status
                            )}`}
                          >
                            <StatusIcon className="h-4 w-4 mr-1" />
                            {appointment.status === "scheduled"
                              ? "Terjadwal"
                              : appointment.status === "completed"
                              ? "Selesai"
                              : "Dibatalkan"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <User className="h-4 w-4 text-blue-600" />
                            <div>
                              <p className="font-medium text-gray-900">
                                Dokter
                              </p>
                              <p className="text-gray-600">
                                {appointment.doctor?.name}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <Clock className="h-4 w-4 text-green-600" />
                            <div>
                              <p className="font-medium text-gray-900">Waktu</p>
                              <p className="text-gray-600">
                                {appointment.schedule?.startTime} -{" "}
                                {appointment.schedule?.endTime}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <Calendar className="h-4 w-4 text-purple-600" />
                            <div>
                              <p className="font-medium text-gray-900">
                                No. Antrian
                              </p>
                              <p className="text-gray-600">
                                {appointment.appointmentNumber}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <TrendingUp className="h-4 w-4 text-orange-600" />
                            <div>
                              <p className="font-medium text-gray-900">Poli</p>
                              <p className="text-gray-600">
                                {appointment.doctor?.poli || "Umum"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MonitoringView
