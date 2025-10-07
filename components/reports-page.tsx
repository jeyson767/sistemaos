"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Download, FileText, Package, Users, Filter, Calendar } from "lucide-react"
import { storage } from "@/lib/storage"
import { reportGenerator } from "@/lib/report-generator"

type DateFilter = "day" | "month" | "year" | "all"

export function ReportsPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalNotes: 0,
    totalProviders: 0,
  })
  const [selectedStatus, setSelectedStatus] = useState<string>("")
  const [selectedProvider, setSelectedProvider] = useState<string>("")
  const [providers, setProviders] = useState<string[]>([])
  const [dateFilter, setDateFilter] = useState<DateFilter>("all")
  const [referenceDate, setReferenceDate] = useState<string>(new Date().toISOString().split("T")[0])

  useEffect(() => {
    const orders = storage.getServiceOrders()
    const notes = storage.getDeliveryNotes()
    const uniqueProviders = Array.from(new Set(orders.map((o) => o.supplier)))

    setStats({
      totalOrders: orders.length,
      totalNotes: notes.length,
      totalProviders: uniqueProviders.length,
    })
    setProviders(uniqueProviders)
  }, [])

  const exportByStatus = () => {
    if (!selectedStatus) return
    const refDate = dateFilter !== "all" ? new Date(referenceDate) : undefined
    reportGenerator.generateExcelByStatus(selectedStatus, dateFilter, refDate)
  }

  const exportPDFByStatus = () => {
    if (!selectedStatus) return
    const refDate = dateFilter !== "all" ? new Date(referenceDate) : undefined
    reportGenerator.generatePDFByStatus(selectedStatus, dateFilter, refDate)
  }

  const exportByProvider = () => {
    if (!selectedProvider) return
    const refDate = dateFilter !== "all" ? new Date(referenceDate) : undefined
    reportGenerator.generateExcelByProvider(selectedProvider, dateFilter, refDate)
  }

  const exportPDFByProvider = () => {
    if (!selectedProvider) return
    const refDate = dateFilter !== "all" ? new Date(referenceDate) : undefined
    reportGenerator.generatePDFByProvider(selectedProvider, dateFilter, refDate)
  }

  const exportCompleteExcel = () => {
    const refDate = dateFilter !== "all" ? new Date(referenceDate) : undefined
    reportGenerator.generateExcel(dateFilter, refDate)
  }

  const exportCompletePDF = () => {
    const refDate = dateFilter !== "all" ? new Date(referenceDate) : undefined
    reportGenerator.generateComprehensivePDF(dateFilter, refDate)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Reportes Excel y PDF</h2>
        <p className="text-sm md:text-base text-gray-600 mt-1">Exporta datos a Excel y PDF para análisis y reportes</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-gray-500 font-medium mb-2">Órdenes Totales</p>
                <p className="text-3xl md:text-4xl font-bold text-gray-800">{stats.totalOrders}</p>
              </div>
              <div className="w-12 h-12 md:w-14 md:h-14 bg-blue-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <FileText className="h-6 w-6 md:h-7 md:w-7 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-gray-500 font-medium mb-2">Notas de Salida</p>
                <p className="text-3xl md:text-4xl font-bold text-gray-800">{stats.totalNotes}</p>
              </div>
              <div className="w-12 h-12 md:w-14 md:h-14 bg-green-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Package className="h-6 w-6 md:h-7 md:w-7 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-gray-500 font-medium mb-2">Proveedores</p>
                <p className="text-3xl md:text-4xl font-bold text-gray-800">{stats.totalProviders}</p>
              </div>
              <div className="w-12 h-12 md:w-14 md:h-14 bg-purple-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Users className="h-6 w-6 md:h-7 md:w-7 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Date Filter */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-base md:text-xl font-bold text-gray-800">Filtro de Fecha Global</CardTitle>
          <p className="text-xs md:text-sm text-gray-500">Aplica a todas las exportaciones</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm md:text-base">Tipo de Filtro</Label>
              <Select value={dateFilter} onValueChange={(value: DateFilter) => setDateFilter(value)}>
                <SelectTrigger className="h-11 md:h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las fechas</SelectItem>
                  <SelectItem value="day">Por día</SelectItem>
                  <SelectItem value="month">Por mes</SelectItem>
                  <SelectItem value="year">Por año</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {dateFilter !== "all" && (
              <div className="space-y-2">
                <Label className="text-sm md:text-base">Fecha de Referencia</Label>
                <Input
                  type="date"
                  value={referenceDate}
                  onChange={(e) => setReferenceDate(e.target.value)}
                  className="h-11 md:h-12"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Export */}
      <div>
        <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">Exportación Rápida</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-4 md:p-6">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-4">
                <FileText className="h-7 w-7 md:h-8 md:w-8 text-white" />
              </div>
              <h4 className="text-base md:text-lg font-bold text-gray-800 mb-2">Reporte Comprensivo</h4>
              <p className="text-xs md:text-sm text-gray-500 mb-4">
                Exportar reporte completo con resumen, órdenes y notas de salida
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  onClick={exportCompleteExcel}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white transition-all duration-300 hover:scale-105 text-sm md:text-base h-10 md:h-11"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Excel
                </Button>
                <Button
                  onClick={exportCompletePDF}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white transition-all duration-300 hover:scale-105 text-sm md:text-base h-10 md:h-11"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filtered Exports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 md:h-6 md:w-6 text-orange-600 flex-shrink-0" />
              <div>
                <CardTitle className="text-base md:text-xl font-bold text-gray-800">Exportar por Estado</CardTitle>
                <p className="text-xs md:text-sm text-gray-500">Exportar órdenes filtradas por su estado actual</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs md:text-sm font-medium text-gray-700 mb-2 block">Seleccionar Estado</label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="h-11 md:h-12">
                  <SelectValue placeholder="Elegir un estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pendiente</SelectItem>
                  <SelectItem value="PARTIAL">Parcial</SelectItem>
                  <SelectItem value="COMPLETED">Completada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                onClick={exportByStatus}
                disabled={!selectedStatus}
                className="flex-1 bg-orange-600 hover:bg-orange-700 text-white transition-all duration-300 hover:scale-105 text-sm md:text-base h-10 md:h-11"
              >
                <Download className="h-4 w-4 mr-2" />
                Excel
              </Button>
              <Button
                onClick={exportPDFByStatus}
                disabled={!selectedStatus}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white transition-all duration-300 hover:scale-105 text-sm md:text-base h-10 md:h-11"
              >
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 md:h-6 md:w-6 text-purple-600 flex-shrink-0" />
              <div>
                <CardTitle className="text-base md:text-xl font-bold text-gray-800">Exportar por Proveedor</CardTitle>
                <p className="text-xs md:text-sm text-gray-500">Exportar todos los datos de un proveedor específico</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs md:text-sm font-medium text-gray-700 mb-2 block">Seleccionar Proveedor</label>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger className="h-11 md:h-12">
                  <SelectValue placeholder="Elegir un proveedor" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider} value={provider}>
                      {provider}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                onClick={exportByProvider}
                disabled={!selectedProvider}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white transition-all duration-300 hover:scale-105 text-sm md:text-base h-10 md:h-11"
              >
                <Download className="h-4 w-4 mr-2" />
                Excel
              </Button>
              <Button
                onClick={exportPDFByProvider}
                disabled={!selectedProvider}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white transition-all duration-300 hover:scale-105 text-sm md:text-base h-10 md:h-11"
              >
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
