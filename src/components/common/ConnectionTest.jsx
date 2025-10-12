// frontend/src/components/common/ConnectionTest.jsx
import React, { useState, useEffect } from "react"
import { authAPI } from "../../services/api"
import { Wifi, WifiOff, CheckCircle, XCircle, RefreshCw } from "lucide-react"

const ConnectionTest = () => {
  const [connectionStatus, setConnectionStatus] = useState("testing")
  const [lastChecked, setLastChecked] = useState(null)
  const [loading, setLoading] = useState(false)

  const testConnection = async () => {
    setLoading(true)
    try {
      const result = await authAPI.testConnection()
      setConnectionStatus(result.success ? "connected" : "failed")
      setLastChecked(new Date())
    } catch (error) {
      setConnectionStatus("failed")
      setLastChecked(new Date())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    testConnection()
  }, [])

  const getStatusInfo = () => {
    switch (connectionStatus) {
      case "connected":
        return {
          icon: CheckCircle,
          color: "text-green-600",
          bgColor: "bg-green-50",
          borderColor: "border-green-200",
          text: "Connected to backend",
        }
      case "failed":
        return {
          icon: XCircle,
          color: "text-red-600",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
          text: "Cannot connect to backend",
        }
      default:
        return {
          icon: Wifi,
          color: "text-yellow-600",
          bgColor: "bg-yellow-50",
          borderColor: "border-yellow-200",
          text: "Testing connection...",
        }
    }
  }

  const statusInfo = getStatusInfo()
  const StatusIcon = statusInfo.icon

  return (
    <div
      className={`p-4 rounded-lg border ${statusInfo.bgColor} ${statusInfo.borderColor} mb-4`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <StatusIcon className={`h-5 w-5 ${statusInfo.color}`} />
          <div>
            <p className={`font-medium ${statusInfo.color}`}>
              {statusInfo.text}
            </p>
            {lastChecked && (
              <p className="text-sm text-gray-500">
                Last checked: {lastChecked.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={testConnection}
          disabled={loading}
          className="flex items-center space-x-2 px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          <span>Test</span>
        </button>
      </div>
    </div>
  )
}

export default ConnectionTest
