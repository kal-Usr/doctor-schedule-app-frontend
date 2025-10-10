import React, { useState, useEffect, useRef } from "react"
import {
  Calendar,
  Clock,
  User,
  DollarSign,
  MapPin,
  Users,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  Hourglass,
  ChevronDown,
  Search,
} from "lucide-react"
import { doctorAPI, scheduleAPI, appointmentAPI } from "../../services/api"

const BookingForm = () => {
  const [doctors, setDoctors] = useState([])
  const [schedules, setSchedules] = useState([])
  const [selectedDoctor, setSelectedDoctor] = useState("")
  const [selectedSchedule, setSelectedSchedule] = useState("")
  const [loading, setLoading] = useState(false)
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [processingInfo, setProcessingInfo] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const dropdownRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    loadDoctors()
  }, [])

  useEffect(() => {
    if (selectedDoctor) {
      loadSchedulesWithCapacity(selectedDoctor)
    } else {
      setSchedules([])
      setSelectedSchedule("")
      setProcessingInfo(null)
    }
  }, [selectedDoctor])

  useEffect(() => {
    let intervalId
    if (selectedSchedule) {
      loadProcessingInfo(selectedSchedule)
      intervalId = setInterval(() => {
        loadProcessingInfo(selectedSchedule)
      }, 10000)
    }

    return () => {
      if (intervalId) clearInterval(intervalId)
    }
  }, [selectedSchedule])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false)
        setSearchTerm("")
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const loadDoctors = async () => {
    try {
      const response = await doctorAPI.getAll()
      setDoctors(response.data.data || response.data)
    } catch (error) {
      console.error("Error loading doctors:", error)
      setError("Gagal memuat data dokter")
    }
  }

  const loadSchedulesWithCapacity = async (doctorId) => {
    try {
      setScheduleLoading(true)
      setError("")

      const response = await scheduleAPI.getSchedulesByDoctorWithCapacity(
        doctorId
      )

      if (response.data.success) {
        setSchedules(response.data.data || [])

        if (response.data.data.length === 0) {
          setError(
            response.data.message ||
              "Tidak ada jadwal tersedia untuk dokter ini"
          )
        }
      } else {
        setSchedules([])
        setError("Gagal memuat jadwal dokter")
      }
    } catch (error) {
      console.error("Error loading schedules with capacity:", error)
      setSchedules([])
      setError("Gagal memuat jadwal dokter. Silakan coba lagi.")
    } finally {
      setScheduleLoading(false)
    }
  }

  const loadProcessingInfo = async (scheduleId) => {
    try {
      const response = await appointmentAPI.getScheduleProcessingInfo(
        scheduleId
      )
      if (response.data.success) {
        setProcessingInfo(response.data.data)
      }
    } catch (error) {
      console.error("Error loading processing info:", error)
    }
  }

  const handleBooking = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!selectedDoctor || !selectedSchedule) {
      setError("Pilih dokter dan jadwal terlebih dahulu")
      return
    }

    setLoading(true)
    try {
      const selectedScheduleData = schedules.find(
        (s) => s._id === selectedSchedule
      )

      if (selectedScheduleData.remainingCapacity <= 0) {
        setError(
          "Maaf, kuota untuk jadwal ini sudah penuh. Silakan pilih jadwal lain."
        )
        setLoading(false)
        return
      }

      const appointmentData = {
        doctorId: selectedDoctor,
        scheduleId: selectedSchedule,
        appointmentDate: selectedScheduleData.date,
      }

      const response = await appointmentAPI.create(appointmentData)

      if (response.data.success) {
        setSuccess(
          `Booking berhasil! Silakan selesaikan pembayaran dalam ${response.data.timeInfo.remainingMinutes} menit.`
        )

        setSelectedDoctor("")
        setSelectedSchedule("")
        setSchedules([])

        setTimeout(() => {
          window.location.href = "/patient/appointments"
        }, 2000)
      }
    } catch (error) {
      console.error("Booking error:", error)
      const errorMessage =
        error.response?.data?.message || "Booking gagal. Silakan coba lagi."
      const errorCode = error.response?.data?.code

      if (errorCode === "PROCESSING_EXISTS") {
        setError(errorMessage)
        if (selectedSchedule) {
          loadProcessingInfo(selectedSchedule)
        }
      } else if (
        errorMessage.includes("kuota") ||
        errorMessage.includes("penuh")
      ) {
        setError(errorMessage)
        if (selectedDoctor) {
          loadSchedulesWithCapacity(selectedDoctor)
        }
      } else if (errorMessage.includes("sudah memiliki")) {
        setError(errorMessage)
      } else if (errorMessage.includes("masalah sistem")) {
        setError(
          "Terjadi masalah sistem. Silakan refresh halaman dan coba lagi."
        )
      } else {
        setError(errorMessage)
      }
    } finally {
      setLoading(false)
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

  const getSelectedDoctor = () => {
    return doctors.find((d) => d._id === selectedDoctor)
  }

  const getCapacityColor = (remainingCapacity) => {
    if (remainingCapacity <= 0) return "text-red-600"
    if (remainingCapacity <= 3) return "text-red-600"
    if (remainingCapacity <= 7) return "text-yellow-600"
    return "text-green-600"
  }

  const getCapacityIcon = (remainingCapacity) => {
    if (remainingCapacity <= 0)
      return <XCircle className="h-4 w-4 text-red-600" />
    if (remainingCapacity <= 3)
      return <XCircle className="h-4 w-4 text-red-600" />
    if (remainingCapacity <= 7)
      return <AlertCircle className="h-4 w-4 text-yellow-600" />
    return <CheckCircle className="h-4 w-4 text-green-600" />
  }

  const getCapacityText = (remainingCapacity) => {
    if (remainingCapacity <= 0) return "Penuh"
    if (remainingCapacity <= 3) return "Hampir Penuh"
    if (remainingCapacity <= 7) return "Terbatas"
    return "Tersedia"
  }

  const getCapacityBadgeColor = (remainingCapacity) => {
    if (remainingCapacity <= 0) return "bg-red-100 text-red-800 border-red-200"
    if (remainingCapacity <= 3) return "bg-red-100 text-red-800 border-red-200"
    if (remainingCapacity <= 7)
      return "bg-yellow-100 text-yellow-800 border-yellow-200"
    return "bg-green-100 text-green-800 border-green-200"
  }

  // Filter doctors based on search
  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specializationLabel
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  )

  const handleDoctorSelect = (doctorId) => {
    setSelectedDoctor(doctorId)
    setIsDropdownOpen(false)
    setSearchTerm("")
  }

  const toggleDropdown = () => {
    if (!loading) {
      setIsDropdownOpen(!isDropdownOpen)
      if (!isDropdownOpen) {
        setSearchTerm("")
      }
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Booking Dokter
        </h1>
        <p className="text-gray-600 mt-2 text-lg">
          Pilih dokter dan jadwal yang tersedia. Waktu pembayaran: 15 menit
          setelah booking.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Booking Form */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 relative">
            {error && (
              <div
                className={`${
                  error.includes("Mohon tunggu")
                    ? "bg-yellow-100 border-yellow-400 text-yellow-700"
                    : "bg-red-100 border-red-400 text-red-700"
                } border px-4 py-3 rounded-xl mb-4 flex items-start`}
              >
                {error.includes("Mohon tunggu") ? (
                  <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                )}
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-4 flex items-center">
                <CheckCircle className="h-5 w-5 mr-2" />
                <span>{success}</span>
              </div>
            )}

            {/* Processing Info Alert */}
            {processingInfo && processingInfo.hasProcessing && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                <div className="flex items-center">
                  <Hourglass className="h-5 w-5 text-blue-600 mr-2" />
                  <div>
                    <h4 className="font-semibold text-blue-900">
                      Sedang Ada Pembayaran Diproses
                    </h4>
                    <p className="text-blue-700 text-sm">
                      {processingInfo.processingCount} pasien sedang melakukan
                      pembayaran. Slot akan terbuka dalam 15 menit jika
                      pembayaran tidak dilakukan.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleBooking} className="space-y-6">
              {/* Doctor Selection with Custom Dropdown */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">
                  Pilih Dokter *
                </label>

                {/* Custom Dropdown */}
                <div className="relative">
                  <button
                    ref={buttonRef}
                    type="button"
                    onClick={toggleDropdown}
                    disabled={loading}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 flex items-center justify-between bg-white hover:border-gray-400 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <span
                      className={
                        selectedDoctor ? "text-gray-900" : "text-gray-500"
                      }
                    >
                      {selectedDoctor
                        ? `${getSelectedDoctor()?.name} - ${
                            getSelectedDoctor()?.specializationLabel
                          }`
                        : "Pilih Dokter"}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${
                        isDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu - FORCE BELOW */}
                  {isDropdownOpen && (
                    <div
                      ref={dropdownRef}
                      className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-xl shadow-lg z-50 max-h-80 overflow-hidden"
                      style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        right: 0,
                        zIndex: 9999,
                      }}
                    >
                      {/* Search Input */}
                      <div className="p-3 border-b border-gray-200 bg-white">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Cari dokter atau spesialisasi..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                            autoFocus
                          />
                        </div>
                      </div>

                      {/* Options List */}
                      <div className="max-h-60 overflow-y-auto bg-white">
                        {filteredDoctors.length > 0 ? (
                          filteredDoctors.map((doctor) => (
                            <button
                              key={doctor._id}
                              type="button"
                              onClick={() => handleDoctorSelect(doctor._id)}
                              className={`w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors duration-150 border-b border-gray-100 last:border-b-0 ${
                                selectedDoctor === doctor._id
                                  ? "bg-blue-50 border-r-2 border-blue-500"
                                  : ""
                              }`}
                            >
                              <div className="font-medium text-gray-900">
                                {doctor.name}
                              </div>
                              <div className="text-sm text-gray-600 mt-1">
                                {doctor.specializationLabel}
                              </div>
                              <div className="text-xs text-gray-500 mt-1 flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {doctor.poli}
                              </div>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-center text-gray-500 bg-white">
                            Tidak ada dokter ditemukan
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Doctor Info */}
              {selectedDoctor && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-blue-600 p-2 rounded-lg">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {getSelectedDoctor()?.name}
                      </h4>
                      <p className="text-blue-600 font-medium">
                        {getSelectedDoctor()?.specializationLabel}
                      </p>
                      <p className="text-gray-600 text-sm mt-1 flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {getSelectedDoctor()?.poli}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Schedule Selection */}
              {selectedDoctor && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Pilih Jadwal yang Tersedia *
                    {scheduleLoading && (
                      <span className="ml-2 text-blue-600 text-sm">
                        Memuat jadwal...
                      </span>
                    )}
                  </label>

                  {scheduleLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    </div>
                  ) : schedules.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {schedules.map((schedule) => (
                        <div
                          key={schedule._id}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-300 ${
                            selectedSchedule === schedule._id
                              ? "border-blue-500 bg-blue-50 ring-4 ring-blue-100 transform scale-105"
                              : schedule.isAvailable
                              ? "border-gray-300 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md"
                              : "border-gray-200 bg-gray-100 opacity-60 cursor-not-allowed"
                          } ${
                            !schedule.isAvailable ? "cursor-not-allowed" : ""
                          }`}
                          onClick={() => {
                            if (schedule.isAvailable) {
                              setSelectedSchedule(schedule._id)
                            }
                          }}
                        >
                          <div className="flex items-center space-x-2 text-sm mb-2">
                            <Calendar className="h-4 w-4 text-blue-600" />
                            <span className="font-semibold text-gray-900">
                              {formatDate(schedule.date)}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm mb-3">
                            <Clock className="h-4 w-4 text-green-600" />
                            <span className="text-gray-700">
                              {schedule.startTime} - {schedule.endTime}
                            </span>
                          </div>

                          {/* Processing Info */}
                          {schedule.hasProcessing && (
                            <div className="mb-3 bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                              <div className="flex items-center text-yellow-800">
                                <Hourglass className="h-3 w-3 mr-1" />
                                <span className="text-xs font-medium">
                                  {schedule.processingMessage}
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Capacity Info */}
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4 text-gray-500" />
                              <span
                                className={`text-sm font-medium ${getCapacityColor(
                                  schedule.remainingCapacity
                                )}`}
                              >
                                {schedule.remainingCapacity} slot tersisa
                              </span>
                            </div>
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getCapacityBadgeColor(
                                schedule.remainingCapacity
                              )}`}
                            >
                              {getCapacityIcon(schedule.remainingCapacity)}
                              <span className="ml-1">
                                {getCapacityText(schedule.remainingCapacity)}
                              </span>
                            </span>
                          </div>

                          {/* Progress Bar */}
                          <div className="mt-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="h-2 rounded-full transition-all duration-500"
                                style={{
                                  width: `${schedule.capacityPercentage}%`,
                                  backgroundColor:
                                    schedule.remainingCapacity <= 0
                                      ? "#ef4444"
                                      : schedule.remainingCapacity <= 3
                                      ? "#ef4444"
                                      : schedule.remainingCapacity <= 7
                                      ? "#eab308"
                                      : "#16a34a",
                                }}
                              ></div>
                            </div>
                            <div className="flex justify-between text-xs text-gray-500 mt-1">
                              <span>
                                {schedule.totalBooked}/15 terisi
                                {schedule.processingBookings > 0 && (
                                  <span className="text-yellow-600">
                                    ({schedule.processingBookings} proses bayar)
                                  </span>
                                )}
                              </span>
                              <span>{schedule.capacityPercentage}%</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
                      <Calendar className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
                      <p className="text-yellow-700 font-medium">
                        Tidak ada jadwal tersedia untuk dokter ini
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Info */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex items-center space-x-2 text-yellow-800 mb-2">
                  <Clock className="h-5 w-5" />
                  <span className="font-semibold">
                    Batas Waktu Pembayaran: 15 Menit
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-yellow-800 mb-2">
                  <DollarSign className="h-5 w-5" />
                  <span className="font-semibold">
                    Biaya Administrasi: Rp 150.000
                  </span>
                </div>
                <p className="text-sm text-yellow-700">
                  Jika pembayaran tidak dilakukan dalam 15 menit, booking akan
                  dibatalkan otomatis dan slot terbuka untuk pasien lain
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !selectedDoctor || !selectedSchedule}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Memproses Booking...
                  </>
                ) : (
                  "Booking Sekarang"
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Information Sidebar */}
        <div className="space-y-6">
          {/* Booking Steps */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-xs">1</span>
              </span>
              Cara Booking
            </h3>
            <div className="space-y-4">
              {[
                { step: 1, text: "Pilih dokter spesialis" },
                { step: 2, text: "Pilih tanggal dan jam yang tersedia" },
                { step: 3, text: "Konfirmasi booking" },
                { step: 4, text: "Bayar dalam 15 menit" },
              ].map((item) => (
                <div key={item.step} className="flex items-start space-x-3">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                    {item.step}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* System Info */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-xs">2</span>
              </span>
              Sistem 15 Menit
            </h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Booking hold: 15 menit</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Auto-cancel jika belum bayar</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Slot otomatis terbuka</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Tidak bisa double booking</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Real-time capacity tracking</span>
              </div>
            </div>
          </div>

          {/* Capacity Info */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-5 h-5 bg-orange-600 rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-xs">3</span>
              </span>
              Info Kapasitas
            </h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Tersedia (≥ 8 slot)</span>
              </div>
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-yellow-500" />
                <span>Terbatas (4-7 slot)</span>
              </div>
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span>Hampir Penuh (≤ 3 slot)</span>
              </div>
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span>Penuh (0 slot)</span>
              </div>
              <div className="flex items-center space-x-2 mt-2">
                <Hourglass className="h-4 w-4 text-blue-500" />
                <span>Proses Pembayaran</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global CSS Fix */}
      <style jsx>{`
        /* Force dropdown to open below */
        .relative > .absolute {
          position: absolute !important;
          top: 100% !important;
          left: 0 !important;
          right: 0 !important;
          z-index: 9999 !important;
        }
      `}</style>
    </div>
  )
}

export default BookingForm
