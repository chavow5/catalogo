import { createContext, useState, useEffect, useCallback } from "react"
import { categorias as defaultCategorias } from "../data/productos"

export const CatalogContext = createContext()

const LOCAL_STORAGE_KEY = "huella_modified_catalog"

export function CatalogProvider({ children }) {
  const [categorias, setCategorias] = useState(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error("Error cargando catálogo desde localStorage:", error)
    }
    // Hacemos una copia profunda de los datos por defecto para evitar mutaciones directas
    return JSON.parse(JSON.stringify(defaultCategorias))
  })

  // Guardar en localStorage cada vez que cambia el catálogo
  const guardarEnStorage = (nuevoCatalogo) => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nuevoCatalogo))
  }

  // Actualizar un producto existente
  const actualizarProducto = useCallback((categoriaId, productoId, datosActualizados) => {
    setCategorias((prev) => {
      const nuevo = prev.map((cat) => {
        if (cat.id !== categoriaId) return cat

        return {
          ...cat,
          productos: cat.productos.map((prod) => {
            if (prod.id !== productoId) return prod
            return { ...prod, ...datosActualizados }
          }),
        }
      })
      guardarEnStorage(nuevo)
      return nuevo
    })
  }, [])

  // Agregar un nuevo producto a una categoría
  const agregarProducto = useCallback((categoriaId, nuevoProducto) => {
    setCategorias((prev) => {
      const nuevo = prev.map((cat) => {
        if (cat.id !== categoriaId) return cat

        // Generar un ID único basado en timestamp si no tiene uno
        const idUnico = nuevoProducto.id || `prod-${Date.now()}`
        const productoConId = { ...nuevoProducto, id: idUnico }

        return {
          ...cat,
          productos: [...cat.productos, productoConId],
        }
      })
      guardarEnStorage(nuevo)
      return nuevo
    })
  }, [])

  // Eliminar un producto
  const eliminarProducto = useCallback((categoriaId, productoId) => {
    setCategorias((prev) => {
      const nuevo = prev.map((cat) => {
        if (cat.id !== categoriaId) return cat

        return {
          ...cat,
          productos: cat.productos.filter((prod) => prod.id !== productoId),
        }
      })
      guardarEnStorage(nuevo)
      return nuevo
    })
  }, [])

  // Restablecer el catálogo al original por defecto
  const restablecerCatalogo = useCallback(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEY)
    const original = JSON.parse(JSON.stringify(defaultCategorias))
    setCategorias(original)
  }, [])

  // Importar un catálogo desde JSON
  const importarCatalogo = useCallback((nuevoCatalogo) => {
    if (Array.isArray(nuevoCatalogo)) {
      setCategorias(nuevoCatalogo)
      guardarEnStorage(nuevoCatalogo)
      return true
    }
    return false
  }, [])

  // Exportar el catálogo a JSON
  const exportarCatalogo = useCallback(() => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(categorias, null, 2))
    const downloadAnchor = document.createElement("a")
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", "catalogo-la-huella.json")
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }, [categorias])

  const value = {
    categorias,
    actualizarProducto,
    agregarProducto,
    eliminarProducto,
    restablecerCatalogo,
    importarCatalogo,
    exportarCatalogo,
  }

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  )
}
