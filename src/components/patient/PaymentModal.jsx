import React, { useState, useEffect } from "react"
import {
  X,
  CreditCard,
  Building,
  Smartphone,
  ExternalLink,
  AlertCircle,
  FileText,
  CheckCircle,
  Wallet,
  Store,
  Clock,
  AlertTriangle,
  Loader2,
  Hourglass,
  RefreshCw,
  Shield,
  Zap,
  Sparkles,
} from "lucide-react"
import { appointmentAPI } from "../../services/api"

const PaymentModal = ({ appointment, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [paymentData, setPaymentData] = useState(null)
  const [error, setError] = useState("")
  const [statusChecked, setStatusChecked] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [paymentWindow, setPaymentWindow] = useState(null)
  const [remainingTime, setRemainingTime] = useState({
    minutes: 15,
    seconds: 0,
  })
  const [isExpired, setIsExpired] = useState(false)
  const [isCheckingStatus, setIsCheckingStatus] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [timerInterval, setTimerInterval] = useState(null)

  // Timer polling
  useEffect(() => {
    if (appointment._id && !paymentSuccess && !isExpired) {
      const interval = setInterval(() => {
        checkTimerStatus()
      }, 10000)

      setTimerInterval(interval)

      return () => {
        if (interval) clearInterval(interval)
      }
    }
  }, [appointment._id, paymentSuccess, isExpired])

  const checkTimerStatus = async () => {
    try {
      const response = await appointmentAPI.getAppointmentTimerInfo(
        appointment._id
      )
      const timerData = response.data.data

      if (timerData.isExpired) {
        setIsExpired(true)
        setError(
          "Waktu pembayaran telah habis. Appointment dibatalkan otomatis."
        )
        if (timerInterval) clearInterval(timerInterval)
      } else {
        setRemainingTime({
          minutes: timerData.remainingMinutes,
          seconds: timerData.remainingSeconds,
        })
      }
    } catch (error) {
      console.error("Error checking timer status:", error)
    }
  }

  // Timer countdown
  useEffect(() => {
    const calculateRemainingTime = () => {
      if (appointment.expiresAt) {
        const now = new Date()
        const expires = new Date(appointment.expiresAt)
        const diffMs = expires - now

        if (diffMs <= 0) {
          setIsExpired(true)
          return { minutes: 0, seconds: 0, isExpired: true }
        }

        const minutes = Math.floor(diffMs / 60000)
        const seconds = Math.floor((diffMs % 60000) / 1000)

        return { minutes, seconds, isExpired: false }
      }
      return { minutes: 15, seconds: 0, isExpired: false }
    }

    setRemainingTime(calculateRemainingTime())

    const timer = setInterval(() => {
      const newTime = calculateRemainingTime()
      setRemainingTime(newTime)

      if (newTime.isExpired) {
        clearInterval(timer)
        setIsExpired(true)
        handleAutoExpire()
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [appointment.expiresAt])

  // Initialize payment
  useEffect(() => {
    initializePayment()
  }, [appointment])

  const handleAutoExpire = async () => {
    try {
      console.log("⏰ Appointment expired, checking status...")
      const response = await appointmentAPI.checkPaymentStatus(appointment._id)
      if (response.data.data.paymentStatus === "expired") {
        setError(
          "Waktu pembayaran telah habis. Appointment telah dibatalkan secara otomatis."
        )
        setTimeout(() => {
          onClose()
        }, 3000)
      }
    } catch (error) {
      console.error("Error checking status on expire:", error)
    }
  }

  const handleResetPayment = async () => {
    try {
      await appointmentAPI.resetPayment(appointment._id)
      console.log("🔄 Payment data reset")
    } catch (error) {
      console.error("Error resetting payment:", error)
    }
  }

  const handleDownloadReceipt = async (appointmentId) => {
    try {
      setDownloading(true)
      const response = await appointmentAPI.downloadReceiptPDF(appointmentId)

      const blob = new Blob([response.data], { type: "application/pdf" })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `kuitansi-${appointment.appointmentNumber}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      console.log("✅ Receipt downloaded successfully")
    } catch (error) {
      console.error("Error downloading receipt:", error)
      setError("Gagal mengunduh kuitansi. Silakan coba lagi nanti.")
    } finally {
      setDownloading(false)
    }
  }

  const initializePayment = async () => {
    try {
      setLoading(true)
      setError("")

      const statusResponse = await appointmentAPI.checkPaymentStatus(
        appointment._id
      )
      const statusData = statusResponse.data.data

      console.log("💰 Current payment status:", statusData.paymentStatus)

      if (statusData.paymentStatus === "paid") {
        setPaymentSuccess(true)
        return
      }

      if (statusData.isExpired || statusData.paymentStatus === "expired") {
        setError("Waktu pembayaran telah habis. Appointment telah dibatalkan.")
        setIsExpired(true)
        return
      }

      const response = await appointmentAPI.createPayment(appointment._id)

      if (response.data.success) {
        setPaymentData(response.data.data)
        if (response.data.data.remaining_minutes !== undefined) {
          setRemainingTime({
            minutes: response.data.data.remaining_minutes,
            seconds: response.data.data.remaining_seconds || 0,
          })
        }
        setRetryCount(0)
      } else {
        setError(response.data.message || "Gagal memulai pembayaran")
      }
    } catch (error) {
      console.error("❌ Payment initialization error:", error)

      if (error.response?.data?.code === "APPOINTMENT_EXPIRED") {
        setError(
          "Waktu pembayaran telah habis. Appointment telah dibatalkan secara otomatis."
        )
        setIsExpired(true)
      } else {
        const errorMessage =
          error.response?.data?.message ||
          "Gagal memulai pembayaran. Silakan coba lagi."
        setError(errorMessage)
        setRetryCount((prev) => prev + 1)
      }
    } finally {
      setLoading(false)
      setStatusChecked(true)
    }
  }

  const handlePayNow = () => {
    if (isExpired) {
      setError(
        "Waktu pembayaran telah habis. Tidak dapat melanjutkan pembayaran."
      )
      return
    }

    if (paymentData?.redirect_url) {
      const newPaymentWindow = window.open(paymentData.redirect_url, "_blank")

      if (newPaymentWindow) {
        setPaymentWindow(newPaymentWindow)
        pollPaymentStatus()
        newPaymentWindow.focus()

        const checkWindowClosed = setInterval(() => {
          if (newPaymentWindow.closed) {
            clearInterval(checkWindowClosed)
            console.log("🚪 Payment window closed by user")
            checkFinalStatus()
          }
        }, 1000)
      } else {
        setError(
          "Popup diblokir. Silakan izinkan popup untuk halaman pembayaran."
        )
      }
    }
  }

  const checkFinalStatus = async () => {
    try {
      setIsCheckingStatus(true)
      const response = await appointmentAPI.checkPaymentStatus(appointment._id)
      const statusData = response.data.data

      if (statusData.paymentStatus === "paid") {
        setPaymentSuccess(true)
        if (timerInterval) clearInterval(timerInterval)
      } else if (statusData.isExpired) {
        setError("Waktu pembayaran telah habis. Appointment dibatalkan.")
        setIsExpired(true)
        if (timerInterval) clearInterval(timerInterval)
      }
    } catch (error) {
      console.error("Error checking final status:", error)
    } finally {
      setIsCheckingStatus(false)
    }
  }

  const pollPaymentStatus = async () => {
    let attempts = 0
    const maxAttempts = 180

    const checkStatus = async () => {
      try {
        attempts++
        const response = await appointmentAPI.checkPaymentStatus(
          appointment._id
        )
        const statusData = response.data.data

        console.log(
          `🔄 Payment status check ${attempts}:`,
          statusData.paymentStatus
        )

        if (statusData.remainingMinutes !== undefined) {
          setRemainingTime({
            minutes: statusData.remainingMinutes,
            seconds: statusData.remainingSeconds || 0,
          })
        }

        if (statusData.paymentStatus === "paid") {
          console.log("✅ Payment successful!")
          setPaymentSuccess(true)

          if (paymentWindow && !paymentWindow.closed) {
            paymentWindow.close()
          }

          if (timerInterval) clearInterval(timerInterval)

          setTimeout(() => {
            handleDownloadReceipt(appointment._id)
          }, 2000)

          clearInterval(intervalId)

          setTimeout(() => {
            onSuccess()
          }, 3000)
        } else if (statusData.paymentStatus === "failed") {
          console.log("❌ Payment failed")
          setError("Pembayaran gagal. Silakan coba lagi.")
          if (timerInterval) clearInterval(timerInterval)
          clearInterval(intervalId)
        } else if (statusData.isExpired) {
          console.log("⏰ Payment expired")
          setError("Waktu pembayaran telah habis. Appointment dibatalkan.")
          setIsExpired(true)
          if (timerInterval) clearInterval(timerInterval)
          clearInterval(intervalId)
        } else if (attempts >= maxAttempts) {
          console.log("⏰ Payment status check timeout")
          setError("Waktu pembayaran habis. Silakan refresh halaman.")
          if (timerInterval) clearInterval(timerInterval)
          clearInterval(intervalId)
        }
      } catch (error) {
        console.error("Error checking payment status:", error)
        if (attempts >= maxAttempts) {
          if (timerInterval) clearInterval(timerInterval)
          clearInterval(intervalId)
        }
      }
    }

    const intervalId = setInterval(checkStatus, 5000)

    setTimeout(() => {
      clearInterval(intervalId)
      if (timerInterval) clearInterval(timerInterval)
      console.log("🛑 Payment polling stopped")
    }, 15 * 60 * 1000)
  }

  const handleManualDownload = () => {
    handleDownloadReceipt(appointment._id)
  }

  const handleClose = () => {
    if (timerInterval) clearInterval(timerInterval)

    if (!paymentSuccess && paymentData && !isExpired) {
      handleResetPayment()
    }

    if (paymentSuccess) {
      onSuccess()
    } else {
      onClose()
    }
  }

  const handleRetryPayment = async () => {
    setError("")
    await initializePayment()
  }

  const paymentMethods = [
    {
      name: "Kartu Kredit",
      icon: CreditCard,
      description: "Visa, MasterCard, JCB, Amex",
      supported: true,
    },
    {
      name: "Transfer Bank",
      icon: Building,
      description: "BCA, Mandiri, BRI, BNI, Permata",
      supported: true,
    },
    {
      name: "Virtual Account",
      icon: Building,
      description: "VA BCA, Mandiri, BRI, BNI, Permata",
      supported: true,
    },
    {
      name: "E-Wallet",
      icon: Smartphone,
      description: "GoPay, OVO, DANA, LinkAja",
      supported: true,
    },
    {
      name: "QRIS",
      icon: Wallet,
      description: "QR Code semua bank & e-wallet",
      supported: true,
    },
    {
      name: "Convenience Store",
      icon: Store,
      description: "Alfamart, Indomaret, Alfamidi",
      supported: true,
    },
    {
      name: "Internet Banking",
      icon: CreditCard,
      description: "KlikBCA, BRI E-Pay, CIMB Clicks",
      supported: true,
    },
  ]

  // Success State
  if (paymentSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-200">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
              Pembayaran Berhasil
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Success Icon */}
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-4 rounded-full">
                <CheckCircle className="h-16 w-16 text-white" />
              </div>
            </div>

            {/* Success Message */}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Pembayaran Berhasil!
              </h3>
              <p className="text-gray-600">
                Pembayaran untuk appointment {appointment.appointmentNumber}{" "}
                telah berhasil diproses.
              </p>
            </div>

            {/* Appointment Info */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 mb-6">
              <div className="space-y-2 text-sm text-green-800">
                <div className="flex justify-between">
                  <span className="font-semibold">No. Appointment:</span>
                  <span>{appointment.appointmentNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Dokter:</span>
                  <span>{appointment.doctor?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Tanggal:</span>
                  <span>
                    {new Date(appointment.appointmentDate).toLocaleDateString(
                      "id-ID"
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Total:</span>
                  <span className="font-bold">
                    Rp{" "}
                    {appointment.paymentAmount?.toLocaleString("id-ID") ||
                      "150.000"}
                  </span>
                </div>
              </div>
            </div>

            {/* Download Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleManualDownload}
                disabled={downloading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
              >
                {downloading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Mengunduh Kuitansi...</span>
                  </>
                ) : (
                  <>
                    <FileText className="h-5 w-5" />
                    <span>Download Kuitansi PDF</span>
                  </>
                )}
              </button>

              <button
                onClick={handleClose}
                className="w-full bg-gray-600 text-white py-3 px-4 rounded-xl hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all duration-300 font-semibold"
              >
                Tutup
              </button>
            </div>

            {/* Info */}
            <div className="mt-4 space-y-2 text-xs text-gray-500 text-center">
              <div className="flex items-center justify-center space-x-1">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Kuitansi telah dikirim ke email Anda</span>
              </div>
              <div className="flex items-center justify-center space-x-1">
                <FileText className="h-3 w-3 text-blue-500" />
                <span>Simpan kuitansi sebagai bukti pembayaran</span>
              </div>
              <div className="flex items-center justify-center space-x-1">
                <Clock className="h-3 w-3 text-orange-500" />
                <span>Datang 15 menit sebelum jadwal appointment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Expired State
  if (isExpired) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-200">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <AlertCircle className="h-6 w-6 text-red-600 mr-2" />
              Waktu Habis
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Expired Icon */}
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-r from-red-500 to-orange-500 p-4 rounded-full">
                <AlertCircle className="h-16 w-16 text-white" />
              </div>
            </div>

            {/* Expired Message */}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Waktu Pembayaran Habis
              </h3>
              <p className="text-gray-600">
                Appointment {appointment.appointmentNumber} telah dibatalkan
                secara otomatis karena melebihi batas waktu 15 menit.
              </p>
              <p className="text-green-600 font-semibold mt-3 flex items-center justify-center">
                <CheckCircle className="h-4 w-4 mr-1" />
                Slot telah dibuka untuk pasien lain
              </p>
            </div>

            {/* Info */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 mb-6">
              <div className="space-y-2 text-sm text-yellow-800">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4" />
                  <span>Batas waktu: 15 menit setelah booking</span>
                </div>
                <div className="flex items-center space-x-2">
                  <RefreshCw className="h-4 w-4" />
                  <span>Slot otomatis terbuka untuk booking baru</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Silakan booking ulang jadwal yang tersedia</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
            >
              Tutup dan Booking Ulang
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Payment Form State
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <Shield className="h-6 w-6 text-blue-600 mr-2" />
            Pembayaran
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg"
            disabled={loading}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div
              className={`${
                error.includes("habis")
                  ? "bg-red-100 border-red-400 text-red-700"
                  : "bg-yellow-100 border-yellow-400 text-yellow-700"
              } border px-4 py-3 rounded-xl mb-4 flex items-start`}
            >
              <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span>{error}</span>
                {retryCount > 0 && (
                  <p className="text-xs mt-1">
                    Percobaan ke-{retryCount}. Silakan coba lagi.
                  </p>
                )}
              </div>
              {!error.includes("habis") && (
                <button
                  onClick={handleRetryPayment}
                  disabled={loading}
                  className="ml-auto text-sm bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-1 transition-colors"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Coba Lagi</span>
                </button>
              )}
            </div>
          )}

          {/* Timer Warning */}
          <div
            className={`${
              remainingTime.minutes < 2
                ? "bg-gradient-to-r from-red-50 to-orange-50 border-red-200 text-red-800"
                : remainingTime.minutes < 5
                ? "bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200 text-orange-800"
                : "bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200 text-blue-800"
            } border rounded-xl p-4 mb-6`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span className="font-semibold">Waktu Tersisa:</span>
              </div>
              <div
                className={`text-xl font-bold ${
                  remainingTime.minutes < 2
                    ? "text-red-600"
                    : remainingTime.minutes < 5
                    ? "text-orange-600"
                    : "text-blue-600"
                }`}
              >
                {String(remainingTime.minutes).padStart(2, "0")}:
                {String(remainingTime.seconds).padStart(2, "0")}
              </div>
            </div>
            <p className="text-sm mt-2">
              {remainingTime.minutes < 2 ? (
                <span className="font-semibold flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-1" />⏰ HAMPIR HABIS!
                  Selesaikan pembayaran sekarang!
                </span>
              ) : remainingTime.minutes < 5 ? (
                "⏰ Waktu hampir habis! Segera selesaikan pembayaran."
              ) : (
                "Selesaikan pembayaran sebelum waktu habis"
              )}
            </p>
          </div>

          {/* Checking Status Indicator */}
          {isCheckingStatus && (
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-3 mb-4">
              <div className="flex items-center space-x-2 text-blue-800">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Memeriksa status pembayaran...</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Appointment Info */}
            <div className="space-y-6">
              {/* Appointment Info */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                  <Sparkles className="h-5 w-5 mr-2" />
                  Detail Appointment
                </h3>
                <div className="space-y-2 text-sm text-blue-800">
                  <div className="flex justify-between">
                    <span className="font-semibold">No. Appointment:</span>
                    <span>{appointment.appointmentNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Dokter:</span>
                    <span>{appointment.doctor?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Spesialis:</span>
                    <span>{appointment.doctor?.specializationLabel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Tanggal:</span>
                    <span>
                      {new Date(appointment.appointmentDate).toLocaleDateString(
                        "id-ID"
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Waktu:</span>
                    <span>
                      {appointment.schedule?.startTime} -{" "}
                      {appointment.schedule?.endTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Amount */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-yellow-800">
                    Total Pembayaran
                  </span>
                  <span className="text-2xl font-bold text-yellow-900">
                    Rp{" "}
                    {appointment.paymentAmount?.toLocaleString("id-ID") ||
                      "150.000"}
                  </span>
                </div>
                <p className="text-sm text-yellow-700 mt-2 flex items-center">
                  <Shield className="h-4 w-4 mr-1" />
                  Pembayaran aman melalui Midtrans - Timer: 15 menit
                </p>
              </div>
            </div>

            {/* Right Column - Payment Methods */}
            <div>
              {/* Payment Methods Info */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-purple-600" />
                  Metode Pembayaran Tersedia
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  Pilih metode pembayaran favorit Anda di halaman Midtrans
                </p>
                <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {paymentMethods.map((method, index) => (
                    <div
                      key={index}
                      className={`flex items-center p-3 border rounded-xl transition-all duration-300 ${
                        method.supported
                          ? "border-green-200 bg-green-50 hover:bg-green-100 hover:shadow-md"
                          : "border-gray-200 bg-gray-50 opacity-50"
                      }`}
                    >
                      <method.icon className="h-5 w-5 text-gray-600 mr-2 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">
                          {method.name}
                        </p>
                        <p className="text-xs text-gray-600 truncate">
                          {method.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pay Button */}
              <button
                onClick={handlePayNow}
                disabled={loading || !paymentData || isExpired}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-4 rounded-xl hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span>Lanjut ke Pembayaran</span>
                    <ExternalLink className="h-4 w-4" />
                  </>
                )}
              </button>

              {/* Info */}
              <div className="mt-4 space-y-2 text-xs text-gray-500">
                <div className="flex items-center space-x-2">
                  <Shield className="h-3 w-3 text-green-500" />
                  <span>Pembayaran aman dan terenkripsi</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-3 w-3 text-orange-500" />
                  <span>Batas waktu pembayaran: 15 menit</span>
                </div>
                <div className="flex items-center space-x-2">
                  <RefreshCw className="h-3 w-3 text-blue-500" />
                  <span>Auto-cancel & buka slot otomatis jika waktu habis</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FileText className="h-3 w-3 text-purple-500" />
                  <span>Kuitansi otomatis terdownload setelah pembayaran</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentModal
