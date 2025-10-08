import axios from "axios"

// 🔧 Base URL otomatis diambil dari .env
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
})

// 🛠️ Tambah token otomatis di setiap request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ⚠️ Handle error global (seperti token expired atau server mati)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNREFUSED") {
      console.error(
        "❌ Backend tidak dapat dijangkau. Pastikan server berjalan."
      )
      throw new Error(
        "Tidak dapat terhubung ke server. Pastikan backend berjalan."
      )
    }

    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      localStorage.removeItem("userRole")
      window.location.href = "/login"
    }

    return Promise.reject(error)
  }
)

/* ==================== AUTH API ==================== */
export const authAPI = {
  login: (credentials) => API.post("/auth/login", credentials),
  registerPatient: (patientData) =>
    API.post("/auth/patient/register", patientData),
  getProfile: () => API.get("/auth/profile"),
}

/* ==================== PATIENT API ==================== */
export const patientAPI = {
  getAll: () => API.get("/patients"),
  update: (id, data) => API.put(`/patients/${id}`, data),
  delete: (id) => API.delete(`/patients/${id}`),
}

/* ==================== APPOINTMENT API ==================== */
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
  getAppointmentTimerInfo: (id) => API.get(`/appointments/${id}/timer-info`),
  getScheduleProcessingInfo: (scheduleId) =>
    API.get(`/appointments/schedule/${scheduleId}/processing-info`),
}

/* ==================== ADMIN API ==================== */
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

/* ==================== DOCTOR API ==================== */
export const doctorAPI = {
  getAll: () => API.get("/doctors"),
  getById: (id) => API.get(`/doctors/${id}`),
  create: (data) => API.post("/doctors", data),
  update: (id, data) => API.put(`/doctors/${id}`, data),
  delete: (id) => API.delete(`/doctors/${id}`),
  toggleStatus: (id) => API.patch(`/doctors/${id}/toggle-status`),
  getSchedules: (doctorId) => API.get(`/schedules/doctor/${doctorId}`),
}

/* ==================== SCHEDULE API ==================== */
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
