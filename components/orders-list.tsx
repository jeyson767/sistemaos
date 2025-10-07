"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Edit, Trash2, FileText } from "lucide-react"
import { storage, type ServiceOrder } from "@/lib/storage"
import { auth } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"

interface OrdersListProps {
  onCreateNew: () => void
  onEdit: (order: ServiceOrder) => void
}

export function OrdersList({ onCreateNew, onEdit }: OrdersListProps) {
  const [orders, setOrders] = useState<ServiceOrder[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredOrders, setFilteredOrders] = useState<ServiceOrder[]>([])
  const user = auth.getCurrentUser()
  const { toast } = useToast()

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredOrders(orders)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = orders.filter(
        (order) =>
          order.order_number.toLowerCase().includes(query) ||
          order.op.toLowerCase().includes(query) ||
          order.supplier.toLowerCase().includes(query),
      )
      setFilteredOrders(filtered)
    }
  }, [searchQuery, orders])

  const loadOrders = () => {
    const allOrders = storage.getServiceOrders()
    allOrders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    setOrders(allOrders)
    setFilteredOrders(allOrders)
  }

  const handleEdit = (order: ServiceOrder) => {
    if (user?.role !== "ADMIN") {
      toast({
        title: "Permiso denegado",
        description: "Solo los administradores pueden editar órdenes",
        variant: "destructive",
      })
      return
    }
    onEdit(order)
  }

  const handleDelete = (orderId: string) => {
    if (user?.role !== "ADMIN") {
      toast({
        title: "Permiso denegado",
        description: "Solo los administradores pueden eliminar órdenes",
        variant: "destructive",
      })
      return
    }

    if (confirm("¿Está seguro de que desea eliminar esta orden?")) {
      const allOrders = storage.getServiceOrders().filter((o) => o.id !== orderId)
      const allDetails = storage.getServiceOrderDetails().filter((d) => d.service_order_id !== orderId)

      localStorage.setItem("service_orders", JSON.stringify(allOrders))
      localStorage.setItem("service_order_details", JSON.stringify(allDetails))

      toast({
        title: "Orden eliminada",
        description: "La orden ha sido eliminada exitosamente",
      })

      loadOrders()
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <Badge className="bg-green-500 hover:bg-green-600">Completada</Badge>
      case "PARTIAL":
        return <Badge className="bg-orange-500 hover:bg-orange-600">Parcial</Badge>
      case "PENDING":
        return <Badge className="bg-red-500 hover:bg-red-600">Pendiente</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getProductCount = (orderId: string) => {
    const details = storage.getServiceOrderDetails().filter((d) => d.service_order_id === orderId)
    return details.length
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Órdenes de Servicio</h2>
          <p className="text-sm md:text-base text-gray-600 mt-1">Gestiona y rastrea todas las órdenes de servicio</p>
        </div>
        <Button
          onClick={onCreateNew}
          className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg transition-all duration-300 hover:scale-105"
        >
          <Plus className="h-5 w-5 mr-2" />
          Nueva Orden de Servicio
        </Button>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl font-bold text-gray-800">Todas las Órdenes de Servicio</CardTitle>
          <p className="text-xs md:text-sm text-gray-500">Ver y gestionar órdenes de servicio en el sistema</p>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Buscar por número de orden, proveedor o OP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-base md:text-lg font-medium">
                {searchQuery
                  ? "No se encontraron órdenes"
                  : "No se encontraron órdenes de servicio. Crea tu primera orden para comenzar."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm">Número de Orden</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm">Número OP</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm hidden md:table-cell">
                        Proveedor
                      </th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm hidden lg:table-cell">
                        Fecha
                      </th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm hidden sm:table-cell">
                        Productos
                      </th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm">Estado</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4 font-medium text-gray-800 text-sm">{order.order_number}</td>
                        <td className="py-4 px-4 text-blue-600 font-medium text-sm">{order.op}</td>
                        <td className="py-4 px-4 text-gray-600 text-sm hidden md:table-cell">{order.supplier}</td>
                        <td className="py-4 px-4 text-gray-600 text-sm hidden lg:table-cell">
                          {new Date(order.order_date).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4 text-gray-600 text-sm hidden sm:table-cell">
                          {getProductCount(order.id)} productos
                        </td>
                        <td className="py-4 px-4">{getStatusBadge(order.status)}</td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            {user?.role === "ADMIN" ? (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(order)}
                                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(order.id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            ) : (
                              <span className="text-xs text-gray-400 italic">Solo lectura</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
