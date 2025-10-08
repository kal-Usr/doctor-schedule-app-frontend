import React, { useState, useEffect } from "react"
import {
  Users,
  UserCheck,
  Calendar,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Plus,
  Activity,
  Eye,
  Download,
} from "lucide-react"
import { adminAPI } from "../../services/api"
import DashboardCharts from "./DashboardCharts"

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    paidAppointments: 0,
  })
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadDashboardStats = async () => {
    try {
      const response = await adminAPI.getDashboardStats()
      setStats(response.data.data)
      setLastUpdated(new Date())
    } catch (error) {
      console.error("Error loading dashboard stats:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardStats()

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadDashboardStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const statCards = [
    {
      title: "Total Pasien",
      value: stats.totalPatients,
      icon: Users,
      color: "blue",
      description: "Pasien terdaftar",
      gradient: "from-blue-500 to-blue-600",
      bgColor: "bg-gradient-to-br from-blue-50 to-blue-100",
    },
    {
      title: "Total Dokter",
      value: stats.totalDoctors,
      icon: UserCheck,
      color: "green",
      description: "Dokter aktif",
      gradient: "from-green-500 to-green-600",
      bgColor: "bg-gradient-to-br from-green-50 to-green-100",
    },
    {
      title: "Total Appointment",
      value: stats.totalAppointments,
      icon: Calendar,
      color: "purple",
      description: "Semua waktu",
      gradient: "from-purple-500 to-purple-600",
      bgColor: "bg-gradient-to-br from-purple-50 to-purple-100",
    },
    {
      title: "Appointment Hari Ini",
      value: stats.todayAppointments,
      icon: TrendingUp,
      color: "orange",
      description: "Tanggal hari ini",
      gradient: "from-orange-500 to-orange-600",
      bgColor: "bg-gradient-to-br from-orange-50 to-orange-100",
    },
    {
      title: "Pembayaran Lunas",
      value: stats.paidAppointments,
      icon: DollarSign,
      color: "emerald",
      description: "Sudah dibayar",
      gradient: "from-emerald-500 to-emerald-600",
      bgColor: "bg-gradient-to-br from-emerald-50 to-emerald-100",
    },
  ]

  const quickActions = [
    {
      title: "Tambah Pasien",
      description: "Daftarkan pasien baru",
      icon: Plus,
      color: "blue",
      onClick: () => navigate("/admin/patients/new"),
    },
    {
      title: "Monitoring",
      description: "Pantau real-time",
      icon: Activity,
      color: "green",
      onClick: () => navigate("/admin/monitoring"),
    },
    {
      title: "Lihat Laporan",
      description: "Generate laporan",
      icon: Eye,
      color: "purple",
      onClick: () => navigate("/admin/reports"),
    },
    {
      title: "Export Data",
      description: "Download data",
      icon: Download,
      color: "orange",
      onClick: () => console.log("Export data"),
    },
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard Admin
          </h1>
          <p className="text-gray-600 mt-2">
            Ringkasan aktivitas dan statistik rumah sakit
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {lastUpdated && (
            <div className="flex items-center space-x-2 text-sm text-gray-500 bg-white px-3 py-2 rounded-lg shadow-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Update: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          )}
          <button
            onClick={loadDashboardStats}
            className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200 hover:shadow-md"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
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
                    {card.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-2 truncate">
                    {card.description}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl bg-gradient-to-r ${card.gradient} shadow-lg flex-shrink-0 ml-4`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Section */}
      <DashboardCharts stats={stats} />

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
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
              <button
                key={index}
                onClick={action.onClick}
                className="flex items-center space-x-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-all duration-200 group"
              >
                <div
                  className={`p-3 rounded-lg ${
                    colorClasses[action.color]
                  } text-white group-hover:scale-110 transition-transform duration-200`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-gray-900 group-hover:text-gray-700">
                    {action.title}
                  </h4>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Aktivitas Terbaru
          </h3>
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    Appointment baru dibuat
                  </p>
                  <p className="text-xs text-gray-500">2 menit yang lalu</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Statistik Cepat
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Rata-rata pasien/hari</span>
              <span className="font-semibold text-gray-900">24</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Kepuasan pasien</span>
              <span className="font-semibold text-green-600">94%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Waktu tunggu rata-rata</span>
              <span className="font-semibold text-gray-900">15m</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
