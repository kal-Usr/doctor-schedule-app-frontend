// frontend/src/pages/AdminPage.jsx
import React from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import AdminLayout from "../components/admin/AdminLayout"
import AdminDashboard from "../components/admin/AdminDashboard"
import DoctorManagement from "../components/admin/DoctorManagement"
import ScheduleManagement from "../components/admin/ScheduleManagement"
import PatientManagement from "../components/admin/PatientManagement"
import PatientForm from "../components/admin/PatientForm" // ✅ IMPORT INI
import MonitoringView from "../components/admin/MonitoringView"
import ReportsView from "../components/admin/ReportsView"

const AdminPage = () => {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/doctors" element={<DoctorManagement />} />
        <Route path="/schedules" element={<ScheduleManagement />} />

        {/* Patient Management Routes */}
        <Route path="/patients" element={<PatientManagement />} />
        <Route path="/patients/new" element={<PatientForm mode="create" />} />
        <Route
          path="/patients/edit/:id"
          element={<PatientForm mode="edit" />}
        />

        <Route path="/monitoring" element={<MonitoringView />} />
        <Route path="/reports" element={<ReportsView />} />
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </AdminLayout>
  )
}

export default AdminPage
