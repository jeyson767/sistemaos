"use client"

import { useState, useEffect } from "react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LoginPage } from "@/components/login-page"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { DashboardHome } from "@/components/dashboard-home"
import { ServiceOrderForm } from "@/components/service-order-form"
import { DeliveryNoteForm } from "@/components/delivery-note-form"
import { StatisticsDashboard } from "@/components/statistics-dashboard"
import { OrdersList } from "@/components/orders-list"
import { DeliveryNotesList } from "@/components/delivery-notes-list"
import { ReportsPage } from "@/components/reports-page"
import { Toaster } from "@/components/ui/toaster"
import { auth } from "@/lib/auth"
import { storage, type ServiceOrder, type DeliveryNote } from "@/lib/storage"

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState("dashboard")
  const [activeSubView, setActiveSubView] = useState<string | null>(null)
  const [editingOrder, setEditingOrder] = useState<ServiceOrder | null>(null)
  const [editingNote, setEditingNote] = useState<DeliveryNote | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = auth.isAuthenticated()
      setIsAuthenticated(authenticated)
      setIsLoading(false)
    }

    checkAuth()
  }, [])

  const handleLogin = () => {
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    auth.logout()
    setIsAuthenticated(false)
    setActiveTab("dashboard")
    setActiveSubView(null)
    setEditingOrder(null)
    setEditingNote(null)
    setIsMobileMenuOpen(false)
  }

  const handleSuccess = () => {
    setRefreshKey((prev) => prev + 1)
    setActiveSubView(null)
    setEditingOrder(null)
    setEditingNote(null)
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    setActiveSubView(null)
    setEditingOrder(null)
    setEditingNote(null)
    setIsMobileMenuOpen(false)
  }

  const handleNavigate = (tab: string) => {
    setActiveTab(tab)
    setActiveSubView("create")
    setEditingOrder(null)
    setEditingNote(null)
    setIsMobileMenuOpen(false)
  }

  const handleEditOrder = (order: ServiceOrder) => {
    setEditingOrder(order)
    setActiveSubView("create")
  }

  const handleEditNote = (note: DeliveryNote) => {
    setEditingNote(note)
    setActiveSubView("create")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />
  }

  const renderContent = () => {
    if (activeTab === "dashboard") {
      return <DashboardHome key={refreshKey} onNavigate={handleNavigate} />
    }

    if (activeTab === "orders") {
      if (activeSubView === "create") {
        const orderDetails = editingOrder
          ? storage.getServiceOrderDetails().filter((d) => d.service_order_id === editingOrder.id)
          : undefined
        return (
          <ServiceOrderForm
            onSuccess={handleSuccess}
            editingOrder={editingOrder || undefined}
            editingDetails={orderDetails}
          />
        )
      }
      return <OrdersList onCreateNew={() => setActiveSubView("create")} onEdit={handleEditOrder} />
    }

    if (activeTab === "delivery") {
      if (activeSubView === "create") {
        const noteDetails = editingNote
          ? storage.getDeliveryNoteDetails().filter((d) => d.delivery_note_id === editingNote.id)
          : undefined
        return (
          <DeliveryNoteForm
            onSuccess={handleSuccess}
            editingNote={editingNote || undefined}
            editingDetails={noteDetails}
          />
        )
      }
      return <DeliveryNotesList onCreateNew={() => setActiveSubView("create")} onEdit={handleEditNote} />
    }

    if (activeTab === "statistics") {
      return <StatisticsDashboard key={refreshKey} />
    }

    if (activeTab === "reports") {
      return <ReportsPage key={refreshKey} />
    }

    return null
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-white shadow-lg rounded-full w-12 h-12"
      >
        {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:static inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out lg:transform-none ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <Sidebar activeTab={activeTab} onTabChange={handleTabChange} onLogout={handleLogout} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        <Header />
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 lg:p-8">{renderContent()}</main>
      </div>
      <Toaster />
    </div>
  )
}