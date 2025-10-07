"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, CheckCircle, AlertCircle, Clock, Package, TrendingUp } from "lucide-react"
import { storage } from "@/lib/storage"

export function StatisticsDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    completed: 0,
    partial: 0,
    pending: 0,
    exitNotes: 0,
    completionRate: 0,
  })

  useEffect(() => {
    const orders = storage.getServiceOrders()
    const deliveryNotes = storage.getDeliveryNotes()

    const completed = orders.filter((o) => o.status === "COMPLETED").length
    const partial = orders.filter((o) => o.status === "PARTIAL").length
    const pending = orders.filter((o) => o.status === "PENDING").length
    const total = orders.length

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

    setStats({
      totalOrders: total,
      completed,
      partial,
      pending,
      exitNotes: deliveryNotes.length,
      completionRate,
    })
  }, [])

  const statCards = [
    {
      title: "Total de Órdenes",
      value: stats.totalOrders,
      icon: FileText,
      bgColor: "bg-blue-500",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Completadas",
      value: stats.completed,
      icon: CheckCircle,
      bgColor: "bg-green-500",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Parciales",
      value: stats.partial,
      icon: AlertCircle,
      bgColor: "bg-orange-500",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
    },
    {
      title: "Pendientes",
      value: stats.pending,
      icon: Clock,
      bgColor: "bg-red-500",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
    {
      title: "Notas de Salida",
      value: stats.exitNotes,
      icon: Package,
      bgColor: "bg-purple-500",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "Tasa de Completitud",
      value: `${stats.completionRate}%`,
      icon: TrendingUp,
      bgColor: "bg-blue-600",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Panel de Estadísticas</h2>
        <p className="text-gray-600 mt-1">Análisis y métricas en tiempo real de órdenes de servicio</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card
              key={index}
              className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 font-medium mb-2">{stat.title}</p>
                    <p className="text-4xl font-bold text-gray-800">{stat.value}</p>
                  </div>
                  <div
                    className={`w-16 h-16 ${stat.iconBg} rounded-2xl flex items-center justify-center transition-transform duration-300 hover:scale-110`}
                  >
                    <Icon className={`h-8 w-8 ${stat.iconColor}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800">Distribución por Estado</CardTitle>
            <p className="text-sm text-gray-500">Desglose de órdenes por estado actual</p>
          </CardHeader>
          <CardContent>
            {stats.totalOrders === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p>No hay datos disponibles. Crea órdenes de servicio para ver estadísticas.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg transition-all duration-300 hover:bg-green-100">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-medium text-gray-700">Completadas</span>
                  </div>
                  <span className="text-2xl font-bold text-gray-800">{stats.completed}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg transition-all duration-300 hover:bg-orange-100">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span className="font-medium text-gray-700">Parciales</span>
                  </div>
                  <span className="text-2xl font-bold text-gray-800">{stats.partial}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg transition-all duration-300 hover:bg-red-100">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="font-medium text-gray-700">Pendientes</span>
                  </div>
                  <span className="text-2xl font-bold text-gray-800">{stats.pending}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800">Órdenes por Proveedor</CardTitle>
            <p className="text-sm text-gray-500">Total de órdenes agrupadas por proveedor</p>
          </CardHeader>
          <CardContent>
            {stats.totalOrders === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p>No hay datos disponibles. Crea órdenes de servicio para ver estadísticas.</p>
              </div>
            ) : (
              <ProviderStats />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ProviderStats() {
  const [providerStats, setProviderStats] = useState<{ provider: string; count: number }[]>([])

  useEffect(() => {
    const orders = storage.getServiceOrders()
    const providerMap = new Map<string, number>()

    orders.forEach((order) => {
      const count = providerMap.get(order.supplier) || 0
      providerMap.set(order.supplier, count + 1)
    })

    const stats = Array.from(providerMap.entries())
      .map(([provider, count]) => ({ provider, count }))
      .sort((a, b) => b.count - a.count)

    setProviderStats(stats)
  }, [])

  const colors = ["bg-blue-500", "bg-purple-500", "bg-pink-500", "bg-green-500", "bg-orange-500"]

  return (
    <div className="space-y-3">
      {providerStats.map((stat, index) => (
        <div
          key={stat.provider}
          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg transition-all duration-300 hover:bg-gray-100"
        >
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 ${colors[index % colors.length]} rounded-full`}></div>
            <span className="font-medium text-gray-700">{stat.provider}</span>
          </div>
          <span className="text-2xl font-bold text-gray-800">{stat.count}</span>
        </div>
      ))}
    </div>
  )
}
