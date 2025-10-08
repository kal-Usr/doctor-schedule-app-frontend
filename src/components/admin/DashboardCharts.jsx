import React from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts"

const DashboardCharts = ({ stats }) => {
  // Data untuk chart appointments per hari
  const appointmentData = [
    { name: "Senin", count: 12, fill: "#8884d8" },
    { name: "Selasa", count: 19, fill: "#83a6ed" },
    { name: "Rabu", count: 8, fill: "#8dd1e1" },
    { name: "Kamis", count: 15, fill: "#82ca9d" },
    { name: "Jumat", count: 11, fill: "#a4de6c" },
    { name: "Sabtu", count: 6, fill: "#d0ed57" },
  ]

  // Data untuk distribusi gender
  const genderData = [
    { name: "Laki-laki", value: 65, color: "#0088FE" },
    { name: "Perempuan", value: 35, color: "#00C49F" },
  ]

  // Data untuk trend bulanan
  const monthlyTrend = [
    { month: "Jan", appointments: 45, revenue: 12000000 },
    { month: "Feb", appointments: 52, revenue: 14500000 },
    { month: "Mar", appointments: 48, revenue: 13000000 },
    { month: "Apr", appointments: 61, revenue: 16800000 },
    { month: "Mei", appointments: 55, revenue: 15200000 },
    { month: "Jun", appointments: 58, revenue: 16000000 },
  ]

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Appointments Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Appointment per Hari
          </h3>
          <span className="text-sm text-gray-500">Minggu ini</span>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={appointmentData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280" }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="count"
              name="Jumlah Appointment"
              radius={[4, 4, 0, 0]}
            >
              {appointmentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gender Distribution Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Distribusi Gender Pasien
          </h3>
          <span className="text-sm text-gray-500">Total 100%</span>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={genderData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              outerRadius={100}
              innerRadius={60}
              fill="#8884d8"
              dataKey="value"
              paddingAngle={2}
            >
              {genderData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center space-x-6 mt-4">
          {genderData.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-sm text-gray-600">{entry.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trend Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-lg xl:col-span-2">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Trend Bulanan</h3>
          <span className="text-sm text-gray-500">Jan - Jun 2024</span>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280" }}
            />
            <YAxis
              yAxisId="left"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280" }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280" }}
              tickFormatter={(value) => `Rp${(value / 1000000).toFixed(0)}Jt`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="appointments"
              name="Appointments"
              stroke="#8884d8"
              strokeWidth={3}
              dot={{ fill: "#8884d8", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#8884d8" }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="revenue"
              name="Pendapatan (Rp)"
              stroke="#00C49F"
              strokeWidth={3}
              strokeDasharray="3 3"
              dot={{ fill: "#00C49F", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#00C49F" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default DashboardCharts
