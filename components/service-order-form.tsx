"use client"

import type React from "react"

import { useState } from "react"
import { Trash2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProductInput } from "./product-input"
import { storage, type Product, type ServiceOrder, type ServiceOrderDetail } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface OrderItem {
  id: string
  product: Product
  quantity: number
}

interface ServiceOrderFormProps {
  onSuccess: () => void
  editingOrder?: ServiceOrder
  editingDetails?: ServiceOrderDetail[]
}

export function ServiceOrderForm({ onSuccess, editingOrder, editingDetails }: ServiceOrderFormProps) {
  const [orderNumber, setOrderNumber] = useState(editingOrder?.order_number || "")
  const [op, setOp] = useState(editingOrder?.op || "")
  const [supplier, setSupplier] = useState(editingOrder?.supplier || "")
  const [orderDate, setOrderDate] = useState(editingOrder?.order_date || "")
  const [items, setItems] = useState<OrderItem[]>(
    editingDetails?.map((d) => ({
      id: d.id,
      product: d.product,
      quantity: d.quantity_ordered,
    })) || [],
  )
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const addItem = (product: Product) => {
    const existingItem = items.find((item) => item.product.code === product.code)
    if (existingItem) {
      toast({
        title: "Producto ya agregado",
        description: "Este producto ya está en la orden. Modifica la cantidad si es necesario.",
        variant: "destructive",
      })
      return
    }

    setItems([
      ...items,
      {
        id: Math.random().toString(),
        product,
        quantity: 1,
      },
    ])
  }

  const updateQuantity = (id: string, quantity: number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, quantity } : item)))
  }

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Debe agregar al menos un producto a la orden",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const orderId = editingOrder?.id || Date.now().toString()
      const now = new Date().toISOString()

      const order: ServiceOrder = {
        id: orderId,
        order_number: orderNumber,
        op,
        supplier,
        order_date: orderDate,
        status: editingOrder?.status || "PENDING",
        created_at: editingOrder?.created_at || now,
        updated_at: now,
      }

      storage.saveServiceOrder(order)

      // Si estamos editando, eliminar detalles antiguos
      if (editingOrder) {
        const allDetails = storage.getServiceOrderDetails().filter((d) => d.service_order_id !== orderId)
        localStorage.setItem("service_order_details", JSON.stringify(allDetails))
      }

      // Crear los detalles de la orden
      items.forEach((item) => {
        const existingDetail = editingDetails?.find((d) => d.product.code === item.product.code)
        const detail: ServiceOrderDetail = {
          id: existingDetail?.id || `${orderId}_${item.product.code}`,
          service_order_id: orderId,
          product: item.product,
          quantity_ordered: item.quantity,
          quantity_received: existingDetail?.quantity_received || 0,
          quantity_pending: item.quantity - (existingDetail?.quantity_received || 0),
        }
        storage.saveServiceOrderDetail(detail)
      })

      toast({
        title: editingOrder ? "Orden actualizada" : "Orden creada",
        description: `Orden ${orderNumber} ${editingOrder ? "actualizada" : "creada"} exitosamente`,
      })

      setOrderNumber("")
      setOp("")
      setSupplier("")
      setOrderDate("")
      setItems([])
      onSuccess()
    } catch (error) {
      console.error("Error:", error)
      toast({
        title: "Error",
        description: "No se pudo procesar la orden de servicio",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <Card className="border-0 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl md:text-2xl">
                {editingOrder ? "Editar Orden de Servicio" : "Nueva Orden de Servicio"}
              </CardTitle>
              <p className="text-sm text-gray-500">
                {editingOrder ? "Modifica los detalles de la orden" : "Completa los datos para crear una nueva orden"}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 md:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="orderNumber" className="text-sm font-semibold text-gray-700">
                  Número de Orden
                </Label>
                <Input
                  id="orderNumber"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  required
                  className="h-11 transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                  placeholder="ORD-001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="op" className="text-sm font-semibold text-gray-700">
                  OP (Orden de Pedido)
                </Label>
                <Input
                  id="op"
                  value={op}
                  onChange={(e) => setOp(e.target.value)}
                  required
                  className="h-11 transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                  placeholder="OP-001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier" className="text-sm font-semibold text-gray-700">
                  Proveedor
                </Label>
                <Input
                  id="supplier"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  required
                  className="h-11 transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                  placeholder="Nombre del proveedor"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orderDate" className="text-sm font-semibold text-gray-700">
                  Fecha de Orden
                </Label>
                <Input
                  id="orderDate"
                  type="date"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  required
                  className="h-11 transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-700">Agregar Productos</Label>
              <ProductInput onAdd={addItem} />
            </div>

            {items.length > 0 && (
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-700">Productos en la Orden</Label>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 border-2 border-gray-100 rounded-xl hover:border-blue-200 transition-all duration-200 bg-gradient-to-r from-gray-50 to-white"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-blue-600">{item.product.code}</div>
                        <div className="text-sm text-gray-600 truncate">{item.product.name}</div>
                        {item.product.description && (
                          <div className="text-xs text-gray-400 truncate">{item.product.description}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="flex-1 sm:flex-none">
                          <Label htmlFor={`qty-${item.id}`} className="text-xs text-gray-500">
                            Cantidad
                          </Label>
                          <Input
                            id={`qty-${item.id}`}
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, Number.parseInt(e.target.value) || 1)}
                            className="w-full sm:w-24 h-10"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 h-10 px-3"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105"
            >
              {loading ? "Procesando..." : editingOrder ? "Actualizar Orden de Servicio" : "Crear Orden de Servicio"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
