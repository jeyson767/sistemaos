"use client"

import type React from "react"

import { useState } from "react"
import { Trash2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { OrderSelector } from "./order-selector"
import { storage, type Product, type DeliveryNote, type DeliveryNoteDetail } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

interface DeliveryItem {
  id: string
  product: Product
  quantity: number
  orderDetailId: string
}

interface DeliveryNoteFormProps {
  onSuccess: () => void
  editingNote?: DeliveryNote
  editingDetails?: DeliveryNoteDetail[]
}

export function DeliveryNoteForm({ onSuccess, editingNote, editingDetails }: DeliveryNoteFormProps) {
  const [noteNumber, setNoteNumber] = useState(editingNote?.note_number || "")
  const [supplier, setSupplier] = useState(editingNote?.supplier || "")
  const [deliveryDate, setDeliveryDate] = useState(editingNote?.delivery_date || "")
  const [items, setItems] = useState<DeliveryItem[]>(
    editingDetails?.map((d) => ({
      id: d.id,
      product: d.product,
      quantity: d.quantity,
      orderDetailId: d.service_order_detail_id || "",
    })) || [],
  )
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const addItem = (product: Product, quantity: number, orderDetailId: string) => {
    const existingItem = items.find((item) => item.orderDetailId === orderDetailId)
    if (existingItem) {
      toast({
        title: "Producto ya agregado",
        description: "Este producto de esta orden ya está en la nota.",
        variant: "destructive",
      })
      return
    }

    setItems([
      ...items,
      {
        id: Math.random().toString(),
        product,
        quantity,
        orderDetailId,
      },
    ])
  }

  const updateQuantity = (id: string, quantity: number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, quantity } : item)))
  }

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const processDelivery = (deliveryNoteId: string, item: DeliveryItem) => {
    const allDetails = storage.getServiceOrderDetails()
    const detail = allDetails.find((d) => d.id === item.orderDetailId)

    if (!detail) return

    const quantityToDeduct = Math.min(item.quantity, detail.quantity_pending)
    const newQuantityReceived = detail.quantity_received + quantityToDeduct
    const newQuantityPending = detail.quantity_pending - quantityToDeduct

    const updatedDetail = {
      ...detail,
      quantity_received: newQuantityReceived,
      quantity_pending: newQuantityPending,
    }
    storage.saveServiceOrderDetail(updatedDetail)

    const deliveryDetail: DeliveryNoteDetail = {
      id: `${deliveryNoteId}_${detail.id}`,
      delivery_note_id: deliveryNoteId,
      product: item.product,
      quantity: quantityToDeduct,
      service_order_detail_id: detail.id,
    }
    storage.saveDeliveryNoteDetail(deliveryDetail)

    const allOrders = storage.getServiceOrders()
    const orderDetails = allDetails.filter((d) => d.service_order_id === detail.service_order_id)
    const totalPending = orderDetails.reduce((sum, d) => {
      if (d.id === detail.id) return sum + newQuantityPending
      return sum + d.quantity_pending
    }, 0)
    const hasPartial = orderDetails.some((d) => {
      if (d.id === detail.id) return newQuantityReceived > 0
      return d.quantity_received > 0
    })

    let newStatus: "PENDING" | "PARTIAL" | "COMPLETED" = "PENDING"
    if (totalPending === 0) {
      newStatus = "COMPLETED"
    } else if (hasPartial) {
      newStatus = "PARTIAL"
    }

    const order = allOrders.find((o) => o.id === detail.service_order_id)
    if (order) {
      const updatedOrder = {
        ...order,
        status: newStatus,
        updated_at: new Date().toISOString(),
      }
      storage.saveServiceOrder(updatedOrder)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Debe agregar al menos un producto a la nota",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const deliveryNoteId = editingNote?.id || Date.now().toString()

      const deliveryNote: DeliveryNote = {
        id: deliveryNoteId,
        note_number: noteNumber,
        supplier,
        delivery_date: deliveryDate,
        created_at: editingNote?.created_at || new Date().toISOString(),
      }

      storage.saveDeliveryNote(deliveryNote)

      if (editingNote) {
        const allDetails = storage.getDeliveryNoteDetails().filter((d) => d.delivery_note_id !== deliveryNoteId)
        localStorage.setItem("delivery_note_details", JSON.stringify(allDetails))
      }

      items.forEach((item) => {
        processDelivery(deliveryNoteId, item)
      })

      toast({
        title: editingNote ? "Nota actualizada" : "Nota procesada",
        description: `Nota ${noteNumber} ${editingNote ? "actualizada" : "procesada"} exitosamente`,
      })

      setNoteNumber("")
      setSupplier("")
      setDeliveryDate("")
      setItems([])
      onSuccess()
    } catch (error) {
      console.error("Error:", error)
      toast({
        title: "Error",
        description: "No se pudo procesar la nota de salida",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <Card className="border-0 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl md:text-2xl">
                {editingNote ? "Editar Nota de Salida" : "Nueva Nota de Salida"}
              </CardTitle>
              <p className="text-sm text-gray-500">
                {editingNote ? "Modifica los detalles de la nota" : "Completa los datos para crear una nueva nota"}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 md:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="noteNumber" className="text-sm font-semibold text-gray-700">
                  Número de Nota
                </Label>
                <Input
                  id="noteNumber"
                  value={noteNumber}
                  onChange={(e) => setNoteNumber(e.target.value)}
                  required
                  className="h-11 transition-all duration-200 focus:ring-2 focus:ring-green-500"
                  placeholder="NS-001"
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
                  className="h-11 transition-all duration-200 focus:ring-2 focus:ring-green-500"
                  placeholder="Nombre del proveedor"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryDate" className="text-sm font-semibold text-gray-700">
                  Fecha de Entrega
                </Label>
                <Input
                  id="deliveryDate"
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  required
                  className="h-11 transition-all duration-200 focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-700">Seleccionar Productos de Órdenes Pendientes</Label>
              <OrderSelector supplier={supplier} deliveryDate={deliveryDate} onProductSelect={addItem} />
            </div>

            {items.length > 0 && (
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-700">Productos Seleccionados para Entrega</Label>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 border-2 border-green-100 rounded-xl bg-gradient-to-r from-green-50 to-white hover:border-green-200 transition-all duration-200"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-green-600">{item.product.code}</div>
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
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, Number.parseFloat(e.target.value) || 1)}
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
              disabled={loading || items.length === 0}
              className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105"
            >
              {loading ? "Procesando..." : editingNote ? "Actualizar Nota de Salida" : "Procesar Nota de Salida"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
