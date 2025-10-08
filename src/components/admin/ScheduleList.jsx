import React from "react"
import {
  Edit2,
  Trash2,
  Power,
  Calendar,
  Clock,
  User,
  MapPin,
  AlertCircle,
} from "lucide-react"

const ScheduleList = ({
  schedules,
  loading,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  // Sort by date then by start time
  const sortedSchedules = [...schedules].sort((a, b) => {
    const dateA = new Date(a.date)
    const dateB = new Date(b.date)

    if (dateA.getTime() !== dateB.getTime()) {
      return dateA - dateB
    }
    return a.startTime.localeCompare(b.startTime)
  })

  const dayColors = {
    Senin: "bg-blue-100 text-blue-800 border-blue-200",
    Selasa: "bg-green-100 text-green-800 border-green-200",
    Rabu: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Kamis: "bg-purple-100 text-purple-800 border-purple-200",
    Jumat: "bg-red-100 text-red-800 border-red-200",
    Sabtu: "bg-orange-100 text-orange-800 border-orange-200",
    Minggu: "bg-gray-100 text-gray-800 border-gray-200",
  }

  // Format date untuk display
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  }

  // Cek jika schedule sudah lewat
  const isSchedulePassed = (dateString, timeString) => {
    const scheduleDateTime = new Date(`${dateString}T${timeString}`)
    return scheduleDateTime < new Date()
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data jadwal...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">{schedules.length}</div>
          <div className="text-blue-100 text-sm">Total Jadwal</div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">
            {
              schedules.filter(
                (s) =>
                  s.isActive !== false && !isSchedulePassed(s.date, s.endTime)
              ).length
            }
          </div>
          <div className="text-green-100 text-sm">Jadwal Aktif</div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">
            {
              schedules.filter((s) => isSchedulePassed(s.date, s.endTime))
                .length
            }
          </div>
          <div className="text-purple-100 text-sm">Sudah Lewat</div>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">
            {schedules.filter((s) => s.isActive === false).length}
          </div>
          <div className="text-orange-100 text-sm">Nonaktif</div>
        </div>
      </div>

      {/* Schedules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {sortedSchedules.map((schedule) => {
          const isPassed = isSchedulePassed(schedule.date, schedule.endTime)
          const isActive = schedule.isActive !== false && !isPassed

          return (
            <div
              key={schedule._id}
              className={`bg-white rounded-2xl shadow-lg border transition-all duration-300 transform hover:-translate-y-1 ${
                isPassed
                  ? "border-gray-300 bg-gray-50"
                  : isActive
                  ? "border-green-200 hover:shadow-xl"
                  : "border-red-200 hover:shadow-xl"
              }`}
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                      dayColors[schedule.day] ||
                      "bg-gray-100 text-gray-800 border-gray-200"
                    }`}
                  >
                    {schedule.day}
                  </span>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                      isActive
                        ? "bg-green-100 text-green-800 border-green-200"
                        : "bg-red-100 text-red-800 border-red-200"
                    }`}
                  >
                    {isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {schedule.doctor?.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">
                      {schedule.doctor?.name || "N/A"}
                    </h3>
                    <p className="text-sm text-gray-600 truncate">
                      {schedule.doctor?.specializationLabel ||
                        schedule.doctor?.specialization ||
                        "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="p-6 space-y-3">
                <div className="flex items-center space-x-3 text-sm">
                  <Calendar className="h-4 w-4 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900">
                      {formatDate(schedule.date)}
                    </p>
                    {isPassed && (
                      <p className="text-red-600 text-xs font-medium flex items-center mt-1">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Jadwal sudah lewat
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-sm">
                  <Clock className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="font-semibold text-gray-900">
                    {schedule.startTime} - {schedule.endTime}
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-sm">
                  <MapPin className="h-4 w-4 text-purple-600 flex-shrink-0" />
                  <span className="text-gray-600">
                    {schedule.doctor?.poli || "Poli Umum"}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="px-6 py-4 bg-gray-50 rounded-b-2xl">
                <div className="flex justify-between items-center">
                  {!isPassed && (
                    <button
                      onClick={() => onToggleStatus(schedule._id)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        schedule.isActive !== false
                          ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                          : "bg-green-100 text-green-700 hover:bg-green-200"
                      }`}
                    >
                      <Power className="h-4 w-4" />
                      <span>
                        {schedule.isActive !== false
                          ? "Nonaktifkan"
                          : "Aktifkan"}
                      </span>
                    </button>
                  )}

                  <div className="flex space-x-2">
                    {!isPassed && (
                      <button
                        onClick={() => onEdit(schedule)}
                        className="flex items-center space-x-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200"
                      >
                        <Edit2 className="h-4 w-4" />
                        <span className="text-sm font-medium">Edit</span>
                      </button>
                    )}
                    <button
                      onClick={() => onDelete(schedule._id)}
                      className="flex items-center space-x-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="text-sm font-medium">Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {schedules.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-gray-200">
          <div className="bg-gradient-to-r from-blue-100 to-purple-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Calendar className="h-10 w-10 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Belum ada jadwal dokter
          </h3>
          <p className="text-gray-600 mb-4">
            Mulai dengan menambahkan jadwal pertama Anda
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto"></div>
        </div>
      )}
    </div>
  )
}

export default ScheduleList
