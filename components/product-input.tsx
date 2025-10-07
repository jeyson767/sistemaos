"use client"

import type React from "react"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Product } from "@/lib/storage"

interface ProductInputProps {
  onAdd: (product: Product) => void
}

export function ProductInput({ onAdd }: ProductInputProps) {
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  const handleAdd = () => {
    if (!code.trim() || !name.trim()) return

    const product: Product = {
      id: Date.now().toString(),
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim() || undefined,
    }

    onAdd(product)

    // Limpiar formulario
    setCode("")
    setName("")
    setDescription("")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAdd()
    }
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <Label htmlFor="code">Código</Label>
            <Input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="PROD001"
              className="uppercase"
            />
          </div>
          <div>
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Nombre del producto"
            />
          </div>
          <div>
            <Label htmlFor="description">Descripción</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Descripción opcional"
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleAdd} disabled={!code.trim() || !name.trim()} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Agregar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
