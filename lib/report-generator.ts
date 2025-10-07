import jsPDF from "jspdf"
import "jspdf-autotable"
import * as XLSX from "xlsx"
import { storage, type ServiceOrder, type ServiceOrderDetail } from "./storage"

interface OrderWithDetails extends ServiceOrder {
  details: ServiceOrderDetail[]
}

type DateFilter = "day" | "month" | "year" | "all"

// Función auxiliar para descargar archivos en el navegador
function downloadFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

export const reportGenerator = {
  // Filtrar órdenes por fecha
  filterOrdersByDate(orders: OrderWithDetails[], dateFilter: DateFilter, referenceDate?: Date): OrderWithDetails[] {
    if (dateFilter === "all" || !referenceDate) return orders

    const refDate = new Date(referenceDate)
    return orders.filter((order) => {
      const orderDate = new Date(order.order_date)

      switch (dateFilter) {
        case "day":
          return orderDate.toDateString() === refDate.toDateString()
        case "month":
          return orderDate.getMonth() === refDate.getMonth() && orderDate.getFullYear() === refDate.getFullYear()
        case "year":
          return orderDate.getFullYear() === refDate.getFullYear()
        default:
          return true
      }
    })
  },

  // Generar PDF comprensivo (completo)
  generateComprehensivePDF(dateFilter: DateFilter = "all", referenceDate?: Date) {
    const doc = new jsPDF()
    let orders = this.getOrdersWithDetails()
    const deliveryNotes = storage.getDeliveryNotes()

    if (dateFilter !== "all" && referenceDate) {
      orders = this.filterOrdersByDate(orders, dateFilter, referenceDate)
    }

    // Título
    doc.setFontSize(20)
    doc.setTextColor(41, 128, 185)
    doc.text("EMAPOL S.A.C", 105, 20, { align: "center" })
    doc.setFontSize(16)
    doc.setTextColor(0, 0, 0)
    doc.text("Reporte Comprensivo de Órdenes", 105, 30, { align: "center" })

    // Fecha del reporte y filtro
    doc.setFontSize(10)
    doc.text(`Fecha del reporte: ${new Date().toLocaleString()}`, 20, 40)
    if (dateFilter !== "all" && referenceDate) {
      const filterText = this.getDateFilterText(dateFilter, referenceDate)
      doc.text(`Filtro: ${filterText}`, 20, 47)
    }

    // Resumen estadístico
    const stats = this.getStatistics(orders)
    const startY = dateFilter !== "all" ? 60 : 55
    doc.setFontSize(14)
    doc.setTextColor(41, 128, 185)
    doc.text("Resumen Estadístico", 20, startY)
    doc.setTextColor(0, 0, 0)

    const statsData = [
      ["Total de Órdenes", stats.total_ordenes.toString()],
      ["Completadas", stats.completadas.toString()],
      ["Parciales", stats.parciales.toString()],
      ["Pendientes", stats.pendientes.toString()],
      ["Notas de Salida", deliveryNotes.length.toString()],
    ]
    ;(doc as any).autoTable({
      startY: startY + 5,
      head: [["Concepto", "Cantidad"]],
      body: statsData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    })

    // Órdenes detalladas
    let currentY = (doc as any).lastAutoTable.finalY + 15
    doc.setFontSize(14)
    doc.setTextColor(41, 128, 185)
    doc.text("Detalle de Órdenes", 20, currentY)
    doc.setTextColor(0, 0, 0)

    const ordersData = orders.map((order) => [
      order.order_number,
      order.op,
      order.supplier,
      new Date(order.order_date).toLocaleDateString(),
      this.getStatusText(order.status),
      `${this.calculateProgress(order.details).toFixed(1)}%`,
    ])
    ;(doc as any).autoTable({
      startY: currentY + 5,
      head: [["Número", "OP", "Proveedor", "Fecha", "Estado", "Progreso"]],
      body: ordersData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    })

    // Productos por orden
    orders.forEach((order, index) => {
      if (index > 0 || (doc as any).lastAutoTable.finalY > 200) {
        doc.addPage()
        currentY = 20
      } else {
        currentY = (doc as any).lastAutoTable.finalY + 15
      }

      doc.setFontSize(12)
      doc.setTextColor(41, 128, 185)
      doc.text(`Productos - Orden ${order.order_number} (OP: ${order.op})`, 20, currentY)
      doc.setTextColor(0, 0, 0)

      const productsData = order.details.map((detail) => [
        detail.product.code,
        detail.product.name,
        detail.quantity_ordered.toString(),
        detail.quantity_received.toString(),
        detail.quantity_pending.toString(),
      ])
      ;(doc as any).autoTable({
        startY: currentY + 5,
        head: [["Código", "Producto", "Ordenado", "Entregado", "Pendiente"]],
        body: productsData,
        theme: "striped",
        headStyles: { fillColor: [92, 184, 92] },
      })
    })

    // Notas de salida
    if (deliveryNotes.length > 0) {
      doc.addPage()
      doc.setFontSize(14)
      doc.setTextColor(41, 128, 185)
      doc.text("Notas de Salida", 20, 20)
      doc.setTextColor(0, 0, 0)

      const notesData = deliveryNotes.map((note) => [
        note.note_number,
        note.supplier,
        new Date(note.delivery_date).toLocaleDateString(),
      ])
      ;(doc as any).autoTable({
        startY: 25,
        head: [["Número de Nota", "Proveedor", "Fecha de Entrega"]],
        body: notesData,
        theme: "grid",
        headStyles: { fillColor: [41, 128, 185] },
      })
    }

    const fileName = `reporte_comprensivo_${dateFilter}_${new Date().toISOString().split("T")[0]}.pdf`
    doc.save(fileName)
  },

  // Generar PDF por estado
  generatePDFByStatus(status: string, dateFilter: DateFilter = "all", referenceDate?: Date) {
    const doc = new jsPDF()
    let orders = this.getOrdersWithDetails().filter((o) => o.status === status)

    if (dateFilter !== "all" && referenceDate) {
      orders = this.filterOrdersByDate(orders, dateFilter, referenceDate)
    }

    // Título
    doc.setFontSize(20)
    doc.setTextColor(41, 128, 185)
    doc.text("EMAPOL S.A.C", 105, 20, { align: "center" })
    doc.setFontSize(16)
    doc.setTextColor(0, 0, 0)
    doc.text(`Reporte de Órdenes - ${this.getStatusText(status)}`, 105, 30, { align: "center" })

    // Fecha del reporte y filtro
    doc.setFontSize(10)
    doc.text(`Fecha del reporte: ${new Date().toLocaleString()}`, 20, 40)
    if (dateFilter !== "all" && referenceDate) {
      const filterText = this.getDateFilterText(dateFilter, referenceDate)
      doc.text(`Filtro: ${filterText}`, 20, 47)
    }

    // Resumen
    const startY = dateFilter !== "all" ? 60 : 55
    doc.setFontSize(14)
    doc.setTextColor(41, 128, 185)
    doc.text("Resumen", 20, startY)
    doc.setTextColor(0, 0, 0)

    const statsData = [
      ["Total de Órdenes", orders.length.toString()],
      ["Estado", this.getStatusText(status)],
    ]
    ;(doc as any).autoTable({
      startY: startY + 5,
      head: [["Concepto", "Valor"]],
      body: statsData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    })

    // Órdenes detalladas
    let currentY = (doc as any).lastAutoTable.finalY + 15
    doc.setFontSize(14)
    doc.setTextColor(41, 128, 185)
    doc.text("Detalle de Órdenes", 20, currentY)
    doc.setTextColor(0, 0, 0)

    const ordersData = orders.map((order) => [
      order.order_number,
      order.op,
      order.supplier,
      new Date(order.order_date).toLocaleDateString(),
      `${this.calculateProgress(order.details).toFixed(1)}%`,
    ])
    ;(doc as any).autoTable({
      startY: currentY + 5,
      head: [["Número", "OP", "Proveedor", "Fecha", "Progreso"]],
      body: ordersData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    })

    // Productos por orden
    orders.forEach((order, index) => {
      if (index > 0 || (doc as any).lastAutoTable.finalY > 200) {
        doc.addPage()
        currentY = 20
      } else {
        currentY = (doc as any).lastAutoTable.finalY + 15
      }

      doc.setFontSize(12)
      doc.setTextColor(41, 128, 185)
      doc.text(`Productos - Orden ${order.order_number} (OP: ${order.op})`, 20, currentY)
      doc.setTextColor(0, 0, 0)

      const productsData = order.details.map((detail) => [
        detail.product.code,
        detail.product.name,
        detail.quantity_ordered.toString(),
        detail.quantity_received.toString(),
        detail.quantity_pending.toString(),
      ])
      ;(doc as any).autoTable({
        startY: currentY + 5,
        head: [["Código", "Producto", "Ordenado", "Entregado", "Pendiente"]],
        body: productsData,
        theme: "striped",
        headStyles: { fillColor: [92, 184, 92] },
      })
    })

    const fileName = `reporte_${status.toLowerCase()}_${dateFilter}_${new Date().toISOString().split("T")[0]}.pdf`
    doc.save(fileName)
  },

  // Generar PDF por proveedor
  generatePDFByProvider(supplier: string, dateFilter: DateFilter = "all", referenceDate?: Date) {
    const doc = new jsPDF()
    let orders = this.getOrdersWithDetails().filter((o) => o.supplier === supplier)

    if (dateFilter !== "all" && referenceDate) {
      orders = this.filterOrdersByDate(orders, dateFilter, referenceDate)
    }

    // Título
    doc.setFontSize(20)
    doc.setTextColor(41, 128, 185)
    doc.text("EMAPOL S.A.C", 105, 20, { align: "center" })
    doc.setFontSize(16)
    doc.setTextColor(0, 0, 0)
    doc.text(`Reporte de Órdenes - ${supplier}`, 105, 30, { align: "center" })

    // Fecha del reporte y filtro
    doc.setFontSize(10)
    doc.text(`Fecha del reporte: ${new Date().toLocaleString()}`, 20, 40)
    if (dateFilter !== "all" && referenceDate) {
      const filterText = this.getDateFilterText(dateFilter, referenceDate)
      doc.text(`Filtro: ${filterText}`, 20, 47)
    }

    // Resumen
    const stats = this.getStatistics(orders)
    const startY = dateFilter !== "all" ? 60 : 55
    doc.setFontSize(14)
    doc.setTextColor(41, 128, 185)
    doc.text("Resumen", 20, startY)
    doc.setTextColor(0, 0, 0)

    const statsData = [
      ["Total de Órdenes", stats.total_ordenes.toString()],
      ["Completadas", stats.completadas.toString()],
      ["Parciales", stats.parciales.toString()],
      ["Pendientes", stats.pendientes.toString()],
    ]
    ;(doc as any).autoTable({
      startY: startY + 5,
      head: [["Concepto", "Cantidad"]],
      body: statsData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    })

    // Órdenes detalladas
    let currentY = (doc as any).lastAutoTable.finalY + 15
    doc.setFontSize(14)
    doc.setTextColor(41, 128, 185)
    doc.text("Detalle de Órdenes", 20, currentY)
    doc.setTextColor(0, 0, 0)

    const ordersData = orders.map((order) => [
      order.order_number,
      order.op,
      new Date(order.order_date).toLocaleDateString(),
      this.getStatusText(order.status),
      `${this.calculateProgress(order.details).toFixed(1)}%`,
    ])
    ;(doc as any).autoTable({
      startY: currentY + 5,
      head: [["Número", "OP", "Fecha", "Estado", "Progreso"]],
      body: ordersData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    })

    // Productos por orden
    orders.forEach((order, index) => {
      if (index > 0 || (doc as any).lastAutoTable.finalY > 200) {
        doc.addPage()
        currentY = 20
      } else {
        currentY = (doc as any).lastAutoTable.finalY + 15
      }

      doc.setFontSize(12)
      doc.setTextColor(41, 128, 185)
      doc.text(`Productos - Orden ${order.order_number} (OP: ${order.op})`, 20, currentY)
      doc.setTextColor(0, 0, 0)

      const productsData = order.details.map((detail) => [
        detail.product.code,
        detail.product.name,
        detail.quantity_ordered.toString(),
        detail.quantity_received.toString(),
        detail.quantity_pending.toString(),
      ])
      ;(doc as any).autoTable({
        startY: currentY + 5,
        head: [["Código", "Producto", "Ordenado", "Entregado", "Pendiente"]],
        body: productsData,
        theme: "striped",
        headStyles: { fillColor: [92, 184, 92] },
      })
    })

    const fileName = `reporte_${supplier.replace(/\s+/g, "_")}_${dateFilter}_${new Date().toISOString().split("T")[0]}.pdf`
    doc.save(fileName)
  },

  // Generar Excel completo con cantidades entregadas
  generateExcel(dateFilter: DateFilter = "all", referenceDate?: Date) {
    let orders = this.getOrdersWithDetails()
    const deliveryNotes = storage.getDeliveryNotes()

    if (dateFilter !== "all" && referenceDate) {
      orders = this.filterOrdersByDate(orders, dateFilter, referenceDate)
    }

    const stats = this.getStatistics(orders)
    const workbook = XLSX.utils.book_new()

    // Hoja 1: Resumen
    const summaryData = [
      ["EMAPOL S.A.C - Reporte de Órdenes de Servicio"],
      [`Fecha: ${new Date().toLocaleString()}`],
      dateFilter !== "all" && referenceDate ? [`Filtro: ${this.getDateFilterText(dateFilter, referenceDate)}`] : [],
      [],
      ["Resumen Estadístico"],
      ["Total de Órdenes", stats.total_ordenes],
      ["Completadas", stats.completadas],
      ["Parciales", stats.parciales],
      ["Pendientes", stats.pendientes],
      ["Notas de Salida", deliveryNotes.length],
    ].filter((row) => row.length > 0)

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Resumen")

    // Hoja 2: Órdenes
    const ordersData = [
      ["Número de Orden", "OP", "Proveedor", "Fecha", "Estado", "Progreso (%)"],
      ...orders.map((order) => [
        order.order_number,
        order.op,
        order.supplier,
        new Date(order.order_date).toLocaleDateString(),
        this.getStatusText(order.status),
        this.calculateProgress(order.details).toFixed(1),
      ]),
    ]

    const ordersSheet = XLSX.utils.aoa_to_sheet(ordersData)
    XLSX.utils.book_append_sheet(workbook, ordersSheet, "Órdenes")

    // Hoja 3: Productos con cantidades entregadas
    const productsData = [
      [
        "Número de Orden",
        "OP",
        "Proveedor",
        "Código",
        "Producto",
        "Descripción",
        "Cantidad Ordenada",
        "Cantidad Entregada",
        "Cantidad Pendiente",
      ],
    ]

    orders.forEach((order) => {
      order.details.forEach((detail) => {
        productsData.push([
          order.order_number,
          order.op,
          order.supplier,
          detail.product.code,
          detail.product.name,
          detail.product.description || "",
          detail.quantity_ordered,
          detail.quantity_received,
          detail.quantity_pending,
        ])
      })
    })

    const productsSheet = XLSX.utils.aoa_to_sheet(productsData)
    XLSX.utils.book_append_sheet(workbook, productsSheet, "Productos")

    // Hoja 4: Notas de Salida
    const deliveryData = [["Número de Nota", "Proveedor", "Fecha de Entrega", "Productos Entregados"]]

    deliveryNotes.forEach((note) => {
      const noteDetails = storage.getDeliveryNoteDetails().filter((d) => d.delivery_note_id === note.id)
      deliveryData.push([
        note.note_number,
        note.supplier,
        new Date(note.delivery_date).toLocaleDateString(),
        noteDetails.length.toString(),
      ])
    })

    const deliverySheet = XLSX.utils.aoa_to_sheet(deliveryData)
    XLSX.utils.book_append_sheet(workbook, deliverySheet, "Notas de Salida")

    // Generar archivo y descargarlo
    const fileName = `reporte_completo_${dateFilter}_${new Date().toISOString().split("T")[0]}.xlsx`
    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
    const blob = new Blob([wbout], { type: "application/octet-stream" })
    downloadFile(blob, fileName)
  },

  // Generar Excel por estado con cantidades entregadas
  generateExcelByStatus(status: string, dateFilter: DateFilter = "all", referenceDate?: Date) {
    let orders = this.getOrdersWithDetails().filter((o) => o.status === status)

    if (dateFilter !== "all" && referenceDate) {
      orders = this.filterOrdersByDate(orders, dateFilter, referenceDate)
    }

    const workbook = XLSX.utils.book_new()

    // Hoja 1: Órdenes
    const ordersData = [
      ["Número de Orden", "OP", "Proveedor", "Fecha", "Estado", "Progreso (%)"],
      ...orders.map((order) => [
        order.order_number,
        order.op,
        order.supplier,
        new Date(order.order_date).toLocaleDateString(),
        this.getStatusText(order.status),
        this.calculateProgress(order.details).toFixed(1),
      ]),
    ]

    const ordersSheet = XLSX.utils.aoa_to_sheet(ordersData)
    XLSX.utils.book_append_sheet(workbook, ordersSheet, `Órdenes ${this.getStatusText(status)}`)

    // Hoja 2: Productos con cantidades entregadas
    const productsData = [
      [
        "Número de Orden",
        "OP",
        "Proveedor",
        "Código",
        "Producto",
        "Cantidad Ordenada",
        "Cantidad Entregada",
        "Cantidad Pendiente",
      ],
    ]

    orders.forEach((order) => {
      order.details.forEach((detail) => {
        productsData.push([
          order.order_number,
          order.op,
          order.supplier,
          detail.product.code,
          detail.product.name,
          detail.quantity_ordered,
          detail.quantity_received,
          detail.quantity_pending,
        ])
      })
    })

    const productsSheet = XLSX.utils.aoa_to_sheet(productsData)
    XLSX.utils.book_append_sheet(workbook, productsSheet, "Productos")

    // Generar archivo y descargarlo
    const fileName = `reporte_${status.toLowerCase()}_${dateFilter}_${new Date().toISOString().split("T")[0]}.xlsx`
    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
    const blob = new Blob([wbout], { type: "application/octet-stream" })
    downloadFile(blob, fileName)
  },

  // Generar Excel por proveedor con cantidades entregadas
  generateExcelByProvider(supplier: string, dateFilter: DateFilter = "all", referenceDate?: Date) {
    let orders = this.getOrdersWithDetails().filter((o) => o.supplier === supplier)

    if (dateFilter !== "all" && referenceDate) {
      orders = this.filterOrdersByDate(orders, dateFilter, referenceDate)
    }

    const workbook = XLSX.utils.book_new()

    // Hoja 1: Órdenes
    const ordersData = [
      ["Número de Orden", "OP", "Fecha", "Estado", "Progreso (%)"],
      ...orders.map((order) => [
        order.order_number,
        order.op,
        new Date(order.order_date).toLocaleDateString(),
        this.getStatusText(order.status),
        this.calculateProgress(order.details).toFixed(1),
      ]),
    ]

    const ordersSheet = XLSX.utils.aoa_to_sheet(ordersData)
    XLSX.utils.book_append_sheet(workbook, ordersSheet, "Órdenes")

    // Hoja 2: Productos con cantidades entregadas
    const productsData = [
      ["Número de Orden", "OP", "Código", "Producto", "Cantidad Ordenada", "Cantidad Entregada", "Cantidad Pendiente"],
    ]

    orders.forEach((order) => {
      order.details.forEach((detail) => {
        productsData.push([
          order.order_number,
          order.op,
          detail.product.code,
          detail.product.name,
          detail.quantity_ordered,
          detail.quantity_received,
          detail.quantity_pending,
        ])
      })
    })

    const productsSheet = XLSX.utils.aoa_to_sheet(productsData)
    XLSX.utils.book_append_sheet(workbook, productsSheet, "Productos")

    // Generar archivo y descargarlo
    const fileName = `reporte_${supplier.replace(/\s+/g, "_")}_${dateFilter}_${new Date().toISOString().split("T")[0]}.xlsx`
    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
    const blob = new Blob([wbout], { type: "application/octet-stream" })
    downloadFile(blob, fileName)
  },

  getOrdersWithDetails(): OrderWithDetails[] {
    const allOrders = storage.getServiceOrders()
    const allDetails = storage.getServiceOrderDetails()

    return allOrders.map((order) => ({
      ...order,
      details: allDetails.filter((detail) => detail.service_order_id === order.id),
    }))
  },

  getStatistics(orders: OrderWithDetails[]) {
    return {
      total_ordenes: orders.length,
      completadas: orders.filter((o) => o.status === "COMPLETED").length,
      parciales: orders.filter((o) => o.status === "PARTIAL").length,
      pendientes: orders.filter((o) => o.status === "PENDING").length,
    }
  },

  getStatusText(status: string) {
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
  },

  getDateFilterText(dateFilter: DateFilter, referenceDate: Date) {
    const date = new Date(referenceDate)
    switch (dateFilter) {
      case "day":
        return `Día: ${date.toLocaleDateString()}`
      case "month":
        return `Mes: ${date.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}`
      case "year":
        return `Año: ${date.getFullYear()}`
      default:
        return "Todos"
    }
  },

  calculateProgress(details: ServiceOrderDetail[]) {
    const totalOrdered = details.reduce((sum, detail) => sum + Number(detail.quantity_ordered), 0)
    const totalReceived = details.reduce((sum, detail) => sum + Number(detail.quantity_received), 0)
    return totalOrdered > 0 ? (totalReceived / totalOrdered) * 100 : 0
  }
}
