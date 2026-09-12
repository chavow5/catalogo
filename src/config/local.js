// variables de entorno del local
// se cargan desde .env.local (dev) o Vercel (producción)
// export const configs = {
//   whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO || "3804201334",
//   nombreLocal: import.meta.env.VITE_NOMBRE_LOCAL || "La Huella",
//   descripcion: import.meta.env.VITE_DESCRIPCION_LOCAL || "Especialistas en sabor",
//   eslogan: import.meta.env.VITE_ESLOGAN || "El sabor que te marca",
//   direccion: import.meta.env.VITE_DIRECCION || "",
//   horario: import.meta.env.VITE_HORARIO || "Mar a Dom · 12:00 - 23:00",
//   instagram: import.meta.env.VITE_INSTAGRAM || "",

//   // URL pública del CSV de Google Sheets (Archivo > Compartir > Publicar en la web > formato CSV)
//   sheetsUrl: import.meta.env.VITE_SHEETS_CSV_URL || "",
//   sheetsUrl: import.meta.env.VITE_SHEETS_CSV_URL || "https://docs.google.com/spreadsheets/d/e/2PACX-1vQSKz38vSJAJx_4hwNbzUrHv9m02W7L5Lpq1mKn9bKqVot67gNK3pJ7X-Tarky4hKIwjDU6xO8ImGoH/pub?output=csv",


// ============================================================
// CONFIGURACIÓN GENERAL DEL LOCAL / PLANTILLA
// Se carga desde variables de entorno (.env.local o hosting)
// ============================================================

export const config = {
  // Información Básica del Local
  nombreLocal: import.meta.env.VITE_NOMBRE_LOCAL || "La Huella",
  descripcion: import.meta.env.VITE_DESCRIPCION_LOCAL || "Catálogo digital y pedidos online por WhatsApp.",
  eslogan: import.meta.env.VITE_ESLOGAN || "Camino al Buen Sabor - Lo Rico Mancha...",
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO || "", // Ej: "5491112345678" (con código de país, sin '+' ni guiones)
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO || "5493804201334", // Ej: "5491112345678" (con código de país, sin '+' ni guiones)
  direccion: import.meta.env.VITE_DIRECCION || "",
  horario: import.meta.env.VITE_HORARIO || "Consultar horarios",
  instagram: import.meta.env.VITE_INSTAGRAM || "", // Enlace completo o usuario

  // Identidad Visual
  logo: import.meta.env.VITE_LOGO_URL || "/imagenes/logo/logo.svg",
  favicon: import.meta.env.VITE_FAVICON_URL || "/imagenes/logo/logo.svg",
  imagenFondo: import.meta.env.VITE_FONDO_URL || "", // Foto del local (ej: "/imagenes/fondo.jpg" o enlace web)
  logo: import.meta.env.VITE_LOGO_URL || "/imagenes/logo/logo-lahuella.png",
  favicon: import.meta.env.VITE_FAVICON_URL || "/imagenes/logo/logo-lahuella1.png",
  imagenFondo: import.meta.env.VITE_FONDO_URL || "/imagenes/fondo.jpeg", // Foto del local (ej: "/imagenes/fondo.jpg" o enlace web)

  // URL pública del CSV de Google Sheets (Archivo > Compartir > Publicar en la web > formato CSV)
  // Si se deja vacío, la aplicación funcionará con el producto de muestra de src/data/menu.js
  sheetsUrl: import.meta.env.VITE_SHEETS_CSV_URL || "https://docs.google.com/spreadsheets/d/e/2PACX-1vQSKz38vSJAJx_4hwNbzUrHv9m02W7L5Lpq1mKn9bKqVot67gNK3pJ7X-Tarky4hKIwjDU6xO8ImGoH/pub?output=csv",

  // URL del Web App de Google Apps Script para registrar ventas
  registroVentasUrl: import.meta.env.VITE_REGISTRO_VENTAS_URL || "https://script.google.com/macros/s/AKfycbwUQqloJdqbg1AVSFgzQf0bMNbL5d0ysdDjvvhutIVJi0W0sIZRYBN9d20GSYVt6lJViQ/exec",

  // Promociones por cantidad configurables del local
  // true = activa el descuento automático agrupando múltiplos de la cantidad mínima
  promociones: {
    activa: false, // Cambiar a true para activar la promoción automática
    categoriaId: "cat-productos", // ID de la categoría a la que aplica
    cantidadMinima: 6, // Cantidad mínima para aplicar el descuento (ej: media docena, pack)
    precioPromocionalUnitario: 1000, // Precio por unidad al comprar la cantidad mínima o múltiplo
    nombrePromoMostrado: "Precio Promo" // Nombre visible en el ticket/carrito
  },

  // Banner Hot Sale / Oferta destacada temporal
  hotSale: {
    activo: false, // true = muestra el banner superior de oferta
    titulo: "OFERTA POR TIEMPO LIMITADO",
    descripcion: "Aprovechá nuestras promociones exclusivas por tiempo limitado.",
    etiqueta: "TIEMPO LIMITADO"
  },

  // Sorteo / Giveaway
  sorteo: {
    activo: false, // true = activa el bloque de sorteo y countdown
    fechaInicio: "2026-12-31T00:00:00",
    premio: "¡Premio sorpresa! 🎁",
    descripcion: "Hacé tu pedido y participás automáticamente en el sorteo.",
  }
};
