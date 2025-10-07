"use client"

import { useState, useEffect } from "react"
import { Check, ChevronDown, Calendar, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { storage, type ServiceOrder, type ServiceOrderDetail, type Product } from "@/lib/storage"

interface OrderSelectorProps {
  supplier: string
  deliveryDate: string
  onProductSelect: (product: Product, maxQuantity: number, orderDetailId: string) => void
}

interface OrderWithDetails extends ServiceOrder {
  details: ServiceOrderDetail[]
}

export function OrderSelector({ supplier, deliveryDate, onProductSelect }: OrderSelectorProps) {
  const [orders, setOrders] = useState<OrderWithDetails[]>([])
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set())
  const [dateFilter, setDateFilter] = useState("all") // "all", "before", "same", "after"

  useEffect(() => {
    if (!supplier) {
      setOrders([])
      return
    }

    const allOrders = storage.getServiceOrders()
    const allDetails = storage.getServiceOrderDetails()

    // Filtrar órdenes del proveedor que tengan productos pendientes
    let supplierOrders = allOrders
      .filter((order) => order.supplier === supplier && order.status !== "COMPLETED")
      .map((order) => ({
        ...order,
        details: allDetails.filter((detail) => detail.service_order_id === order.id && detail.quantity_pending > 0),
      }))
      .filter((order) => order.details.length > 0)

    // Aplicar filtro de fecha si se ha seleccionado una fecha de entrega
    if (deliveryDate && dateFilter !== "all") {
      const deliveryDateTime = new Date(deliveryDate).getTime()

      supplierOrders = supplierOrders.filter((order) => {
        const orderDateTime = new Date(order.order_date).getTime()

        switch (dateFilter) {
          case "before":
            return orderDateTime <= deliveryDateTime
          case "same":
            return new Date(order.order_date).toDateString() === new Date(deliveryDate).toDateString()
          case "after":
            return orderDateTime >= deliveryDateTime
          default:
            return true
        }
      })
    }

    // Ordenar por fecha de orden (más antiguas primero para FIFO)
    supplierOrders.sort((a, b) => new Date(a.order_date).getTime() - new Date(b.order_date).getTime())

    setOrders(supplierOrders)
  }, [supplier, deliveryDate, dateFilter])

  const handleProductSelect = (detail: ServiceOrderDetail, quantity: number) => {
    if (quantity <= 0 || quantity > detail.quantity_pending) return

    const productKey = `${detail.service_order_id}_${detail.product.code}`
    setSelectedProducts((prev) => new Set(prev).add(productKey))

    onProductSelect(detail.product, quantity, detail.id)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PARTIAL":
        return "bg-yellow-500"
      case "PENDING":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "PARTIAL":
        return "Parcial"
      case "PENDING":
        return "Pendiente"
      default:
        return status
    }
  }

  const getDateFilterText = () => {
    switch (dateFilter) {
      case "before":
        return "Hasta la fecha de entrega"
      case "same":
        return "Misma fecha de entrega"
      case "after":
        return "Desde la fecha de entrega"
      default:
        return "Todas las fechas"
    }
  }

  if (!supplier) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          Selecciona un proveedor para ver las órdenes pendientes
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Órdenes Pendientes - {supplier}</h3>
        {deliveryDate && (
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="text-sm border rounded px-2 py-1"
            >
              <option value="all">Todas las fechas</option>
              <option value="before">Hasta {new Date(deliveryDate).toLocaleDateString()}</option>
              <option value="same">Solo {new Date(deliveryDate).toLocaleDateString()}</option>
              <option value="after">Desde {new Date(deliveryDate).toLocaleDateString()}</option>
            </select>
          </div>
        )}
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-500">
            {deliveryDate && dateFilter !== "all"
              ? `No hay órdenes pendientes para "${supplier}" ${getDateFilterText().toLowerCase()}`
              : `No hay órdenes pendientes para el proveedor "${supplier}"`}
          </CardContent>
        </Card>
      ) : (
        orders.map((order) => (
          <Collapsible key={order.id}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-gray-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        {order.order_number}
                        <span className="text-sm font-normal text-blue-600">OP: {order.op}</span>
                      </CardTitle>
                      <div className="text-sm text-gray-500 flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        {new Date(order.order_date).toLocaleDateString()} • {order.details.length} productos pendientes
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(order.status)}>{getStatusText(order.status)}</Badge>
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {order.details.map((detail) => (
                      <ProductSelector
                        key={detail.id}
                        detail={detail}
                        onSelect={handleProductSelect}
                        isSelected={selectedProducts.has(`${detail.service_order_id}_${detail.product.code}`)}
                      />
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        ))
      )}
    </div>
  )
}

interface ProductSelectorProps {
  detail: ServiceOrderDetail
  onSelect: (detail: ServiceOrderDetail, quantity: number) => void
  isSelected: boolean
}

function ProductSelector({ detail, onSelect, isSelected }: ProductSelectorProps) {
  const [quantity, setQuantity] = useState(detail.quantity_pending)

  const handleSelect = () => {
    onSelect(detail, quantity)
  }

  return (
    <div className={`p-3 border rounded-lg ${isSelected ? "bg-green-50 border-green-200" : "hover:bg-gray-50"}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">{detail.product.code}</span>
            {isSelected && <Check className="h-4 w-4 text-green-600" />}
          </div>
          <div className="text-sm text-gray-600">{detail.product.name}</div>
          {detail.product.description && <div className="text-xs text-gray-400">{detail.product.description}</div>}
          <div className="text-xs text-blue-600 mt-1">Pendiente: {detail.quantity_pending}</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <Label htmlFor={`qty-${detail.id}`} className="text-xs">
              Cantidad a entregar
            </Label>
            <Input
              id={`qty-${detail.id}`}
              type="number"
              min="1"
              max={detail.quantity_pending}
              value={quantity}
              onChange={(e) => setQuantity(Number.parseFloat(e.target.value) || 0)}
              className="w-20 text-center"
              disabled={isSelected}
            />
          </div>
          <Button onClick={handleSelect} disabled={isSelected || quantity <= 0 || quantity > detail.quantity_pending}>
            {isSelected ? "Agregado" : "Agregar"}
          </Button>
        </div>
      </div>
    </div>
  )
}
