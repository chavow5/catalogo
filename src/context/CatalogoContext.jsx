import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { config } from "../config/local";
import { cargarCatalogoDesdeSheets } from "../data/menuLoader";

const CatalogoContext = createContext();

export function CatalogoProvider({ children }) {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarDatos = async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await cargarCatalogoDesdeSheets(config.sheetsUrl);
      setCategorias(datos);
    } catch (err) {
      console.error("Error al cargar catálogo desde Google Sheets:", err);
      setError(err.message || "No se pudo cargar el catálogo.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const categoriasExtendidas = useMemo(() => {
    if (!categorias || categorias.length === 0) return [];
    return [
      ...categorias,
      {
        id: "cat-todos",
        nombre: "Todos",
        emoji: "🌟",
        descripcion: "Todo nuestro menú en un solo lugar",
        productos: categorias.flatMap((c) =>
          c.productos.map((p) => ({ ...p, categoriaOriginalId: c.id }))
        ),
      },
    ];
  }, [categorias]);

  return (
    <CatalogoContext.Provider
      value={{
        categorias,
        categoriasExtendidas,
        cargando,
        error,
        recargar: cargarDatos,
      }}
    >
      {children}
    </CatalogoContext.Provider>
  );
}

export function useCatalogo() {
  const context = useContext(CatalogoContext);
  if (!context) {
    throw new Error("useCatalogo debe usarse dentro de un CatalogoProvider");
  }
  return context;
}

