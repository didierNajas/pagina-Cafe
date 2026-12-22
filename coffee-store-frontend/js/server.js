const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require('dotenv').config();
const { MercadoPagoConfig, Preference } = require("mercadopago");
 
const API_BASE_URL = process.env.API_BASE_URL;
if (!API_BASE_URL) {
  throw new Error("API_BASE_URL must be set in the frontend environment.");
}

const app = express();
app.use(express.json());
app.use(cors());
 
// __dirname es js/, subimos un nivel para llegar a la raíz
const ROOT = path.join(__dirname, '..');
const SITE_CONFIG = fs.readFileSync(path.join(ROOT, 'config', 'site.config.js'), 'utf8');

app.get('/config/site.config.js', (req, res) => {
  const runtimeConfig = {
    API_BASE_URL,
    CLOUDINARY_UPLOAD_URL: process.env.CLOUDINARY_UPLOAD_URL || '',
    CLOUDINARY_UPLOAD_PRESET: process.env.CLOUDINARY_UPLOAD_PRESET || ''
  };
  res.type('application/javascript').send(
    `window.SITE_RUNTIME_CONFIG = Object.freeze(${JSON.stringify(runtimeConfig)});\n${SITE_CONFIG}`
  );
});
 
app.get('/', (req, res) => {
  res.sendFile(path.join(ROOT, 'index.html'));
});
 
app.post("/create_preference", async (req, res) => {
  try {
    const accessToken = process.env.PAYMENT_ACCESS_TOKEN;
    const baseUrl = process.env.BASE_URL?.replace(/\/+$/, '');
    if (!accessToken) {
      return res.status(500).json({ error: "PAYMENT_ACCESS_TOKEN is not configured" });
    }
    if (!baseUrl) {
      return res.status(500).json({ error: "BASE_URL is not configured" });
    }
 
    const client = new MercadoPagoConfig({ accessToken });
    const preference = new Preference(client);
    const itemsLimpios = req.body.items.map(item => ({
      title: item.title,
      unit_price: Number(item.unit_price),
      quantity: Number(item.quantity),
      currency_id: process.env.CURRENCY || "COP"
    }));
 
    const result = await preference.create({
      body: {
        items: itemsLimpios,
        back_urls: {
          success: `${baseUrl}/catalogo.html`,
          failure: `${baseUrl}/catalogo.html`,
          pending: `${baseUrl}/catalogo.html`,
        },
        // auto_return: "approved", // redirige automáticamente si el pago fue exitoso
      },
    });
 
    console.log("¡ÉXITO! Link generado:", result.init_point);
    res.json({ init_point: result.init_point });
 
  } catch (error) {
    console.error("Error detallado en Mercado Pago:", error);
    res.status(500).json({ error: error.message });
  }
});

app.use(express.static(ROOT));
 
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Frontend server listening on port ${PORT}`);
});