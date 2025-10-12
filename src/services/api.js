// frontend/src/services/api.js
import axios from "axios"

// Buat instance axios dengan konfigurasi yang lebih robust
const createAPI = () => {
  const API = axios.create({
    baseURL:
      "https://doctor-schedule-app-backend-production.up.railway.app/api",
    timeout: 30000, // Increase timeout to 30 seconds
    withCredentials: true,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  })

  // Request interceptor
  API.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token")
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }

      console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`)
      return config
    },
    (error) => {
      console.error("❌ Request Error:", error)
      return Promise.reject(error)
    }
  )

  // Response interceptor dengan enhanced error handling
  API.interceptors.response.use(
    (response) => {
      console.log(
        `✅ ${response.config.method?.toUpperCase()} ${
          response.config.url
        } - Success`
      )
      return response
    },
    (error) => {
      console.error("❌ API Error:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        message: error.message,
        code: error.code,
      })

      // Handle network errors
      if (error.code === "ECONNABORTED") {
        throw new Error(
          "Request timeout. Please check your internet connection and try again."
        )
      }

      if (error.code === "NETWORK_ERROR" || !error.response) {
        throw new Error(
          "Cannot connect to server. Please make sure the backend is running and try again."
        )
      }

      // Handle HTTP errors
      if (error.response?.status === 401) {
        localStorage.removeItem("token")
        localStorage.removeItem("userRole")
        window.location.href = "/login"
        throw new Error("Session expired. Please login again.")
      }

      if (error.response?.status === 403) {
        throw new Error(
          "Access denied. You don't have permission for this action."
        )
      }

      if (error.response?.status === 404) {
        throw new Error("Resource not found.")
      }

      if (error.response?.status >= 500) {
        throw new Error("Server error. Please try again later.")
      }

      // Use server error message if available
      const serverMessage = error.response?.data?.message
      if (serverMessage) {
        throw new Error(serverMessage)
      }

      throw error
    }
  )

  return API
}

// Create API instance
const API = createAPI()

// Test connection function
export const testConnection = async () => {
  try {
    const response = await API.get("/health", { timeout: 10000 })
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
    }
  }
}

// Auth API
export const authAPI = {
  login: (credentials) => API.post("/auth/login", credentials),
  registerPatient: (patientData) =>
    API.post("/auth/patient/register", patientData),
  getProfile: () => API.get("/auth/profile"),
  testConnection: () => testConnection(),
}

// Patient API
export const patientAPI = {
  getAll: () => API.get("/patients"),
  getById: (id) => API.get(`/patients/${id}`),
  create: (data) => API.post("/patients", data),
  update: (id, data) => API.put(`/patients/${id}`, data),
  delete: (id) => API.delete(`/patients/${id}`),
}

// Appointment API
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
    API.get(`/appointments/${id}/receipt/pdf`, { responseType: "blob" }),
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

// Schedule API
export const scheduleAPI = {
  getAll: () => API.get("/schedules"),
  getByDoctor: (doctorId) => API.get(`/schedules/doctor/${doctorId}`),
  getSchedulesByDoctorWithCapacity: (doctorId) =>
    API.get(`/schedules/doctor/${doctorId}/capacity`),
  getScheduleWithCapacity: (scheduleId) =>
    API.get(`/schedules/${scheduleId}/capacity`),
  getByDay: (day) => API.get(`/schedules/day/${day}`),
  getByDateRange: (startDate, endDate) =>
    API.get("/schedules/date-range", { params: { startDate, endDate } }),
  create: (data) => API.post("/schedules", data),
  update: (id, data) => API.put(`/schedules/${id}`, data),
  delete: (id) => API.delete(`/schedules/${id}`),
  toggleStatus: (id) => API.patch(`/schedules/${id}/toggle-status`),
}

export default API
