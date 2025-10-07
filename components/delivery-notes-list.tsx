"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, Edit, Trash2 } from "lucide-react"
import { storage, type ServiceOrder, type DeliveryNote } from "@/lib/storage"
import { auth } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"

interface DeliveryNotesListProps {
  onCreateNew: () => void
  onEdit: (note: DeliveryNote) => void
}

export function DeliveryNotesList({ onCreateNew, onEdit }: DeliveryNotesListProps) {
  const [pendingOrders, setPendingOrders] = useState<ServiceOrder[]>([])
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredOrders, setFilteredOrders] = useState<ServiceOrder[]>([])
  const [filteredNotes, setFilteredNotes] = useState<DeliveryNote[]>([])
  const user = auth.getCurrentUser()
  const { toast } = useToast()

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredOrders(pendingOrders)
      setFilteredNotes(deliveryNotes)
    } else {
      const query = searchQuery.toLowerCase()
      const filteredO = pendingOrders.filter(
        (order) =>
          order.order_number.toLowerCase().includes(query) ||
          order.op.toLowerCase().includes(query) ||
          order.supplier.toLowerCase().includes(query),
      )
      const filteredN = deliveryNotes.filter(
        (note) => note.note_number.toLowerCase().includes(query) || note.supplier.toLowerCase().includes(query),
      )
      setFilteredOrders(filteredO)
      setFilteredNotes(filteredN)
    }
  }, [searchQuery, pendingOrders, deliveryNotes])

  const loadData = () => {
    const orders = storage.getServiceOrders().filter((o) => o.status !== "COMPLETED")
    const notes = storage.getDeliveryNotes()
    notes.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    setPendingOrders(orders)
    setDeliveryNotes(notes)
    setFilteredOrders(orders)
    setFilteredNotes(notes)
  }

  const handleEdit = (note: DeliveryNote) => {
    if (user?.role !== "ADMIN") {
      toast({
        title: "Permiso denegado",
        description: "Solo los administradores pueden editar notas de salida",
        variant: "destructive",
      })
      return
    }
    onEdit(note)
  }

  const handleDelete = (noteId: string) => {
    if (user?.role !== "ADMIN") {
      toast({
        title: "Permiso denegado",
        description: "Solo los administradores pueden eliminar notas de salida",
        variant: "destructive",
      })
      return
    }

    if (confirm("¿Está seguro de que desea eliminar esta nota de salida?")) {
      const allNotes = storage.getDeliveryNotes().filter((n) => n.id !== noteId)
      const allDetails = storage.getDeliveryNoteDetails().filter((d) => d.delivery_note_id !== noteId)

      localStorage.setItem("delivery_notes", JSON.stringify(allNotes))
      localStorage.setItem("delivery_note_details", JSON.stringify(allDetails))

      toast({
        title: "Nota eliminada",
        description: "La nota de salida ha sido eliminada exitosamente",
      })

      loadData()
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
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

  const getNoteProductCount = (noteId: string) => {
    const details = storage.getDeliveryNoteDetails().filter((d) => d.delivery_note_id === noteId)
    return details.length
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Notas de Salida</h2>
          <p className="text-sm md:text-base text-gray-600 mt-1">Gestiona notas de salida y órdenes pendientes</p>
        </div>
        <Button
          onClick={onCreateNew}
          className="w-full sm:w-auto bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg transition-all duration-300 hover:scale-105"
        >
          <Plus className="h-5 w-5 mr-2" />
          Nueva Nota de Salida
        </Button>
      </div>

      <Card className="border-0 shadow-lg">
        <CardContent className="p-4 md:p-6">
          <Tabs defaultValue="pending">
            <TabsList className="mb-6 w-full sm:w-auto">
              <TabsTrigger value="pending" className="flex-1 sm:flex-none">
                Órdenes Pendientes ({filteredOrders.length})
              </TabsTrigger>
              <TabsTrigger value="notes" className="flex-1 sm:flex-none">
                Notas de Salida ({filteredNotes.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">Órdenes Pendientes por Proveedor</h3>
                  <p className="text-xs md:text-sm text-gray-500 mb-4">
                    Órdenes de servicio que necesitan notas de salida
                  </p>
                </div>

                <div className="relative mb-6">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    placeholder="Buscar por número de orden, proveedor o OP..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-12"
                  />
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-sm md:text-base">
                      No se encontraron órdenes pendientes. Todas las órdenes han sido completadas o tienen notas de
                      salida.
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
                                <Button
                                  size="sm"
                                  onClick={onCreateNew}
                                  className="bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm"
                                >
                                  Crear Nota
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="notes">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">Historial de Notas de Salida</h3>
                  <p className="text-xs md:text-sm text-gray-500 mb-4">Todas las notas de salida registradas</p>
                </div>

                <div className="relative mb-6">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    placeholder="Buscar por número de nota o proveedor..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-12"
                  />
                </div>

                {filteredNotes.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-sm md:text-base">No hay notas de salida registradas</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto -mx-4 sm:mx-0">
                    <div className="inline-block min-w-full align-middle">
                      <table className="min-w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm">Número de Nota</th>
                            <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm hidden md:table-cell">
                              Proveedor
                            </th>
                            <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm hidden lg:table-cell">
                              Fecha de Entrega
                            </th>
                            <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm hidden sm:table-cell">
                              Productos
                            </th>
                            <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredNotes.map((note) => (
                            <tr key={note.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                              <td className="py-4 px-4 font-medium text-gray-800 text-sm">{note.note_number}</td>
                              <td className="py-4 px-4 text-gray-600 text-sm hidden md:table-cell">{note.supplier}</td>
                              <td className="py-4 px-4 text-gray-600 text-sm hidden lg:table-cell">
                                {new Date(note.delivery_date).toLocaleDateString()}
                              </td>
                              <td className="py-4 px-4 text-gray-600 text-sm hidden sm:table-cell">
                                {getNoteProductCount(note.id)} productos
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex gap-2">
                                  {user?.role === "ADMIN" ? (
                                    <>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleEdit(note)}
                                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDelete(note.id)}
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
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
