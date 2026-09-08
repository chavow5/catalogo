// variables de entorno del local
// se cargan desde .env.local (dev) o Vercel (producción)
export const config = {
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO || "3804201334",
  nombreLocal: import.meta.env.VITE_NOMBRE_LOCAL || "La Huella",
  descripcion: import.meta.env.VITE_DESCRIPCION_LOCAL || "Especialistas en sabor",
  eslogan: import.meta.env.VITE_ESLOGAN || "El sabor que te marca",
  direccion: import.meta.env.VITE_DIRECCION || "",
  horario: import.meta.env.VITE_HORARIO || "Mar a Dom · 12:00 - 23:00",
  instagram: import.meta.env.VITE_INSTAGRAM || "",

  // URL pública del CSV de Google Sheets (Archivo > Compartir > Publicar en la web > formato CSV)
  sheetsUrl: import.meta.env.VITE_SHEETS_CSV_URL || "",
  sheetsUrl: import.meta.env.VITE_SHEETS_CSV_URL || "https://docs.google.com/spreadsheets/d/e/2PACX-1vQSKz38vSJAJx_4hwNbzUrHv9m02W7L5Lpq1mKn9bKqVot67gNK3pJ7X-Tarky4hKIwjDU6xO8ImGoH/pub?output=csv",

  // Promociones configurables del local
  // true = activa el descuento automático agrupando múltiplos de la cantidad mínima

  // aca se puede armar un descuento por cantidad de  $$ 
  // por ejemplo 10% de descuento en monto total

  // configirar descuento por total
  // si el total es mayor a X cantidad de $$ se aplica un descuento del Y%

  promociones: {
    activa: true,
    // ID de la categoría a la que aplica la promo (ej: "cat-empanadas")
    categoriaId: "cat-empanadas",
    cantidadMinima: 6, // múltiplo (ej: docena, media docena)
    precioPromocionalUnitario: 1850, // 1850 x 12 = 22200 (para poder redondear a 22mil) y 1850 x 6 = 11100
    nombrePromoMostrado: "Precio Promo" // el nombre que sale en el ticket/carrito
  },

  // Sorteo / Giveaway
  sorteo: {
    activo: false,                           // false = oculta toda la sección
    fechaInicio: "2026-05-16T00:00:00",      // cuando empieza el sorteo
    premio: "¡Premio sorpresa! 🎁",
    descripcion: "Hacé tu pedido y participás automáticamente en el sorteo.",
  }
}
