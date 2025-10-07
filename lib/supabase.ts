import { createClient } from "@supabase/supabase-js"

// For demo purposes, we'll use placeholder values
// In production, you would set these in your environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://your-project.supabase.co"
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "your-anon-key"

// Create a singleton client
let supabaseClient: ReturnType<typeof createClient> | null = null

export const supabase = (() => {
  if (!supabaseClient) {
    // Only create client if we have valid environment variables
    if (supabaseUrl.includes("your-project") || supabaseKey.includes("your-anon-key")) {
      // Return a mock client for demo purposes
      return {
        from: (table: string) => ({
          select: (columns?: string) => ({
            eq: (column: string, value: any) => ({
              single: () =>
                Promise.resolve({ data: null, error: { message: "Please configure Supabase environment variables" } }),
              limit: (count: number) => Promise.resolve({ data: [], error: null }),
              order: (column: string, options?: any) => Promise.resolve({ data: [], error: null }),
              or: (query: string) => ({
                limit: (count: number) => Promise.resolve({ data: [], error: null }),
              }),
              gt: (column: string, value: any) => ({
                order: (column: string, options?: any) => Promise.resolve({ data: [], error: null }),
              }),
            }),
            order: (column: string, options?: any) => Promise.resolve({ data: [], error: null }),
            or: (query: string) => ({
              limit: (count: number) => Promise.resolve({ data: [], error: null }),
            }),
            gt: (column: string, value: any) => ({
              order: (column: string, options?: any) => Promise.resolve({ data: [], error: null }),
            }),
          }),
          insert: (data: any) => ({
            select: () => ({
              single: () => Promise.resolve({ data: { id: "demo-id" }, error: null }),
            }),
          }),
          update: (data: any) => ({
            eq: (column: string, value: any) => Promise.resolve({ data: null, error: null }),
          }),
        }),
      } as any
    }

    supabaseClient = createClient(supabaseUrl, supabaseKey)
  }
  return supabaseClient
})()

export type Product = {
  id: string
  code: string
  name: string
  description?: string
  unit: string
}

export type ServiceOrder = {
  id: string
  order_number: string
  supplier: string
  order_date: string
  status: "PENDING" | "PARTIAL" | "COMPLETED"
  notes?: string
  created_at: string
}

export type ServiceOrderDetail = {
  id: string
  service_order_id: string
  product_id: string
  quantity_ordered: number
  quantity_received: number
  quantity_pending: number
  product?: Product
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
  product_id: string
  quantity: number
  service_order_detail_id?: string
  product?: Product
}
