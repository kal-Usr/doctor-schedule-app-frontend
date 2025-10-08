import React from "react"
import { Edit2, Trash2, Power, User, Mail, Phone, MapPin } from "lucide-react"

const DoctorList = ({ doctors, loading, onEdit, onDelete, onToggleStatus }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data dokter...</p>
        </div>
      </div>
    )
  }

  const specializationColors = {
    umum: "bg-blue-100 text-blue-800 border-blue-200",
    anak: "bg-green-100 text-green-800 border-green-200",
    gigi: "bg-purple-100 text-purple-800 border-purple-200",
    jantung: "bg-red-100 text-red-800 border-red-200",
    kulit: "bg-yellow-100 text-yellow-800 border-yellow-200",
    mata: "bg-indigo-100 text-indigo-800 border-indigo-200",
    bedah: "bg-pink-100 text-pink-800 border-pink-200",
    tulang: "bg-orange-100 text-orange-800 border-orange-200",
    obgyn: "bg-teal-100 text-teal-800 border-teal-200",
  }

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">{doctors.length}</div>
          <div className="text-blue-100 text-sm">Total Dokter</div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">
            {doctors.filter((d) => d.isActive).length}
          </div>
          <div className="text-green-100 text-sm">Dokter Aktif</div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">
            {new Set(doctors.map((d) => d.specialization)).size}
          </div>
          <div className="text-purple-100 text-sm">Spesialisasi</div>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-4 text-white">
          <div className="text-2xl font-bold">
            {doctors.filter((d) => !d.isActive).length}
          </div>
          <div className="text-orange-100 text-sm">Non-Aktif</div>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {doctors.map((doctor) => (
          <div
            key={doctor._id}
            className="bg-white rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  {doctor.photo ? (
                    <img
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-white shadow-md"
                      src={doctor.photo}
                      alt={doctor.name}
                    />
                  ) : (
                    <div className="h-16 w-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-md">
                      {doctor.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 truncate">
                    {doctor.name}
                  </h3>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Mail className="h-3 w-3 mr-1" />
                    {doctor.email}
                  </p>
                </div>
                <span
                  className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${
                    doctor.isActive
                      ? "bg-green-100 text-green-800 border-green-200"
                      : "bg-red-100 text-red-800 border-red-200"
                  }`}
                >
                  {doctor.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            </div>

            {/* Details */}
            <div className="p-6 space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <MapPin className="h-4 w-4 mr-2 text-blue-600" />
                <span className="font-medium">{doctor.poli}</span>
              </div>

              <div className="flex items-center text-sm text-gray-600">
                <Phone className="h-4 w-4 mr-2 text-green-600" />
                <span>{doctor.phone}</span>
              </div>

              <div>
                <span
                  className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${
                    specializationColors[doctor.specialization] ||
                    "bg-gray-100 text-gray-800 border-gray-200"
                  }`}
                >
                  {doctor.specializationLabel}
                </span>
              </div>

              {doctor.description && (
                <p className="text-sm text-gray-600 line-clamp-2">
                  {doctor.description}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="px-6 py-4 bg-gray-50 rounded-b-2xl">
              <div className="flex justify-between items-center">
                <button
                  onClick={() => onToggleStatus(doctor._id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    doctor.isActive
                      ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                      : "bg-green-100 text-green-700 hover:bg-green-200"
                  }`}
                >
                  <Power className="h-4 w-4" />
                  <span>{doctor.isActive ? "Nonaktifkan" : "Aktifkan"}</span>
                </button>

                <div className="flex space-x-2">
                  <button
                    onClick={() => onEdit(doctor)}
                    className="flex items-center space-x-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200"
                  >
                    <Edit2 className="h-4 w-4" />
                    <span className="text-sm font-medium">Edit</span>
                  </button>
                  <button
                    onClick={() => onDelete(doctor._id)}
                    className="flex items-center space-x-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="text-sm font-medium">Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {doctors.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-gray-200">
          <div className="text-gray-400 mb-4">
            <User className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Belum ada data dokter
          </h3>
          <p className="text-gray-600 mb-4">
            Mulai dengan menambahkan dokter pertama Anda
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto"></div>
        </div>
      )}
    </div>
  )
}

export default DoctorList
