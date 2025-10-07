// Sistema de almacenamiento local sin base de datos
export type Product = {
  id: string
  code: string
  name: string
  description?: string
}

export type ServiceOrder = {
  id: string
  order_number: string
  op: string // Orden de Pedido
  supplier: string
  order_date: string
  status: "PENDING" | "PARTIAL" | "COMPLETED"
  created_at: string
  updated_at: string
}

export type ServiceOrderDetail = {
  id: string
  service_order_id: string
  product: Product
  quantity_ordered: number
  quantity_received: number
  quantity_pending: number
}

export type DeliveryNote = {
  id: string
  note_number: string
  supplier: string
  delivery_date: string
  created_at: string
}

export type DeliveryNoteDetail = {
  id: string
  delivery_note_id: string
  product: Product
  quantity: number
  service_order_detail_id?: string
}

// Nuevo: Usuario
export type User = {
  id: string
  email: string
  nombre: string
  categoria: "admin" | "usuario"
}

// Funciones de almacenamiento local
export const storage = {
  // === Usuarios ===
  getUsers(): User[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("users")
    return data ? JSON.parse(data) : []
  },

  saveUser(user: User) {
    if (typeof window === "undefined") return
    const users = this.getUsers()
    const existingIndex = users.findIndex((u) => u.id === user.id)
    if (existingIndex >= 0) {
      users[existingIndex] = user
    } else {
      users.push(user)
    }
    localStorage.setItem("users", JSON.stringify(users))
  },

  getCurrentUser(): User | null {
    if (typeof window === "undefined") return null
    const data = localStorage.getItem("current_user")
    return data ? JSON.parse(data) : null
  },

  setCurrentUser(user: User) {
    if (typeof window === "undefined") return
    localStorage.setItem("current_user", JSON.stringify(user))
  },

  clearCurrentUser() {
    if (typeof window === "undefined") return
    localStorage.removeItem("current_user")
  },

  // === Órdenes de servicio ===
  getServiceOrders(): ServiceOrder[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("service_orders")
    return data ? JSON.parse(data) : []
  },

  saveServiceOrder(order: ServiceOrder) {
    if (typeof window === "undefined") return
    const orders = this.getServiceOrders()
    const existingIndex = orders.findIndex((o) => o.id === order.id)
    if (existingIndex >= 0) {
      orders[existingIndex] = order
    } else {
      orders.push(order)
    }
    localStorage.setItem("service_orders", JSON.stringify(orders))
  },

  // === Detalles de órdenes ===
  getServiceOrderDetails(): ServiceOrderDetail[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("service_order_details")
    return data ? JSON.parse(data) : []
  },

  saveServiceOrderDetail(detail: ServiceOrderDetail) {
    if (typeof window === "undefined") return
    const details = this.getServiceOrderDetails()
    const existingIndex = details.findIndex((d) => d.id === detail.id)
    if (existingIndex >= 0) {
      details[existingIndex] = detail
    } else {
      details.push(detail)
    }
    localStorage.setItem("service_order_details", JSON.stringify(details))
  },

  // === Notas de salida ===
  getDeliveryNotes(): DeliveryNote[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("delivery_notes")
    return data ? JSON.parse(data) : []
  },

  saveDeliveryNote(note: DeliveryNote) {
    if (typeof window === "undefined") return
    const notes = this.getDeliveryNotes()
    notes.push(note)
    localStorage.setItem("delivery_notes", JSON.stringify(notes))
  },

  // === Detalles de notas de salida ===
  getDeliveryNoteDetails(): DeliveryNoteDetail[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("delivery_note_details")
    return data ? JSON.parse(data) : []
  },

  saveDeliveryNoteDetail(detail: DeliveryNoteDetail) {
    if (typeof window === "undefined") return
    const details = this.getDeliveryNoteDetails()
    details.push(detail)
    localStorage.setItem("delivery_note_details", JSON.stringify(details))
  },

  // === Limpiar todo ===
  clearAll() {
    if (typeof window === "undefined") return
    localStorage.removeItem("users")
    localStorage.removeItem("current_user")
    localStorage.removeItem("service_orders")
    localStorage.removeItem("service_order_details")
    localStorage.removeItem("delivery_notes")
    localStorage.removeItem("delivery_note_details")
  },
}
