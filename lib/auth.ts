// Sistema de autenticación simple con localStorage
export type User = {
  email: string
  name: string
  role: "ADMIN" | "USER"
}

export const auth = {
  // Usuarios demo (en producción esto vendría de una base de datos)
  users: [
    { email: "admin@example.com", password: "admin123", name: "Administrador", role: "ADMIN" as const },
    { email: "user@example.com", password: "user123", name: "Usuario", role: "USER" as const },
  ],

  login(email: string, password: string): User | null {
    const user = this.users.find((u) => u.email === email && u.password === password)
    if (user) {
      const userData: User = { email: user.email, name: user.name, role: user.role }
      if (typeof window !== "undefined") {
        localStorage.setItem("user", JSON.stringify(userData))
      }
      return userData
    }
    return null
  },

  logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("user")
    }
  },

  getCurrentUser(): User | null {
    if (typeof window === "undefined") return null
    const userData = localStorage.getItem("user")
    return userData ? JSON.parse(userData) : null
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  },
}
