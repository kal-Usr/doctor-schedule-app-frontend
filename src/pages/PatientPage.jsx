import React from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import PatientLayout from "../components/patient/PatientLayout"
import PatientDashboard from "../components/patient/PatientDashboard"
import BookingForm from "../components/patient/BookingForm"
import AppointmentList from "../components/patient/AppointmentList"

const PatientPage = () => {
  return (
    <PatientLayout>
      <Routes>
        <Route path="/dashboard" element={<PatientDashboard />} />
        <Route path="/booking" element={<BookingForm />} />
        <Route path="/appointments" element={<AppointmentList />} />
        <Route
          path="/"
          element={<Navigate to="/patient/dashboard" replace />}
        />
      </Routes>
    </PatientLayout>
  )
}

export default PatientPage
