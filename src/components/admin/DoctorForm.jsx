import React, { useState, useEffect } from "react"
import {
  User,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Briefcase,
  Camera,
} from "lucide-react"

const specializationOptions = [
  { value: "umum", label: "Dokter Umum" },
  { value: "anak", label: "Dokter Anak" },
  { value: "gigi", label: "Dokter Gigi" },
  { value: "jantung", label: "Dokter Jantung" },
  { value: "kulit", label: "Dokter Kulit" },
  { value: "mata", label: "Dokter Mata" },
  { value: "bedah", label: "Dokter Bedah" },
  { value: "tulang", label: "Dokter Tulang" },
  { value: "obgyn", label: "Dokter Kandungan" },
]

const DoctorForm = ({ doctor, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    specialization: "",
    specializationLabel: "",
    poli: "",
    description: "",
    education: [""],
    experience: [""],
    phone: "",
    email: "",
    photo: "",
    isActive: true,
  })

  useEffect(() => {
    if (doctor) {
      setFormData({
        name: doctor.name || "",
        specialization: doctor.specialization || "",
        specializationLabel: doctor.specializationLabel || "",
        poli: doctor.poli || "",
        description: doctor.description || "",
        education: doctor.education || [""],
        experience: doctor.experience || [""],
        phone: doctor.phone || "",
        email: doctor.email || "",
        photo: doctor.photo || "",
        isActive: doctor.isActive !== undefined ? doctor.isActive : true,
      })
    }
  }, [doctor])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Auto-set specialization label
    if (name === "specialization") {
      const selectedSpec = specializationOptions.find(
        (opt) => opt.value === value
      )
      if (selectedSpec) {
        setFormData((prev) => ({
          ...prev,
          specializationLabel: selectedSpec.label,
        }))
      }
    }
  }

  const handleArrayChange = (field, index, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }))
  }

  const addArrayField = (field) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], ""],
    }))
  }

  const removeArrayField = (field, index) => {
    if (formData[field].length > 1) {
      setFormData((prev) => ({
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index),
      }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Filter out empty array items
    const submitData = {
      ...formData,
      education: formData.education.filter((item) => item.trim() !== ""),
      experience: formData.experience.filter((item) => item.trim() !== ""),
    }

    onSubmit(submitData)
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
        <h2 className="text-xl font-bold text-white">
          {doctor ? "Edit Data Dokter" : "Tambah Dokter Baru"}
        </h2>
        <p className="text-blue-100 text-sm">
          {doctor
            ? "Perbarui informasi dokter"
            : "Isi form untuk menambah dokter baru"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <User className="h-4 w-4 mr-2 text-blue-600" />
              Nama Dokter *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="Dr. John Doe, Sp.A"
            />
          </div>

          {/* Specialization */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <MapPin className="h-4 w-4 mr-2 text-green-600" />
              Spesialisasi *
            </label>
            <select
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Pilih Spesialisasi</option>
              {specializationOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Specialization Label */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Label Spesialisasi *
            </label>
            <input
              type="text"
              name="specializationLabel"
              value={formData.specializationLabel}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="Dokter Spesialis Anak"
            />
          </div>

          {/* Poli */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Poli *
            </label>
            <input
              type="text"
              name="poli"
              value={formData.poli}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="Poli Anak - Lantai 2"
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Phone className="h-4 w-4 mr-2 text-orange-600" />
              Telepon *
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="081234567890"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Mail className="h-4 w-4 mr-2 text-purple-600" />
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="dokter@rumahsakit.com"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">
            Deskripsi Profesional *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
            placeholder="Deskripsi tentang dokter, keahlian khusus, dan pengalaman..."
          />
        </div>

        {/* Education */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-semibold text-gray-700">
            <BookOpen className="h-4 w-4 mr-2 text-green-600" />
            Pendidikan *
          </label>
          <div className="space-y-3">
            {formData.education.map((edu, index) => (
              <div key={index} className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={edu}
                    onChange={(e) =>
                      handleArrayChange("education", index, e.target.value)
                    }
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Contoh: S1 Kedokteran - Universitas Indonesia (2010-2016)"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeArrayField("education", index)}
                  className="px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-200 flex items-center"
                  disabled={formData.education.length === 1}
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addArrayField("education")}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200 text-sm font-medium"
          >
            <BookOpen className="h-4 w-4" />
            <span>Tambah Pendidikan</span>
          </button>
        </div>

        {/* Experience */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-semibold text-gray-700">
            <Briefcase className="h-4 w-4 mr-2 text-orange-600" />
            Pengalaman Kerja *
          </label>
          <div className="space-y-3">
            {formData.experience.map((exp, index) => (
              <div key={index} className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={exp}
                    onChange={(e) =>
                      handleArrayChange("experience", index, e.target.value)
                    }
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Contoh: Dokter Umum di RS Cipto Mangunkusumo (2015-2018)"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeArrayField("experience", index)}
                  className="px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-200 flex items-center"
                  disabled={formData.experience.length === 1}
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addArrayField("experience")}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200 text-sm font-medium"
          >
            <Briefcase className="h-4 w-4" />
            <span>Tambah Pengalaman</span>
          </button>
        </div>

        {/* Photo */}
        <div className="space-y-2">
          <label className="flex items-center text-sm font-semibold text-gray-700">
            <Camera className="h-4 w-4 mr-2 text-purple-600" />
            Foto Profil (URL)
          </label>
          <input
            type="url"
            name="photo"
            value={formData.photo}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            placeholder="https://example.com/doctor-photo.jpg"
          />
          {formData.photo && (
            <div className="mt-2">
              <p className="text-sm text-gray-600 mb-2">Preview:</p>
              <img
                src={formData.photo}
                alt="Preview"
                className="w-20 h-20 rounded-lg object-cover border border-gray-300"
                onError={(e) => {
                  e.target.style.display = "none"
                }}
              />
            </div>
          )}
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
              Dokter Aktif
            </label>
            <p className="text-sm text-gray-600">
              Dokter dapat menerima appointment jika aktif
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-6 border-t border-gray-200">
          <button
            type="submit"
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
          >
            {doctor ? "Update Data Dokter" : "Simpan Dokter Baru"}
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

export default DoctorForm
