import mysql from "mysql2/promise";

export async function getConnection() {
  return mysql.createConnection({
    host: "localhost",
    user: "root",          // Usuario
    password: "TU_CONTRASEÑA", // Contraseña
    database: "bdpracticas",
  });
  
}

