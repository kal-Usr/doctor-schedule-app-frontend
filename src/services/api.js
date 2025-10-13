import axios from "axios"

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL 
  console.log(
    "🔗 Environment VITE_API_BASE_URL:",
    import.meta.env.VITE_API_BASE_URL
  )
  console.log("🔗 Final API Base URL:", API_BASE_URL)

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
})

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  // Log untuk debugging
  console.log(
    `🚀 Making ${config.method?.toUpperCase()} request to: ${config.baseURL}${
      config.url
    }`
  )

  return config
})

// Response interceptor untuk handle errors
API.interceptors.response.use(
  (response) => {
    console.log(`✅ Response received from: ${response.config.url}`)
    return response
  },
  (error) => {
    console.error("❌ API Error:", {
      url: error.config?.baseURL + error.config?.url,
      method: error.config?.method,
      code: error.code,
      message: error.message,
    })

    if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
      throw new Error(`Tidak dapat terhubung ke server: ${API_BASE_URL}`)
    }

    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      localStorage.removeItem("userRole")
      window.location.href = "/login"
    }

    return Promise.reject(error)
  }
)


// Auth API
export const authAPI = {
  login: (credentials) => API.post("/auth/login", credentials),
  registerPatient: (patientData) =>
    API.post("/auth/patient/register", patientData),
  getProfile: () => API.get("/auth/profile"),
}

// Patient API
export const patientAPI = {
  getAll: () => API.get("/patients"),
  getById: (id) => API.get(`/patients/${id}`), // ✅ TAMBAHKAN INI
  create: (data) => API.post("/patients", data), // ✅ TAMBAHKAN INI
  update: (id, data) => API.put(`/patients/${id}`, data),
  delete: (id) => API.delete(`/patients/${id}`),
}

// Appointment API - Update dengan semua function yang diperlukan
export const appointmentAPI = {
  create: (data) => API.post("/appointments", data),
  getMyAppointments: () => API.get("/appointments/my-appointments"),
  createPayment: (id) => API.post(`/appointments/${id}/payment`),
  checkPaymentStatus: (id) => API.get(`/appointments/${id}/payment/status`),
  resetPayment: (id) => API.post(`/appointments/${id}/payment/reset`),
  getAll: () => API.get("/appointments"),
  getToday: () => API.get("/appointments/today"),
  updateStatus: (id, status) =>
    API.put(`/appointments/${id}/status`, { status }),
  getReceipt: (id) => API.get(`/appointments/${id}/receipt`),
  downloadReceiptPDF: (id) =>
    API.get(`/appointments/${id}/receipt/pdf`, {
      responseType: "blob",
    }),
  // ✅ TAMBAHKAN FUNCTION YANG MISSING
  getAppointmentTimerInfo: (id) => API.get(`/appointments/${id}/timer-info`),
  getScheduleProcessingInfo: (scheduleId) =>
    API.get(`/appointments/schedule/${scheduleId}/processing-info`),
}

// Admin API
export const adminAPI = {
  getDashboardStats: () => API.get("/admin/dashboard/stats"),
  getAppointmentReports: (params) =>
    API.get("/admin/reports/appointments", { params }),
  getPatientReports: () => API.get("/admin/reports/patients"),
  getLiveMonitoring: () => API.get("/admin/monitoring/live"),
  exportPDF: () => API.get("/admin/export/appointments/pdf"),
  exportExcel: () => API.get("/admin/export/appointments/excel"),
  exportCSV: () => API.get("/admin/export/appointments/csv"),
}

// Doctor API
export const doctorAPI = {
  getAll: () => API.get("/doctors"),
  getById: (id) => API.get(`/doctors/${id}`),
  create: (data) => API.post("/doctors", data),
  update: (id, data) => API.put(`/doctors/${id}`, data),
  delete: (id) => API.delete(`/doctors/${id}`),
  toggleStatus: (id) => API.patch(`/doctors/${id}/toggle-status`),
  getSchedules: (doctorId) => API.get(`/schedules/doctor/${doctorId}`),
}

// Schedule API - Update dengan function kapasitas
export const scheduleAPI = {
  getAll: () => API.get("/schedules"),
  getByDoctor: (doctorId) => API.get(`/schedules/doctor/${doctorId}`),
  getSchedulesByDoctorWithCapacity: (doctorId) =>
    API.get(`/schedules/doctor/${doctorId}/capacity`),
  getScheduleWithCapacity: (scheduleId) =>
    API.get(`/schedules/${scheduleId}/capacity`),
  getByDay: (day) => API.get(`/schedules/day/${day}`),
  getByDateRange: (startDate, endDate) =>
    API.get("/schedules/date-range", {
      params: { startDate, endDate },
    }),
  create: (data) => API.post("/schedules", data),
  update: (id, data) => API.put(`/schedules/${id}`, data),
  delete: (id) => API.delete(`/schedules/${id}`),
  toggleStatus: (id) => API.patch(`/schedules/${id}/toggle-status`),
}

export default API
