import React, { useState, useEffect } from "react"
import {
  Calendar,
  Clock,
  User,
  MapPin,
  CheckCircle,
  XCircle,
} from "lucide-react"

const ScheduleForm = ({ schedule, doctors, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    doctor: "",
    day: "",
    date: "",
    startTime: "",
    endTime: "",
    isActive: true,
  })

  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]

  // Generate time slots from 08:00 to 16:30 in 30-minute intervals
  const generateTimeSlots = () => {
    const slots = []
    for (let hour = 8; hour <= 16; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 16 && minute === 30) break // Stop at 16:30
        const timeString = `${hour.toString().padStart(2, "0")}:${minute
          .toString()
          .padStart(2, "0")}`
        slots.push(timeString)
      }
    }
    return slots
  }

  const timeSlots = generateTimeSlots()

  useEffect(() => {
    if (schedule) {
      // Format date untuk input type="date"
      let formattedDate = ""
      if (schedule.date) {
        const date = new Date(schedule.date)
        formattedDate = date.toISOString().split("T")[0]
      }

      setFormData({
        doctor: schedule.doctor?._id || schedule.doctor || "",
        day: schedule.day || "",
        date: formattedDate,
        startTime: schedule.startTime || "",
        endTime: schedule.endTime || "",
        isActive: schedule.isActive !== undefined ? schedule.isActive : true,
      })
    }
  }, [schedule])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Auto-set day based on date selection
    if (name === "date" && value) {
      const selectedDate = new Date(value)
      const days = [
        "Minggu",
        "Senin",
        "Selasa",
        "Rabu",
        "Kamis",
        "Jumat",
        "Sabtu",
      ]
      const dayName = days[selectedDate.getDay()]
      setFormData((prev) => ({
        ...prev,
        day: dayName,
      }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Validation
    if (
      !formData.doctor ||
      !formData.day ||
      !formData.date ||
      !formData.startTime ||
      !formData.endTime
    ) {
      alert("Semua field harus diisi")
      return
    }

    if (formData.startTime >= formData.endTime) {
      alert("Waktu selesai harus setelah waktu mulai")
      return
    }

    // Validate date not in the past
    const selectedDate = new Date(formData.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (selectedDate < today) {
      alert("Tanggal tidak boleh di masa lalu")
      return
    }

    onSubmit(formData)
  }

  const getEndTimeOptions = () => {
    if (!formData.startTime) return timeSlots
    const startIndex = timeSlots.indexOf(formData.startTime)
    return startIndex !== -1 ? timeSlots.slice(startIndex + 1) : timeSlots
  }

  const getSelectedDoctor = () => {
    return doctors.find((d) => d._id === formData.doctor)
  }

  // Get min date for date input (today)
  const getMinDate = () => {
    return new Date().toISOString().split("T")[0]
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
        <h2 className="text-xl font-bold text-white">
          {schedule ? "Edit Jadwal Dokter" : "Tambah Jadwal Baru"}
        </h2>
        <p className="text-blue-100 text-sm">
          {schedule
            ? "Perbarui jadwal praktik dokter"
            : "Isi form untuk menambah jadwal baru"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Doctor */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <User className="h-4 w-4 mr-2 text-blue-600" />
              Dokter *
            </label>
            <select
              name="doctor"
              value={formData.doctor}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Pilih Dokter</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} - {doctor.specializationLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Calendar className="h-4 w-4 mr-2 text-green-600" />
              Tanggal *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={getMinDate()}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          {/* Day (Auto-filled based on date) */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Hari *
            </label>
            <input
              type="text"
              name="day"
              value={formData.day}
              readOnly
              className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 text-gray-700 cursor-not-allowed transition-all duration-200"
              placeholder="Akan terisi otomatis berdasarkan tanggal"
            />
            <p className="text-xs text-gray-500">
              Hari akan terisi otomatis berdasarkan tanggal yang dipilih
            </p>
          </div>

          {/* Start Time */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Clock className="h-4 w-4 mr-2 text-orange-600" />
              Waktu Mulai *
            </label>
            <select
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Pilih Waktu Mulai</option>
              {timeSlots.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          {/* End Time */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Clock className="h-4 w-4 mr-2 text-purple-600" />
              Waktu Selesai *
            </label>
            <select
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
              disabled={!formData.startTime}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">Pilih Waktu Selesai</option>
              {getEndTimeOptions().map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
            {!formData.startTime && (
              <p className="text-xs text-gray-500">
                Pilih waktu mulai terlebih dahulu
              </p>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, isActive: e.target.checked }))
            }
            className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition-colors duration-200"
          />
          <div>
            <label className="block text-sm font-semibold text-gray-900">
              Jadwal Aktif
            </label>
            <p className="text-sm text-gray-600">
              Dokter dapat menerima appointment jika jadwal aktif
            </p>
          </div>
        </div>

        {/* Selected Schedule Preview */}
        {formData.doctor &&
          formData.date &&
          formData.startTime &&
          formData.endTime && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-2xl border border-blue-200">
              <h3 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
                <CheckCircle className="h-4 w-4 mr-2" />
                Preview Jadwal:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-blue-600" />
                    <span className="font-semibold text-gray-900">Dokter:</span>
                    <span className="text-gray-700">
                      {getSelectedDoctor()?.name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-green-600" />
                    <span className="font-semibold text-gray-900">
                      Spesialisasi:
                    </span>
                    <span className="text-gray-700">
                      {getSelectedDoctor()?.specializationLabel}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-orange-600" />
                    <span className="font-semibold text-gray-900">
                      Hari/Tanggal:
                    </span>
                    <span className="text-gray-700">
                      {formData.day},{" "}
                      {new Date(formData.date).toLocaleDateString("id-ID")}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-purple-600" />
                    <span className="font-semibold text-gray-900">Waktu:</span>
                    <span className="text-gray-700">
                      {formData.startTime} - {formData.endTime}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

        {/* Buttons */}
        <div className="flex gap-3 pt-6 border-t border-gray-200">
          <button
            type="submit"
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
          >
            {schedule ? "Update Jadwal" : "Simpan Jadwal"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 font-semibold"
          >
            Batalkan
          </button>
        </div>
      </form>
    </div>
  )
}

export default ScheduleForm
