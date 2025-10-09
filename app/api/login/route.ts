import { NextResponse } from "next/server";
import { getConnection } from "@/lib/bd";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Conexión a la BD
    const conn = await getConnection();

    // Ejecutar consulta (comparando plain text por ahora)
    const [rows] = await conn.execute(
      "SELECT id, nombre, email, categoria, password FROM usuarios WHERE email = ?",
      [email]
    );

    // Cerrar conexión
    await conn.end();

    const user = Array.isArray(rows) && rows.length > 0 ? (rows as any)[0] : null;

    // Validar usuario y contraseña
    if (!user || user.password !== password) {
      return NextResponse.json(
        { success: false, message: "Correo o contraseña incorrectos" },
        { status: 401 }
      );
    }

    // Verificar si el usuario es administrador
    const isAdmin = user.categoria === "admin";

    // Respuesta exitosa sin enviar contraseña
    return NextResponse.json({
      success: true,
      user: {
        nombre: user.nombre,
        email: user.email,
        categoria: user.categoria,
        isAdmin, // Indicar si es administrador
      },
    });
  } catch (error: any) {
    console.error("❌ Error en login:", error.message);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}