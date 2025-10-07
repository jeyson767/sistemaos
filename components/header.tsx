"use client"

import { Bell, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { auth } from "@/lib/auth"

export function Header() {
  const user = auth.getCurrentUser()

  return (
    <header className="bg-white border-b border-gray-200 px-3 sm:px-4 md:px-6 lg:px-8 py-3 md:py-4">
      <div className="flex justify-between items-center gap-2">
        <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 truncate"></h1>
        </div>
        <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="h-4 w-4 md:h-5 md:w-5 text-white" />
            </div>
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-gray-800 truncate max-w-[150px]">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate max-w-[150px]">{user?.email}</p>
            </div>
          </div>
          {/* Mobile user indicator */}
          <div className="sm:hidden w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
            <User className="h-4 w-4 text-white" />
          </div>
        </div>
      </div>
    </header>
  )
}