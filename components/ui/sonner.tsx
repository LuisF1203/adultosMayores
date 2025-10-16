"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#000000",
          "--normal-border": "#e5e7eb",
          "--border-radius": "8px",
          "--success-bg": "#f0fdf4",
          "--success-text": "#000000",
          "--success-border": "#22c55e",
          "--error-bg": "#fef2f2",
          "--error-text": "#000000",
          "--error-border": "#ef4444",
          "--warning-bg": "#fffbeb",
          "--warning-text": "#000000",
          "--warning-border": "#f59e0b",
          "--info-bg": "#eff6ff",
          "--info-text": "#000000",
          "--info-border": "#3b82f6",
        } as React.CSSProperties
      }
      toastOptions={{
        style: {
          background: "#ffffff",
          color: "#000000",
          border: "1px solid #e5e7eb",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
