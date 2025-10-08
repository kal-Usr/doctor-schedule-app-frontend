import React, { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  Calendar,
  Clock,
  User,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  Heart,
  DollarSign,
  Zap,
  Activity,
  History,
} from "lucide-react"
import { appointmentAPI } from "../../services/api"

// Fallback components untuk icons yang bermasalah
const FallbackIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
)

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([])
  const [stats, setStats] = useState({
    active: 0,
    pending: 0,
    total: 0,
    completed: 0,
  })
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [error, setError] = useState(null)

  // Safe icon component
  const SafeIcon = ({ icon: Icon, ...props }) => {
    try {
      return React.isValidElement(Icon) ? Icon : <Icon {...props} />
    } catch (err) {
      console.warn("Icon error, using fallback:", err)
      return <FallbackIcon {...props} />
    }
  }

  const loadAppointments = async () => {
    try {
      setError(null)
      const response = await appointmentAPI.getMyAppointments()
      const data = response.data.data || response.data || []
      setAppointments(data)

      // Calculate stats
      const active = data.filter((apt) => apt.status === "scheduled").length
      const pending = data.filter(
        (apt) => apt.paymentStatus === "pending"
      ).length
      const completed = data.filter((apt) => apt.status === "completed").length

      setStats({
        active,
        pending,
        completed,
        total: data.length,
      })
      setLastUpdated(new Date())
    } catch (error) {
      console.error("Error loading appointments:", error)
      setError("Gagal memuat data appointment")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAppointments()

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadAppointments, 30000)
    return () => clearInterval(interval)
  }, [])

  const formatDate = (dateString) => {
    if (!dateString) return "Tanggal tidak tersedia"
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch (error) {
      return "Format tanggal tidak valid"
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getPaymentStatusColor = (paymentStatus) => {
    switch (paymentStatus) {
      case "paid":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const statCards = [
    {
      title: "Appointment Aktif",
      value: stats.active,
      icon: Calendar,
      color: "blue",
      gradient: "from-blue-500 to-blue-600",
      bgColor: "bg-gradient-to-br from-blue-50 to-blue-100",
    },
    {
      title: "Menunggu Pembayaran",
      value: stats.pending,
      icon: DollarSign,
      color: "yellow",
      gradient: "from-yellow-500 to-yellow-600",
      bgColor: "bg-gradient-to-br from-yellow-50 to-yellow-100",
    },
    {
      title: "Kunjungan Selesai",
      value: stats.completed,
      icon: Heart,
      color: "green",
      gradient: "from-green-500 to-green-600",
      bgColor: "bg-gradient-to-br from-green-50 to-green-100",
    },
    {
      title: "Total Kunjungan",
      value: stats.total,
      icon: TrendingUp,
      color: "purple",
      gradient: "from-purple-500 to-purple-600",
      bgColor: "bg-gradient-to-br from-purple-50 to-purple-100",
    },
  ]

  const quickActions = [
    {
      title: "Booking Dokter",
      description: "Buat janji temu dengan dokter pilihan",
      icon: Calendar,
      color: "blue",
      path: "/patient/booking",
    },
    {
      title: "Lihat Riwayat",
      description: "Cek status dan riwayat appointment",
      icon: History,
      color: "green",
      path: "/patient/appointments",
    },
    // {
    //   title: "Monitoring",
    //   description: "Pantau kesehatan dan progress",
    //   icon: Activity,
    //   color: "purple",
    //   path: "/patient/monitoring",
    // },
    // {
    //   title: "Lihat Profil",
    //   description: "Kelola data pribadi Anda",
    //   icon: User,
    //   color: "orange",
    //   path: "/patient/profile",
    // },
  ]

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Memuat data dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md text-center">
          <div className="text-red-500 text-lg font-semibold mb-2">Error</div>
          <p className="text-red-700 mb-4">{error}</p>
          <button
            onClick={loadAppointments}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Pasien</h1>
          <p className="text-gray-600 mt-2">
            Kelola janji temu dan layanan kesehatan Anda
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
            onClick={loadAppointments}
            className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200 hover:shadow-md"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon
          return (
            <div
              key={index}
              className={`${card.bgColor} rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 p-6 border border-white/50`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-600 truncate">
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl bg-gradient-to-r ${card.gradient} shadow-lg flex-shrink-0 ml-4`}
                >
                  <SafeIcon icon={Icon} className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => {
          const Icon = action.icon
          const colorClasses = {
            blue: "bg-blue-500 hover:bg-blue-600",
            green: "bg-green-500 hover:bg-green-600",
            purple: "bg-purple-500 hover:bg-purple-600",
            orange: "bg-orange-500 hover:bg-orange-600",
          }

          return (
            <Link
              key={index}
              to={action.path}
              className="flex items-center space-x-4 p-4 rounded-2xl bg-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group border border-gray-200"
            >
              <div
                className={`p-3 rounded-xl ${
                  colorClasses[action.color]
                } text-white group-hover:scale-110 transition-transform duration-200`}
              >
                <SafeIcon icon={Icon} className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 group-hover:text-gray-700">
                  {action.title}
                </h4>
                <p className="text-sm text-gray-600">{action.description}</p>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all duration-200" />
            </Link>
          )
        })}
      </div>

      {/* Recent Appointments */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                Appointment Terbaru
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {appointments.length} appointment ditemukan
              </p>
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
                Belum ada appointment
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Mulai dengan membuat appointment pertama Anda untuk mendapatkan
                layanan kesehatan terbaik.
              </p>
              <Link
                to="/patient/booking"
                className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-blue-700 transition-colors inline-block"
              >
                Booking Sekarang
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.slice(0, 5).map((appointment) => (
                <div
                  key={appointment._id}
                  className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all duration-200 bg-white hover:border-blue-200"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                        <h4 className="font-bold text-gray-900 text-lg">
                          {appointment.doctor?.name || "Dokter"}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                              appointment.status
                            )}`}
                          >
                            {appointment.status === "scheduled"
                              ? "Terjadwal"
                              : appointment.status === "completed"
                              ? "Selesai"
                              : "Dibatalkan"}
                          </span>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getPaymentStatusColor(
                              appointment.paymentStatus
                            )}`}
                          >
                            {appointment.paymentStatus === "paid"
                              ? "Lunas"
                              : appointment.paymentStatus === "pending"
                              ? "Pending"
                              : "Dibatalkan"}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <User className="h-4 w-4 text-blue-600" />
                          <div>
                            <p className="font-medium text-gray-900">
                              Spesialisasi
                            </p>
                            <p className="text-gray-600">
                              {appointment.doctor?.specializationLabel ||
                                appointment.doctor?.specialization ||
                                "Umum"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Calendar className="h-4 w-4 text-green-600" />
                          <div>
                            <p className="font-medium text-gray-900">Tanggal</p>
                            <p className="text-gray-600">
                              {formatDate(appointment.appointmentDate)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Clock className="h-4 w-4 text-purple-600" />
                          <div>
                            <p className="font-medium text-gray-900">Waktu</p>
                            <p className="text-gray-600">
                              {appointment.schedule?.startTime} -{" "}
                              {appointment.schedule?.endTime}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {appointments.length > 5 && (
                <div className="text-center pt-4 border-t border-gray-200">
                  <Link
                    to="/patient/appointments"
                    className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors"
                  >
                    <span>Lihat semua appointment ({appointments.length})</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PatientDashboard
