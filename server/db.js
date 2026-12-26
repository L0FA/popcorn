// MySQL de Hostinger. Desde la app desplegada se conecta a 127.0.0.1 (no "localhost": puede resolver a IPv6).
import process from "node:process";
import mysql from "mysql2/promise";

export const hayBase = Boolean(process.env.DB_NAME && process.env.DB_USER);

export const db = hayBase
    ? mysql.createPool({
          host: process.env.DB_HOST || "127.0.0.1",
          port: Number(process.env.DB_PORT || 3306),
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME,
          connectionLimit: 5,
          charset: "utf8mb4",
      })
    : null;

export async function crearTablas() {
    if (!db) return;
    await db.query(`CREATE TABLE IF NOT EXISTS usuarios (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(254) NOT NULL UNIQUE,
        hash VARCHAR(255) NOT NULL,
        creado BIGINT NOT NULL
    ) CHARACTER SET utf8mb4`);
    await db.query(`CREATE TABLE IF NOT EXISTS sesiones (
        token_hash CHAR(64) PRIMARY KEY,
        usuario_id INT UNSIGNED NOT NULL,
        expira BIGINT NOT NULL,
        INDEX (usuario_id),
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    ) CHARACTER SET utf8mb4`);
    await db.query(`CREATE TABLE IF NOT EXISTS datos (
        usuario_id INT UNSIGNED NOT NULL,
        clave VARCHAR(64) NOT NULL,
        valor MEDIUMTEXT NOT NULL,
        actualizado BIGINT NOT NULL,
        PRIMARY KEY (usuario_id, clave),
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    ) CHARACTER SET utf8mb4`);
}
