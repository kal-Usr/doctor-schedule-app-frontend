import React from "react"

const LoadingSpinner = ({ size = "large", className = "" }) => {
  const sizeClasses = {
    small: "w-6 h-6 border-2",
    medium: "w-10 h-10 border-2",
    large: "w-14 h-14 border-[3px]",
  }

  return (
    <div className={`flex items-center justify-center p-6 ${className}`}>
      <div className="relative">
        {/* Main Spinner */}
        <div
          className={`animate-spin rounded-full border-blue-200 ${sizeClasses[size]}`}
        ></div>

        {/* Animated Border */}
        <div
          className={`absolute inset-0 animate-spin rounded-full border-transparent border-t-blue-600 border-r-blue-600 ${sizeClasses[size]}`}
          style={{ animationDuration: "1.5s" }}
        ></div>

        {/* Pulse Effect */}
        <div className="absolute inset-0 rounded-full bg-blue-600/10 animate-ping"></div>
      </div>
    </div>
  )
}

// Variasi dengan teks
export const LoadingSpinnerWithText = ({
  text = "Loading...",
  size = "medium",
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <LoadingSpinner size={size} />
      <p className="text-gray-600 font-medium animate-pulse">{text}</p>
    </div>
  )
}

// Loading spinner inline kecil
export const InlineSpinner = ({ className = "" }) => {
  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
  )
}

export default LoadingSpinner
