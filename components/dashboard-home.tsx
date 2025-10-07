"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Package, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { storage } from "@/lib/storage"

interface DashboardHomeProps {
  onNavigate: (tab: string) => void
}

export function DashboardHome({ onNavigate }: DashboardHomeProps) {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    partial: 0,
    completed: 0,
    deliveryNotes: 0,
  })

  // 🔹 Usuario real desde login
  const [user, setUser] = useState<{ nombre: string; email: string; categoria: string } | null>(null)

  useEffect(() => {
    // 🔹 Traer usuario desde localStorage
    const storedUser = localStorage.getItem("user")
    if (storedUser) setUser(JSON.parse(storedUser))

    const orders = storage.getServiceOrders()
    const deliveryNotes = storage.getDeliveryNotes()

    setStats({
      total: orders.length,
      pending: orders.filter((o) => o.status === "PENDING").length,
      partial: orders.filter((o) => o.status === "PARTIAL").length,
      completed: orders.filter((o) => o.status === "COMPLETED").length,
      deliveryNotes: deliveryNotes.length,
    })
  }, [])

  const recentOrders = storage
    .getServiceOrders()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium whitespace-nowrap">
            Completada
          </span>
        )
      case "PARTIAL":
        return (
          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium whitespace-nowrap">
            Parcial
          </span>
        )
      case "PENDING":
        return (
          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium whitespace-nowrap">
            Pendiente
          </span>
        )
      default:
        return null
    }
  }

  const getTimeAgo = (date: string) => {
    const now = new Date()
    const past = new Date(date)
    const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "hace menos de 1 hora"
    if (diffInHours < 24) return `hace ${diffInHours} horas`
    const diffInDays = Math.floor(diffInHours / 24)
    return `hace ${diffInDays} día${diffInDays > 1 ? "s" : ""}`
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-xl md:rounded-2xl p-4 sm:p-6 md:p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">
              ¡Bienvenido de nuevo, {user?.nombre || "Usuario"}!
            </h2>
            <p className="text-blue-100 text-sm sm:text-base md:text-lg">
              Tienes acceso completo para gestionar todas las órdenes de servicio y configuraciones del sistema.
            </p>
          </div>
          <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm flex-shrink-0">
            <FileText className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-white" />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-2">
              <div className="text-center sm:text-left">
                <p className="text-xs md:text-sm text-gray-500 font-medium">Órdenes Totales</p>
                <p className="text-2xl sm:text-3xl md:text-3xl font-bold text-gray-800 mt-1 md:mt-2">{stats.total}</p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-2">
              <div className="text-center sm:text-left">
                <p className="text-xs md:text-sm text-gray-500 font-medium">Completadas</p>
                <p className="text-2xl sm:text-3xl md:text-3xl font-bold text-gray-800 mt-1 md:mt-2">
                  {stats.completed}
                </p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-2">
              <div className="text-center sm:text-left">
                <p className="text-xs md:text-sm text-gray-500 font-medium">Parciales</p>
                <p className="text-2xl sm:text-3xl md:text-3xl font-bold text-gray-800 mt-1 md:mt-2">{stats.partial}</p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertCircle className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-2">
              <div className="text-center sm:text-left">
                <p className="text-xs md:text-sm text-gray-500 font-medium">Pendientes</p>
                <p className="text-2xl sm:text-3xl md:text-3xl font-bold text-gray-800 mt-1 md:mt-2">{stats.pending}</p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Recent Activity */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 md:p-6">
            <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-800 mb-2">Actividad Reciente</h3>
            <p className="text-xs md:text-sm text-gray-500 mb-4 md:mb-6">
              Últimas actualizaciones en tus órdenes de servicio
            </p>

            {recentOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm md:text-base">No hay órdenes recientes</p>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 md:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-800 text-sm md:text-base truncate">{order.order_number}</p>
                      <p className="text-xs md:text-sm text-gray-500">{getTimeAgo(order.created_at)}</p>
                    </div>
                    <div className="flex-shrink-0">{getStatusBadge(order.status)}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 md:p-6">
            <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-800 mb-2">Acciones Rápidas</h3>
            <p className="text-xs md:text-sm text-gray-500 mb-4 md:mb-6">Tareas comunes y atajos</p>

            <div className="space-y-3">
              <Button
                onClick={() => onNavigate("orders")}
                className="w-full justify-start gap-3 h-auto py-3 md:py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md transition-all duration-300 hover:scale-105"
              >
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="text-left min-w-0 flex-1">
                  <p className="font-semibold text-sm md:text-base">Crear Orden de Servicio</p>
                  <p className="text-xs text-blue-100 truncate">Agregar una nueva orden de servicio</p>
                </div>
              </Button>

              <Button
                onClick={() => onNavigate("delivery")}
                className="w-full justify-start gap-3 h-auto py-3 md:py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md transition-all duration-300 hover:scale-105"
              >
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Package className="h-5 w-5" />
                </div>
                <div className="text-left min-w-0 flex-1">
                  <p className="font-semibold text-sm md:text-base">Registrar Nota de Salida</p>
                  <p className="text-xs text-green-100 truncate">Crear una nueva nota de salida</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}