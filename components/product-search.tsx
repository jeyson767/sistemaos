"use client"

import { useState, useEffect } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { supabase, type Product } from "@/lib/supabase"

interface ProductSearchProps {
  onSelect: (product: Product) => void
  placeholder?: string
}

// Demo products - más productos para mejor demostración
const demoProducts: Product[] = [
  { id: "1", code: "PROD001", name: "Tornillo M6x20", description: "Tornillo hexagonal M6 x 20mm", unit: "PCS" },
  { id: "2", code: "PROD002", name: "Tuerca M6", description: "Tuerca hexagonal M6", unit: "PCS" },
  { id: "3", code: "PROD003", name: "Arandela M6", description: "Arandela plana M6", unit: "PCS" },
  { id: "4", code: "PROD004", name: "Cable 2.5mm", description: "Cable eléctrico 2.5mm²", unit: "MTS" },
  { id: "5", code: "PROD005", name: "Conector RJ45", description: "Conector RJ45 Cat6", unit: "PCS" },
  { id: "6", code: "PROD006", name: "Tubo PVC 20mm", description: "Tubo PVC 20mm x 3m", unit: "PCS" },
  { id: "7", code: "PROD007", name: "Interruptor Simple", description: "Interruptor simple 10A", unit: "PCS" },
  { id: "8", code: "PROD008", name: "Tomacorriente Doble", description: "Tomacorriente doble con tierra", unit: "PCS" },
  { id: "9", code: "PROD009", name: "Cinta Aislante", description: "Cinta aislante negra 19mm", unit: "ROLL" },
  { id: "10", code: "PROD010", name: "Fusible 10A", description: "Fusible cilíndrico 10A", unit: "PCS" },
  { id: "11", code: "ELEC001", name: "Cable 4mm", description: "Cable eléctrico 4mm²", unit: "MTS" },
  { id: "12", code: "ELEC002", name: "Breaker 20A", description: "Interruptor termomagnético 20A", unit: "PCS" },
  { id: "13", code: "MECH001", name: "Tornillo M8x25", description: "Tornillo hexagonal M8 x 25mm", unit: "PCS" },
  { id: "14", code: "MECH002", name: "Tuerca M8", description: "Tuerca hexagonal M8", unit: "PCS" },
  { id: "15", code: "PIPE001", name: "Tubo PVC 25mm", description: "Tubo PVC 25mm x 3m", unit: "PCS" },
]

export function ProductSearch({
  onSelect,
  placeholder = "Buscar producto por código o nombre...",
}: ProductSearchProps) {
  const [query, setQuery] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    console.log(`Query changed: "${query}", length: ${query.length}`)

    if (query.length < 1) {
      setProducts([])
      setIsOpen(false)
      return
    }

    const searchProducts = async () => {
      setLoading(true)

      try {
        // Primero intentar con Supabase
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .or(`code.ilike.%${query}%,name.ilike.%${query}%`)
          .limit(10)

        // Si Supabase funciona correctamente
        if (!error && data && Array.isArray(data)) {
          setProducts(data)
          setIsOpen(true)
          setLoading(false)
          return
        }
      } catch (err) {
        console.log("Supabase not configured, using demo data")
      }

      // Usar datos demo (siempre como fallback)
      const filteredProducts = demoProducts.filter((product) => {
        const searchTerm = query.toLowerCase().trim()
        const codeMatch = product.code.toLowerCase().includes(searchTerm)
        const nameMatch = product.name.toLowerCase().includes(searchTerm)
        const descMatch = product.description?.toLowerCase().includes(searchTerm) || false

        return codeMatch || nameMatch || descMatch
      })

      console.log(`Searching for: "${query}"`)
      console.log(
        `Found ${filteredProducts.length} products:`,
        filteredProducts.map((p) => p.code),
      )

      setProducts(filteredProducts.slice(0, 10))
      setIsOpen(true)
      setLoading(false)
    }

    const debounce = setTimeout(searchProducts, 300)
    return () => clearTimeout(debounce)
  }, [query])

  const handleSelect = (product: Product) => {
    onSelect(product)
    setQuery("")
    setIsOpen(false)
  }

  const handleInputFocus = () => {
    if (query.length >= 1) {
      setIsOpen(true)
    }
  }

  const handleInputBlur = () => {
    // Delay closing to allow clicking on results
    setTimeout(() => setIsOpen(false), 200)
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          placeholder={placeholder}
          className="pl-10"
        />
      </div>

      {isOpen && (
        <Card className="absolute z-50 w-full mt-1 max-h-60 overflow-y-auto shadow-lg">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-3 text-center text-gray-500">Buscando...</div>
            ) : products.length > 0 ? (
              products.map((product) => (
                <Button
                  key={product.id}
                  variant="ghost"
                  className="w-full justify-start p-3 h-auto hover:bg-gray-100"
                  onClick={() => handleSelect(product)}
                >
                  <div className="text-left w-full">
                    <div className="font-medium text-blue-600">{product.code}</div>
                    <div className="text-sm text-gray-600">{product.name}</div>
                    {product.description && <div className="text-xs text-gray-400">{product.description}</div>}
                    <div className="text-xs text-green-600 mt-1">Unidad: {product.unit}</div>
                  </div>
                </Button>
              ))
            ) : query.length > 0 ? (
              <div className="p-3 text-center text-gray-500">No se encontraron productos para "{query}"</div>
            ) : (
              <div className="p-3 text-center text-gray-400">Escribe para buscar productos...</div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
