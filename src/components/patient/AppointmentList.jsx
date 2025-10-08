import React, { useState, useEffect } from "react"
import {
  Calendar,
  Clock,
  User,
  DollarSign,
  Download,
  CheckCircle,
  XCircle,
  ClockIcon,
  FileText,
  Eye,
  Filter,
  Search,
  RefreshCw,
} from "lucide-react"
import { appointmentAPI } from "../../services/api"
import PaymentModal from "./PaymentModal"

const AppointmentList = () => {
  const [appointments, setAppointments] = useState([])
  const [filteredAppointments, setFilteredAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [downloading, setDownloading] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    loadAppointments()
  }, [])

  useEffect(() => {
    filterAppointments()
  }, [appointments, searchTerm, statusFilter])

  const loadAppointments = async () => {
    try {
      const response = await appointmentAPI.getMyAppointments()
      const data = response.data.data || response.data
      setAppointments(data)
      setLastUpdated(new Date())
    } catch (error) {
      console.error("Error loading appointments:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterAppointments = () => {
    let filtered = appointments

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (appointment) =>
          appointment.doctor?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          appointment.appointmentNumber
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          appointment.doctor?.specializationLabel
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
      )
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (appointment) => appointment.status === statusFilter
      )
    }

    setFilteredAppointments(filtered)
  }

  const handlePayment = (appointment) => {
    setSelectedAppointment(appointment)
    setShowPaymentModal(true)
  }

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false)
    loadAppointments()
  }

  const handleDownloadReceipt = async (appointmentId) => {
    try {
      setDownloading(appointmentId)
      const response = await appointmentAPI.downloadReceiptPDF(appointmentId)

      const blob = new Blob([response.data], { type: "application/pdf" })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `kuitansi-${appointmentId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error downloading receipt:", error)
      alert("Gagal mengunduh kuitansi. Silakan coba lagi.")
    } finally {
      setDownloading(null)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      case "expired":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
    }
  }

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      case "expired":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-orange-100 text-orange-800 border-orange-200"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "scheduled":
        return ClockIcon
      case "completed":
        return CheckCircle
      case "cancelled":
      case "expired":
        return XCircle
      default:
        return ClockIcon
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Memuat data appointment...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Riwayat Appointment
          </h1>
          <p className="text-gray-600 mt-2">
            Lihat dan kelola semua appointment Anda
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
            onClick={loadAppointments}
            className="flex items-center space-x-2 bg-white text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 shadow-sm border border-gray-200 transition-all duration-200"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari berdasarkan nama dokter, no. appointment, atau spesialisasi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              />
            </div>
          </div>
          <div className="flex space-x-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
            >
              <option value="all">Semua Status</option>
              <option value="scheduled">Terjadwal</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
              <option value="expired">Kedaluwarsa</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">
            {appointments.length}
          </div>
          <div className="text-sm text-gray-600">Total Appointment</div>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-green-600">
            {appointments.filter((a) => a.status === "completed").length}
          </div>
          <div className="text-sm text-gray-600">Selesai</div>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600">
            {appointments.filter((a) => a.status === "scheduled").length}
          </div>
          <div className="text-sm text-gray-600">Aktif</div>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-red-600">
            {
              appointments.filter(
                (a) => a.status === "cancelled" || a.status === "expired"
              ).length
            }
          </div>
          <div className="text-sm text-gray-600">Dibatalkan</div>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-200">
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {appointments.length === 0
              ? "Belum ada appointment"
              : "Tidak ada appointment yang sesuai"}
          </h3>
          <p className="text-gray-600 mb-4">
            {appointments.length === 0
              ? "Anda belum memiliki riwayat appointment."
              : "Tidak ada appointment yang sesuai dengan filter yang dipilih."}
          </p>
          {appointments.length === 0 && (
            <a
              href="/patient/booking"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 inline-block"
            >
              Booking Sekarang
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((appointment) => {
            const StatusIcon = getStatusIcon(appointment.status)
            return (
              <div
                key={appointment._id}
                className="bg-white rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
              >
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-start space-x-3">
                        <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-2 rounded-lg">
                          <User className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {appointment.doctor?.name}
                          </h3>
                          <p className="text-blue-600 font-medium">
                            {appointment.doctor?.specialization ||
                              appointment.doctor?.specializationLabel}
                          </p>
                          <p className="text-gray-600 text-sm mt-1">
                            No. Appointment: {appointment.appointmentNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <div className="flex space-x-2">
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
                            : appointment.status === "cancelled"
                            ? "Dibatalkan"
                            : "Kedaluwarsa"}
                        </span>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getPaymentStatusColor(
                            appointment.paymentStatus
                          )}`}
                        >
                          <DollarSign className="h-4 w-4 mr-1" />
                          {appointment.paymentStatus === "paid"
                            ? "Lunas"
                            : appointment.paymentStatus === "pending"
                            ? "Pending"
                            : appointment.paymentStatus === "cancelled"
                            ? "Dibatalkan"
                            : "Kedaluwarsa"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Calendar className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-gray-900">Tanggal</p>
                        <p className="text-gray-600">
                          {formatDate(appointment.appointmentDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Clock className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium text-gray-900">Waktu</p>
                        <p className="text-gray-600">
                          {appointment.schedule?.startTime} -{" "}
                          {appointment.schedule?.endTime}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <DollarSign className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">Biaya</p>
                        <p className="text-gray-600">
                          Rp{" "}
                          {appointment.paymentAmount?.toLocaleString("id-ID") ||
                            "150.000"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Eye className="h-4 w-4" />
                      <span>
                        Dibuat pada{" "}
                        {new Date(appointment.createdAt).toLocaleDateString(
                          "id-ID"
                        )}
                      </span>
                    </div>

                    <div className="flex space-x-2">
                      {appointment.paymentStatus === "pending" && (
                        <button
                          onClick={() => handlePayment(appointment)}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
                        >
                          Bayar Sekarang
                        </button>
                      )}
                      {appointment.paymentStatus === "paid" && (
                        <button
                          onClick={() => handleDownloadReceipt(appointment._id)}
                          disabled={downloading === appointment._id}
                          className="flex items-center space-x-2 bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl disabled:opacity-50"
                        >
                          {downloading === appointment._id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              <span>Mengunduh...</span>
                            </>
                          ) : (
                            <>
                              <FileText className="h-4 w-4" />
                              <span>Download Kuitansi</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showPaymentModal && selectedAppointment && (
        <PaymentModal
          appointment={selectedAppointment}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}

export default AppointmentList
