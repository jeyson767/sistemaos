"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

interface LoginPageProps {
  onLogin: () => void
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Llamada a nuestro endpoint /api/login
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (data.success) {
        // 🔹 Guardar usuario en localStorage
        localStorage.setItem("user", JSON.stringify(data.user))

        toast({
          title: "¡Bienvenido!",
          description: `Has iniciado sesión como ${data.user.nombre}`,
        })

        onLogin()
      } else {
        toast({
          title: "Error de autenticación",
          description: data.message,
          variant: "destructive",
        })
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm shadow-2xl border-0">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="mx-auto w-48 h-auto mb-2">
            <Image src="/logo.png" alt="EMAPOL S.A.C" width={192} height={64} className="w-full h-auto" priority />
          </div>
          <CardTitle className="text-2xl md:text-3xl font-bold text-gray-800">Sistema de Órdenes</CardTitle>
          <CardDescription className="text-sm md:text-base text-gray-600">
            Inicia sesión para acceder al sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700 font-medium text-sm md:text-base">
                Correo Electrónico
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="correo@emapol.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 md:h-12 bg-gray-50 border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-sm md:text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700 font-medium text-sm md:text-base">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 md:h-12 bg-gray-50 border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-sm md:text-base"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 md:h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg text-sm md:text-base"
            >
              {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
            </Button>
          </form>
          <div className="mt-6 p-4 bg-blue-60 rounded-lg">
            <p className="text-xs md:text-sm text-gray-700 text-center font-medium mb-2">Ingresa tus credenciales para acceder al sistema.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
