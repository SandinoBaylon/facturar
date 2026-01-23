const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

// ==========================
// CONEXIÓN A POSTGRESQL
// ==========================
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.query("SELECT NOW()")
  .then(() => console.log("🗄️ Conectado a PostgreSQL"))
  .catch(err => console.error("❌ Error PostgreSQL", err));

// ==========================
// RUTAS
// ==========================

// Test backend
app.get("/", (req, res) => {
  res.send("VentaBot backend funcionando");
});

// Crear tabla (usar UNA VEZ y luego borrar)
app.get("/init-db", async (req, res) => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ventas (
      id SERIAL PRIMARY KEY,
      fecha TIMESTAMP DEFAULT NOW(),
      monto NUMERIC,
      rubro TEXT,
      pago TEXT
    )
  `);
  res.send("Tabla ventas lista");
});

// Guardar venta
app.post("/venta", async (req, res) => {
  const { monto, rubro, pago } = req.body;

  try {
    await pool.query(
      "INSERT INTO ventas (monto, rubro, pago) VALUES ($1, $2, $3)",
      [monto, rubro, pago]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error guardando venta" });
  }
});

// Ver ventas
app.get("/ventas", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM ventas ORDER BY fecha DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo ventas" });
  }
});

// ==========================
// INICIAR SERVIDOR
// ==========================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("🚀 Server listening on port", PORT);
});
add init-db route
