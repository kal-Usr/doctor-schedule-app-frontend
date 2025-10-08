import React, { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  Hospital,
  User,
  Calendar,
  Clock,
  Users,
  Search,
  Filter,
  MapPin,
  Star,
  Phone,
  Mail,
  ArrowRight,
  Award,
  Heart,
  Sparkles,
  Zap,
  ShieldCheck,
  CalendarDays,
  Stethoscope,
  Brain,
  Eye,
  HeartPulse,
  Baby,
  Bone,
  X,
} from "lucide-react"
import { doctorAPI, scheduleAPI } from "../services/api"

const LandingPage = () => {
  const [doctors, setDoctors] = useState([])
  const [schedules, setSchedules] = useState([])
  const [filteredSchedules, setFilteredSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialization, setSelectedSpecialization] = useState("")
  const [selectedDate, setSelectedDate] = useState("")
  const [availableSpecializations, setAvailableSpecializations] = useState([])
  const [activeTab, setActiveTab] = useState("schedules")
  const [showFilters, setShowFilters] = useState(false)

  const specializationIcons = {
    umum: Stethoscope,
    anak: Baby,
    gigi: Users,
    jantung: HeartPulse,
    kulit: Sparkles,
    mata: Eye,
    bedah: Bone,
    tulang: Bone,
    obgyn: Heart,
    saraf: Brain,
  }

  useEffect(() => {
    loadDoctorsAndSchedules()
  }, [])

  useEffect(() => {
    filterSchedules()
  }, [schedules, searchTerm, selectedSpecialization, selectedDate])

  const loadDoctorsAndSchedules = async () => {
    try {
      setLoading(true)
      const doctorsResponse = await doctorAPI.getAll()
      const doctorsData = doctorsResponse.data.data || doctorsResponse.data
      setDoctors(doctorsData)

      const specializations = [
        ...new Set(doctorsData.map((doctor) => doctor.specializationLabel)),
      ]
      setAvailableSpecializations(specializations)

      const schedulesResponse = await scheduleAPI.getAll()
      const schedulesData =
        schedulesResponse.data.data || schedulesResponse.data

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const activeSchedules = schedulesData.filter((schedule) => {
        const scheduleDate = new Date(schedule.date)
        return schedule.isActive && scheduleDate >= today
      })

      setSchedules(activeSchedules)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterSchedules = () => {
    let filtered = schedules

    if (searchTerm) {
      filtered = filtered.filter((schedule) => {
        const doctorName = schedule.doctor?.name?.toLowerCase() || ""
        const specialization =
          schedule.doctor?.specializationLabel?.toLowerCase() || ""
        return (
          doctorName.includes(searchTerm.toLowerCase()) ||
          specialization.includes(searchTerm.toLowerCase())
        )
      })
    }

    if (selectedSpecialization) {
      filtered = filtered.filter(
        (schedule) =>
          schedule.doctor?.specializationLabel === selectedSpecialization
      )
    }

    if (selectedDate) {
      filtered = filtered.filter((schedule) => {
        const scheduleDate = new Date(schedule.date).toISOString().split("T")[0]
        return scheduleDate === selectedDate
      })
    }

    setFilteredSchedules(filtered)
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

  const formatTime = (timeString) => {
    return timeString
  }

  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0]
  }

  const getNextWeekDate = () => {
    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 7)
    return nextWeek.toISOString().split("T")[0]
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedSpecialization("")
    setSelectedDate("")
    setShowFilters(false)
  }

  const getSpecializationIcon = (specialization) => {
    const specKey = specialization?.toLowerCase()
    const IconComponent = specializationIcons[specKey] || Stethoscope
    return <IconComponent className="h-4 w-4" />
  }

  const stats = [
    { number: "50+", label: "Dokter Spesialis", icon: Users },
    { number: "10+", label: "Spesialisasi", icon: Award },
    { number: "24/7", label: "Layanan", icon: Clock },
    { number: "10K+", label: "Pasien Puas", icon: Heart },
  ]

  const features = [
    {
      icon: Zap,
      title: "Booking Instan",
      description:
        "Booking janji temu dengan dokter pilihan dalam hitungan menit",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: ShieldCheck,
      title: "Terjamin & Aman",
      description:
        "Data pasien terjamin keamanannya dengan sistem enkripsi terbaik",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: CalendarDays,
      title: "Jadwal Real-time",
      description: "Pantau ketersediaan jadwal dokter secara real-time",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: Sparkles,
      title: "Pengalaman Terbaik",
      description: "Interface modern dan user-friendly untuk kenyamanan pasien",
      color: "from-orange-500 to-red-500",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-1.5 rounded-xl">
                <Hospital className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  MedCare+
                </h1>
              </div>
            </div>
            <Link
              to="/login"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200"
            >
              Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium mb-4">
                <Sparkles className="h-3 w-3" />
                <span>Platform Healthcare Terdepan</span>
              </div>

              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-4 leading-tight">
                Kesehatan
                <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Tanpa Batas
                </span>
              </h1>

              <p className="text-lg text-gray-600 mb-6 max-w-xl leading-relaxed">
                Temukan dokter spesialis terbaik, booking janji temu dengan
                mudah, dan dapatkan pelayanan kesehatan premium di MedCare+.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <span>Mulai Sekarang</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {/* <Link
                  to="#doctors"
                  className="border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:border-blue-500 hover:text-blue-600 transition-all duration-200"
                >
                  Lihat Dokter
                </Link> */}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center lg:text-left">
                    <div className="flex items-center justify-center lg:justify-start space-x-1 text-gray-600 mb-1">
                      <stat.icon className="h-3 w-3" />
                      <p className="text-xs font-medium">{stat.label}</p>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {stat.number}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/20">
                <div className="grid grid-cols-2 gap-4">
                  {features.map((feature, index) => (
                    <div
                      key={index}
                      className="text-center p-4 rounded-xl bg-gradient-to-br from-white to-blue-50/50 border border-blue-100/50 hover:shadow-md transition-all duration-200"
                    >
                      <div
                        className={`bg-gradient-to-r ${feature.color} w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3`}
                      >
                        <feature.icon className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Doctors & Schedules Section */}
      <section id="doctors" className="py-12 lg:py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Dokter &{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Jadwal Praktik
              </span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Temui tim dokter spesialis profesional kami yang siap memberikan
              pelayanan kesehatan terbaik.
            </p>
          </div>

          {/* Filter Section */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
            <div className="flex flex-col gap-4">
              {/* Search and Filter Toggle */}
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Cari dokter atau spesialisasi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50"
                  />
                </div>

                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden px-4 py-3 text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200 flex items-center space-x-2"
                >
                  <Filter className="h-4 w-4" />
                  <span>Filter</span>
                </button>
              </div>

              {/* Filter Options */}
              <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  <select
                    value={selectedSpecialization}
                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                    className="px-3 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50"
                  >
                    <option value="">Semua Spesialisasi</option>
                    {availableSpecializations.map((spec, index) => (
                      <option key={index} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={getTodayDate()}
                    max={getNextWeekDate()}
                    className="px-3 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50"
                  />

                  <button
                    onClick={clearFilters}
                    className="px-4 py-3 text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <X className="h-4 w-4" />
                    <span>Reset Filter</span>
                  </button>
                </div>
              </div>

              {/* Active Filters */}
              <div className="flex flex-wrap gap-2">
                {searchTerm && (
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                    <Search className="h-3 w-3" />
                    <span>"{searchTerm}"</span>
                  </span>
                )}
                {selectedSpecialization && (
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                    {getSpecializationIcon(selectedSpecialization)}
                    <span>{selectedSpecialization}</span>
                  </span>
                )}
                {selectedDate && (
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(selectedDate)}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-6">
            <div className="bg-gray-100 rounded-xl p-1 inline-flex">
              <button
                onClick={() => setActiveTab("schedules")}
                className={`px-6 py-2 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === "schedules"
                    ? "bg-white text-blue-600 shadow-md"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Jadwal Tersedia
              </button>
              <button
                onClick={() => setActiveTab("doctors")}
                className={`px-6 py-2 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === "doctors"
                    ? "bg-white text-blue-600 shadow-md"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Tim Dokter
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          )}

          {/* Schedules Grid */}
          {!loading && activeTab === "schedules" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredSchedules.length > 0 ? (
                filteredSchedules.map((schedule) => (
                  <div
                    key={schedule._id}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
                  >
                    {/* Doctor Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white">
                      <div className="flex items-center space-x-3">
                        {schedule.doctor?.photo ? (
                          <img
                            src={schedule.doctor.photo}
                            alt={schedule.doctor.name}
                            className="w-12 h-12 rounded-xl object-cover border-2 border-white"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center border-2 border-white">
                            <User className="h-6 w-6 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg truncate">
                            {schedule.doctor?.name || "Dokter"}
                          </h3>
                          <p className="text-blue-100 text-sm truncate">
                            {schedule.doctor?.specializationLabel ||
                              "Spesialis"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Schedule Details */}
                    <div className="p-4">
                      <div className="flex items-center space-x-2 text-gray-600 mb-3">
                        <MapPin className="h-4 w-4" />
                        <span className="font-medium text-sm">
                          {schedule.doctor?.poli || "Poli Umum"}
                        </span>
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-3 mb-3 border border-blue-100">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-blue-600" />
                            <span className="font-semibold text-blue-900 text-sm">
                              {formatDate(schedule.date)}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-purple-600" />
                            <span className="font-semibold text-purple-900 text-sm">
                              {formatTime(schedule.startTime)} -{" "}
                              {formatTime(schedule.endTime)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Link
                        to="/login"
                        className="block w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2.5 px-4 rounded-xl font-medium text-center hover:shadow-lg transition-all duration-200 text-sm"
                      >
                        Login untuk Booking
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <div className="bg-gradient-to-r from-blue-100 to-purple-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Calendar className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Tidak ada jadwal tersedia
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || selectedSpecialization || selectedDate
                      ? "Coba ubah filter pencarian Anda"
                      : "Tidak ada jadwal dokter yang tersedia saat ini"}
                  </p>
                  {(searchTerm || selectedSpecialization || selectedDate) && (
                    <button
                      onClick={clearFilters}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                    >
                      Tampilkan Semua Jadwal
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Doctors List */}
          {!loading && activeTab === "doctors" && doctors.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {doctors.map((doctor) => (
                <div
                  key={doctor._id}
                  className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  {/* Doctor Photo */}
                  <div className="h-32 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center relative">
                    {doctor.photo ? (
                      <img
                        src={doctor.photo}
                        alt={doctor.name}
                        className="h-20 w-20 rounded-xl object-cover border-4 border-white shadow-lg"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center border-4 border-white shadow-lg">
                        <User className="h-8 w-8 text-white" />
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-1.5 shadow-md">
                      {getSpecializationIcon(doctor.specialization)}
                    </div>
                  </div>

                  {/* Doctor Info */}
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 text-sm mb-1 truncate">
                      {doctor.name}
                    </h3>
                    <p className="text-blue-600 font-semibold text-xs mb-2">
                      {doctor.specializationLabel}
                    </p>
                    <p className="text-gray-600 text-xs mb-3 flex items-center space-x-1">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{doctor.poli}</span>
                    </p>

                    <div className="space-y-1 text-xs text-gray-500 mb-3">
                      {doctor.education && doctor.education[0] && (
                        <p className="flex items-center space-x-1 truncate">
                          <Award className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">
                            {doctor.education[0]}
                          </span>
                        </p>
                      )}
                    </div>

                    <Link
                      to="/login"
                      className="block w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-3 rounded-xl font-medium text-center hover:shadow-lg transition-all duration-200 text-xs"
                    >
                      Login untuk Konsultasi
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 lg:py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4">
            Siap Memulai Perjalanan
            <span className="block">Kesehatan Anda?</span>
          </h2>
          <p className="text-blue-100 mb-6 max-w-xl mx-auto">
            Bergabung dengan ribuan pasien yang telah merasakan kemudahan
            layanan kesehatan digital dari MedCare+
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <span>Daftar Sekarang</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="border border-white text-white px-6 py-3 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-all duration-200"
            >
              Login ke Akun
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-1.5 rounded-xl">
                  <Hospital className="h-4 w-4 text-white" />
                </div>
                <h3 className="text-lg font-bold">MedCare+</h3>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Platform healthcare terdepan yang menghubungkan pasien dengan
                dokter spesialis terbaik di Indonesia.
              </p>
            </div>

            {["Layanan", "Perusahaan", "Legal"].map((title, index) => (
              <div key={index}>
                <h4 className="font-semibold mb-3 text-sm">{title}</h4>
                <ul className="space-y-2 text-gray-400 text-sm">
                  {[1, 2, 3, 4].map((item) => (
                    <li key={item}>
                      <a
                        href="#"
                        className="hover:text-white transition-colors"
                      >
                        Link {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-800 mt-8 pt-6 text-center text-gray-400 text-sm">
            <p>© 2025 Made in Muhammad Hana Haikal</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
