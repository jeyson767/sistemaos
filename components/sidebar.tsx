"use client"

import { Home, FileText, Package, Download, BarChart3, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import Image from "next/image"

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
  onLogout: () => void
}

const menuItems = [
  { id: "dashboard", label: "Inicio", icon: Home },
  { id: "orders", label: "Órdenes", icon: FileText },
  { id: "delivery", label: "Notas de Salida", icon: Package },
  { id: "statistics", label: "Estadísticas", icon: BarChart3 },
  { id: "reports", label: "Reportes", icon: Download },
]

export function Sidebar({ activeTab, onTabChange, onLogout }: SidebarProps) {
  return (
    <div className="w-64 sm:w-72 md:w-64 bg-white border-r border-gray-200 flex flex-col h-screen overflow-y-auto">
      <div className="p-4 md:p-6 border-b border-gray-200 flex-shrink-0">
        <div className="flex flex-col items-center gap-3">
          <div className="w-full max-w-[160px] sm:max-w-[180px]">
            <Image src="/logo.png" alt="EMAPOL S.A.C" width={180} height={60} className="w-full h-auto" priority />
          </div>
          <div className="text-center">
            <h2 className="text-sm sm:text-base md:text-lg font-bold text-gray-800">Sistema de Gestión</h2>
            <p className="text-xs text-gray-500">Órdenes de Servicio</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 md:p-4 space-y-1.5 md:space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <Button
              key={item.id}
              variant="ghost"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full justify-start gap-2 md:gap-3 h-11 md:h-12 text-sm md:text-base text-gray-600 hover:text-gray-900 hover:bg-gray-100",
                isActive &&
                  "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:text-white hover:from-blue-700 hover:to-blue-800",
              )}
            >
              <Icon className="h-4 w-4 md:h-5 md:w-5 flex-shrink-0" />
              <span className="font-medium truncate">{item.label}</span>
            </Button>
          )
        })}
      </nav>

      <div className="p-3 md:p-4 border-t border-gray-200 flex-shrink-0">
        <Button
          variant="ghost"
          onClick={onLogout}
          className="w-full justify-start gap-2 md:gap-3 h-11 md:h-12 text-sm md:text-base text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4 md:h-5 md:w-5 flex-shrink-0" />
          <span className="font-medium">Cerrar Sesión</span>
        </Button>
      </div>
    </div>
  )
}