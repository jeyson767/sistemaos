"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Download, FileText, Trash2 } from "lucide-react"
import { storage, type ServiceOrder, type ServiceOrderDetail } from "@/lib/storage"
import { reportGenerator } from "@/lib/report-generator"

interface OrderWithDetails extends ServiceOrder {
  details: ServiceOrderDetail[]
}

export function OrdersDashboard() {
  const [orders, setOrders] = useState<OrderWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  const loadOrders = () => {
    setLoading(true)
    const allOrders = storage.getServiceOrders()
    const allDetails = storage.getServiceOrderDetails()

    const ordersWithDetails: OrderWithDetails[] = allOrders.map((order) => ({
      ...order,
      details: allDetails.filter((detail) => detail.service_order_id === order.id),
    }))

    // Ordenar por fecha de creación (más recientes primero)
    ordersWithDetails.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    setOrders(ordersWithDetails)
    setLoading(false)
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-500 hover:bg-green-600"
      case "PARTIAL":
        return "bg-yellow-500 hover:bg-yellow-600"
      case "PENDING":
        return "bg-red-500 hover:bg-red-600"
      default:
        return "bg-gray-500 hover:bg-gray-600"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "Completada"
      case "PARTIAL":
        return "Parcial"
      case "PENDING":
        return "Pendiente"
      default:
        return status
    }
  }

  const calculateProgress = (details: ServiceOrderDetail[]) => {
    const totalOrdered = details.reduce((sum, detail) => sum + detail.quantity_ordered, 0)
    const totalReceived = details.reduce((sum, detail) => sum + detail.quantity_received, 0)
    return totalOrdered > 0 ? (totalReceived / totalOrdered) * 100 : 0
  }

  const clearAllData = () => {
    if (confirm("¿Está seguro de que desea eliminar todos los datos? Esta acción no se puede deshacer.")) {
      storage.clearAll()
      setOrders([])
    }
  }

  if (loading) {
    return <div className="text-center py-8">Cargando órdenes...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Dashboard de Órdenes</h2>
        <div className="flex gap-2">
          <Button onClick={() => reportGenerator.generatePDF()} variant="outline">    
            <FileText className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
          <Button onClick={() => reportGenerator.generateExcel()} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar Excel
          </Button>
          <Button onClick={clearAllData} variant="destructive">
            <Trash2 className="h-4 w-4 mr-2" />
            Limpiar Datos
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-blue-600">{orders.length}</div>
            <div className="text-sm text-gray-500">Total Órdenes</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-600">
              {orders.filter((o) => o.status === "COMPLETED").length}
            </div>
            <div className="text-sm text-gray-500">Completadas</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-yellow-600">
              {orders.filter((o) => o.status === "PARTIAL").length}
            </div>
            <div className="text-sm text-gray-500">Parciales</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-red-600">{orders.filter((o) => o.status === "PENDING").length}</div>
            <div className="text-sm text-gray-500">Pendientes</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-gray-500">No hay órdenes registradas</div>
              <div className="text-sm text-gray-400 mt-2">Crea tu primera orden en la pestaña "Nueva Orden"</div>
            </CardContent>
          </Card>
        ) : (
          orders.map((order) => (
            <Card key={order.id} className={`border-l-4 border-l-${getStatusColor(order.status).split(" ")[0]}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {order.order_number}
                      <span className="text-sm font-normal text-blue-600">OP: {order.op}</span>
                    </CardTitle>
                    <div className="text-sm text-gray-500">
                      {order.supplier} • {new Date(order.order_date).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge className={getStatusColor(order.status)}>{getStatusText(order.status)}</Badge>
                </div>
                <Progress value={calculateProgress(order.details)} className="mt-2" />
                <div className="text-xs text-gray-500">{calculateProgress(order.details).toFixed(1)}% completado</div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {order.details.map((detail) => (
                    <div key={detail.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <span className="font-medium">{detail.product.code}</span>
                        <span className="text-sm text-gray-500 ml-2">{detail.product.name}</span>
                        {detail.product.description && (
                          <div className="text-xs text-gray-400">{detail.product.description}</div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-sm">
                          <span className={detail.quantity_pending > 0 ? "text-red-600" : "text-green-600"}>
                            {detail.quantity_received}
                          </span>
                          <span className="text-gray-500"> / {detail.quantity_ordered}</span>
                        </div>
                        {detail.quantity_pending > 0 && (
                          <div className="text-xs text-red-500">Pendiente: {detail.quantity_pending}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
