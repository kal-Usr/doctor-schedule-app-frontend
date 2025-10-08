import React, { useState, useEffect } from "react"
import {
  Download,
  FileText,
  Table,
  BarChart3,
  Filter,
  Calendar,
  TrendingUp,
  Users,
  DollarSign,
  RefreshCw,
} from "lucide-react"
import { adminAPI } from "../../services/api"

const ReportsView = () => {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    status: "",
  })
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async (filterParams = {}) => {
    setLoading(true)
    try {
      const response = await adminAPI.getAppointmentReports(filterParams)
      setReports(response.data.data || [])
      setLastUpdated(new Date())
    } catch (error) {
      console.error("Error loading reports:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
  }

  const applyFilters = () => {
    loadReports(filters)
  }

  const clearFilters = () => {
    const clearedFilters = { startDate: "", endDate: "", status: "" }
    setFilters(clearedFilters)
    loadReports(clearedFilters)
  }

  const exportReport = async (type) => {
    try {
      alert(`Fitur export ${type.toUpperCase()} akan diimplementasikan`)
    } catch (error) {
      alert(`Error exporting ${type}: ${error.message}`)
    }
  }

  const stats = [
    {
      label: "Total Laporan",
      value: reports.length,
      icon: FileText,
      color: "blue",
      gradient: "from-blue-500 to-blue-600",
    },
    {
      label: "Selesai",
      value: reports.filter((r) => r.status === "completed").length,
      icon: CheckCircle,
      color: "green",
      gradient: "from-green-500 to-green-600",
    },
    {
      label: "Pending",
      value: reports.filter((r) => r.status === "scheduled").length,
      icon: Clock,
      color: "yellow",
      gradient: "from-yellow-500 to-yellow-600",
    },
    {
      label: "Dibatalkan",
      value: reports.filter((r) => r.status === "cancelled").length,
      icon: XCircle,
      color: "red",
      gradient: "from-red-500 to-red-600",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Laporan & Analytics
          </h1>
          <p className="text-gray-600 mt-2">
            Generate laporan dan analisis data rumah sakit
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {lastUpdated && (
            <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500 bg-white px-3 py-2 rounded-xl shadow-sm border border-gray-200">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Update: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          )}
          <button
            onClick={() => loadReports()}
            className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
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
            </div>
          )
        })}
      </div>

      {/* Export Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
              Export Laporan
            </h3>
            <p className="text-gray-600 text-sm mt-1">
              Download laporan dalam berbagai format
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => exportReport("pdf")}
              className="flex items-center space-x-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
            >
              <FileText className="h-5 w-5" />
              <span>Export PDF</span>
            </button>
            <button
              onClick={() => exportReport("excel")}
              className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
            >
              <Table className="h-5 w-5" />
              <span>Export Excel</span>
            </button>
            <button
              onClick={() => exportReport("csv")}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
            >
              <BarChart3 className="h-5 w-5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-6 border border-blue-100">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="h-5 w-5 text-blue-600" />
            <h4 className="font-semibold text-gray-900">Filter Laporan</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rentang Tanggal
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    handleFilterChange("startDate", e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) =>
                    handleFilterChange("endDate", e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Semua Status</option>
                <option value="scheduled">Terjadwal</option>
                <option value="completed">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>

            <div className="flex items-end space-x-3">
              <button
                onClick={applyFilters}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
              >
                Terapkan Filter
              </button>
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 font-semibold"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    No Antrian
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Pasien
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Dokter
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Tanggal
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Pembayaran
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reports.map((report) => (
                  <tr
                    key={report._id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-800">
                        {report.appointmentNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {report.patient?.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {report.patient?.nik}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {report.doctor?.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {report.doctor?.specialization}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {new Date(report.appointmentDate).toLocaleDateString(
                        "id-ID",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                          report.status === "completed"
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : report.status === "cancelled"
                            ? "bg-red-100 text-red-800 border border-red-200"
                            : "bg-yellow-100 text-yellow-800 border border-yellow-200"
                        }`}
                      >
                        {report.status === "scheduled"
                          ? "Terjadwal"
                          : report.status === "completed"
                          ? "Selesai"
                          : "Dibatalkan"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                          report.paymentStatus === "paid"
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : report.paymentStatus === "cancelled"
                            ? "bg-red-100 text-red-800 border border-red-200"
                            : "bg-orange-100 text-orange-800 border border-orange-200"
                        }`}
                      >
                        {report.paymentStatus === "paid"
                          ? "Lunas"
                          : report.paymentStatus === "pending"
                          ? "Pending"
                          : "Dibatalkan"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {reports.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="bg-gradient-to-r from-blue-100 to-purple-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tidak ada data laporan
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                {Object.values(filters).some((f) => f)
                  ? "Coba ubah filter yang digunakan atau pilih rentang tanggal yang berbeda."
                  : "Belum ada data laporan yang tersedia untuk ditampilkan."}
              </p>
            </div>
          )}

          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-3">Memuat data laporan...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Add missing icons
const CheckCircle = ({ className }) => (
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
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
)

const Clock = ({ className }) => (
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
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
)

const XCircle = ({ className }) => (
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
      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
)

export default ReportsView
