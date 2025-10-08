import React from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import AdminLayout from "../components/admin/AdminLayout"
import AdminDashboard from "../components/admin/AdminDashboard"
import DoctorManagement from "../components/admin/DoctorManagement" 
import ScheduleManagement from "../components/admin/ScheduleManagement"
import PatientManagement from "../components/admin/PatientManagement"
import MonitoringView from "../components/admin/MonitoringView"
import ReportsView from "../components/admin/ReportsView"

const AdminPage = () => {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/doctors" element={<DoctorManagement />} />
        <Route path="/schedules" element={<ScheduleManagement />} />
        <Route path="/patients" element={<PatientManagement />} />
        <Route path="/monitoring" element={<MonitoringView />} />
        <Route path="/reports" element={<ReportsView />} />
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </AdminLayout>
  )
}

export default AdminPage
