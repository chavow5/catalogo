import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FiX, FiPlus, FiEdit2, FiTrash2, FiDownload, FiUpload, 
  FiRefreshCw, FiImage, FiSmile, FiEye, FiEyeOff, FiCheck, FiChevronRight 
} from "react-icons/fi"
import { useCatalog } from "../context/useCatalog"
import toast from "react-hot-toast"

export default function AdminPanel({ onClose }) {
  const { 
    categorias, 
    actualizarProducto, 
    agregarProducto, 
    eliminarProducto, 
    restablecerCatalogo, 
    importarCatalogo, 
    exportarCatalogo 
  } = useCatalog()

  const [activeCatId, setActiveCatId] = useState(categorias[0]?.id || "")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null) // null = agregando nuevo, objeto = editando

  // Campos del formulario
  const [nombre, setNombre] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [precioBase, setPrecioBase] = useState("")
  const [emoji, setEmoji] = useState("")
  const [imagen, setImagen] = useState("")
  const [disponible, setDisponible] = useState(true)
  const [variantes, setVariantes] = useState([]) // Para soportar variantes si existieran
  const [tipo, setTipo] = useState("simple") // simple o combo
  const [opcionesDe, setOpcionesDe] = useState("")
  const [cantidadCombo, setCantidadCombo] = useState("")
  const [filtroCombo, setFiltroCombo] = useState("")

  const fileInputRef = useRef(null)
  const importInputRef = useRef(null)

  const activeCategory = categorias.find((c) => c.id === activeCatId)

  // Función para comprimir y redimensionar la imagen a max 300px
  const processImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = (e) => {
        const img = new Image()
        img.src = e.target.result
        img.onload = () => {
          const canvas = document.createElement("canvas")
          const MAX_DIM = 300
          let width = img.width
          let height = img.height

          if (width > height) {
            if (width > MAX_DIM) {
              height = Math.round((height * MAX_DIM) / width)
              width = MAX_DIM
            }
          } else {
            if (height > MAX_DIM) {
              width = Math.round((width * MAX_DIM) / height)
              height = MAX_DIM
            }
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext("2d")
          ctx.drawImage(img, 0, 0, width, height)
          
          // Comprimir como JPEG al 75% de calidad para ahorrar espacio
          const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75)
          resolve(compressedBase64)
        }
        img.onerror = reject
      }
      reader.onerror = reject
    })
  }

  const handleImageChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    try {
      const compressed = await processImage(file)
      setImagen(compressed)
      toast.success("Imagen procesada y optimizada con éxito")
    } catch (err) {
      console.error(err)
      toast.error("Error al procesar la imagen")
    }
  }

  const handleOpenAdd = () => {
    setEditingProduct(null)
    setNombre("")
    setDescripcion("")
    setPrecioBase("")
    setEmoji("🥟")
    setImagen("")
    setDisponible(true)
    setVariantes([])
    setTipo("simple")
    setOpcionesDe("cat-empanadas")
    setCantidadCombo(12)
    setFiltroCombo("")
    setDrawerOpen(true)
  }

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod)
    setNombre(prod.nombre || "")
    setDescripcion(prod.descripcion || "")
    setPrecioBase(prod.precioBase !== undefined ? prod.precioBase : "")
    setEmoji(prod.emoji || "🥟")
    setImagen(prod.imagen || "")
    setDisponible(prod.disponible !== undefined ? prod.disponible : true)
    setVariantes(prod.variantes ? JSON.parse(JSON.stringify(prod.variantes)) : [])
    setTipo(prod.tipo || "simple")
    setOpcionesDe(prod.opcionesDe || "")
    setCantidadCombo(prod.cantidadCombo || "")
    setFiltroCombo(prod.filtroCombo || "")
    setDrawerOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()

    if (!nombre.trim()) {
      toast.error("El nombre es requerido")
      return
    }

    const payload = {
      nombre,
      descripcion,
      emoji,
      imagen,
      disponible,
      tipo,
    }

    // Agregar precio o variantes
    if (variantes.length > 0) {
      payload.variantes = variantes
      payload.precioBase = undefined
    } else {
      payload.precioBase = Number(precioBase) || 0
      payload.variantes = undefined
    }

    // Combo configurations
    if (tipo === "combo") {
      payload.opcionesDe = opcionesDe
      payload.cantidadCombo = Number(cantidadCombo) || 6
      if (filtroCombo) payload.filtroCombo = filtroCombo
    } else {
      payload.opcionesDe = undefined
      payload.cantidadCombo = undefined
      payload.filtroCombo = undefined
    }

    if (editingProduct) {
      // Editar
      actualizarProducto(activeCatId, editingProduct.id, payload)
      toast.success("Producto actualizado")
    } else {
      // Crear
      agregarProducto(activeCatId, payload)
      toast.success("Producto creado con éxito")
    }

    setDrawerOpen(false)
  }

  const handleDelete = (prodId, prodName) => {
    if (window.confirm(`¿Estás seguro que deseas eliminar "${prodName}"?`)) {
      eliminarProducto(activeCatId, prodId)
      toast.success("Producto eliminado")
    }
  }

  const handleToggleDisponible = (prod) => {
    const nuevoEstado = !prod.disponible
    actualizarProducto(activeCatId, prod.id, { disponible: nuevoEstado })
    toast.success(`${prod.nombre} ahora está ${nuevoEstado ? "Disponible" : "Pausado"}`)
  }

  // Manejo de variantes
  const handleAddVariante = () => {
    setVariantes([...variantes, { id: `var-${Date.now()}`, nombre: "", precio: 0 }])
  }

  const handleRemoveVariante = (index) => {
    setVariantes(variantes.filter((_, i) => i !== index))
  }

  const handleVarianteChange = (index, field, val) => {
    const updated = variantes.map((v, i) => {
      if (i !== index) return v
      return { ...v, [field]: field === "precio" ? Number(val) || 0 : val }
    })
    setVariantes(updated)
  }

  // Importar JSON
  const handleImportClick = () => {
    importInputRef.current.click()
  }

  const handleImportFile = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const json = JSON.parse(evt.target.result)
        if (importarCatalogo(json)) {
          toast.success("Catálogo importado correctamente")
          if (json.length > 0) setActiveCatId(json[0].id)
        } else {
          toast.error("El formato del JSON no es válido")
        }
      } catch (err) {
        toast.error("Error al parsear el archivo JSON")
      }
    }
    reader.readAsText(file)
    e.target.value = null // reset input
  }

  const handleResetCatalog = () => {
    if (window.confirm("¿Seguro que querés restablecer todo el catálogo por defecto? Se perderán todas tus modificaciones.")) {
      restablecerCatalogo()
      toast.success("Catálogo restablecido al original")
    }
  }

  return (
    <div className="min-h-screen bg-oscuro-900 text-white relative flex flex-col pt-16">
      {/* Botonera superior de administración */}
      <div className="border-b border-white/10 bg-oscuro-800/80 backdrop-blur-md sticky top-16 z-40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-naranja-500/20 text-naranja-400">
            🔧
          </span>
          <h2 className="text-lg font-bold text-white">Panel de Control</h2>
          <span className="text-[10px] bg-white/10 text-white/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
            Admin
          </span>
        </div>

        {/* Acciones del catálogo */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleResetCatalog}
            className="flex items-center gap-1.5 text-xs bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/20 text-white/70 hover:text-red-400 px-3 py-1.5 rounded-xl transition-all"
            title="Restablecer menú por defecto"
          >
            <FiRefreshCw size={13} />
            <span>Restablecer</span>
          </button>

          <button
            onClick={handleImportClick}
            className="flex items-center gap-1.5 text-xs bg-white/5 hover:bg-naranja-500/10 border border-white/10 hover:border-naranja-500/20 text-white/70 hover:text-naranja-400 px-3 py-1.5 rounded-xl transition-all"
          >
            <FiUpload size={13} />
            <span>Importar JSON</span>
          </button>
          <input
            type="file"
            ref={importInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden"
          />

          <button
            onClick={exportarCatalogo}
            className="flex items-center gap-1.5 text-xs bg-white/5 hover:bg-naranja-500/10 border border-white/10 hover:border-naranja-500/20 text-white/70 hover:text-naranja-400 px-3 py-1.5 rounded-xl transition-all"
          >
            <FiDownload size={13} />
            <span>Exportar JSON</span>
          </button>

          <div className="w-[1px] h-6 bg-white/10 mx-1" />

          <button
            onClick={onClose}
            className="flex items-center gap-1 text-xs bg-naranja-500 hover:bg-naranja-600 text-white px-4 py-1.5 rounded-xl font-semibold shadow-lg shadow-naranja-500/20 transition-all"
          >
            <span>Ver Tienda</span>
            <FiChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="max-w-6xl mx-auto w-full px-4 py-6 flex-1 flex flex-col md:flex-row gap-6">
        
        {/* Sidebar Categorías */}
        <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
          <span className="text-[10px] text-white/30 font-bold uppercase tracking-wider px-2">Categorías</span>
          <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible gap-1 scrollbar-hide">
            {categorias.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCatId(cat.id)}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 border whitespace-nowrap md:whitespace-normal
                  ${activeCatId === cat.id
                    ? "bg-naranja-500 border-naranja-500 text-white shadow-md shadow-naranja-500/15"
                    : "bg-white/5 border-white/5 text-white/60 hover:bg-white/10 hover:border-white/10"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{cat.emoji}</span>
                  <span>{cat.nombre}</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full md:block hidden
                  ${activeCatId === cat.id ? "bg-white/20 text-white" : "bg-white/5 text-white/40"}`}>
                  {cat.productos.length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Listado de Productos de la Categoría Activa */}
        <div className="flex-1 flex flex-col gap-4">
          {activeCategory && (
            <>
              {/* Header de Categoría */}
              <div className="bg-glass rounded-3xl p-5 border border-white/5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span>{activeCategory.emoji}</span>
                    <span>{activeCategory.nombre}</span>
                  </h3>
                  <p className="text-white/40 text-xs mt-1">{activeCategory.descripcion}</p>
                </div>

                <button
                  onClick={handleOpenAdd}
                  className="flex items-center gap-1.5 text-sm bg-naranja-500/15 border border-naranja-500/30 hover:bg-naranja-500 text-naranja-400 hover:text-white px-4 py-2 rounded-xl transition-all duration-200 font-bold active:scale-95"
                >
                  <FiPlus size={16} />
                  <span>Agregar Producto</span>
                </button>
              </div>

              {/* Grilla de productos — key fuerza remontaje al cambiar de categoría */}
              <div key={activeCatId} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeCategory.productos.map((prod) => {
                  const tieneVar = prod.variantes && prod.variantes.length > 0
                  return (
                    <div 
                      key={`${activeCatId}-${prod.id}`}
                      className={`bg-glass border rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all duration-200
                        ${prod.disponible 
                          ? "border-white/5 hover:border-naranja-500/20" 
                          : "border-white/5 opacity-60 bg-black/40"
                        }`}
                    >
                      <div>
                        {/* Status + Imagen */}
                        <div className="flex items-start justify-between mb-3">
                          <button
                            onClick={() => handleToggleDisponible(prod)}
                            className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full transition-all border
                              ${prod.disponible
                                ? "bg-green-500/10 border-green-500/25 text-green-400"
                                : "bg-white/10 border-white/10 text-white/40"
                              }`}
                          >
                            {prod.disponible ? <FiEye size={10} /> : <FiEyeOff size={10} />}
                            <span>{prod.disponible ? "Disponible" : "Pausado"}</span>
                          </button>

                          <span className="text-3xl">{prod.emoji}</span>
                        </div>

                        {/* Textos */}
                        <h4 className="font-bold text-white text-sm line-clamp-1">{prod.nombre}</h4>
                        <p className="text-white/40 text-xs mt-1 line-clamp-2 min-h-[32px]">{prod.descripcion || "Sin descripción"}</p>

                        {/* Precios */}
                        <div className="mt-3">
                          {tieneVar ? (
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] text-white/30 uppercase font-bold tracking-wider">Variantes:</span>
                              {prod.variantes.map((v) => (
                                <div key={v.id} className="flex justify-between items-center text-xs">
                                  <span className="text-white/60">{v.nombre}:</span>
                                  <span className="text-naranja-400 font-bold">${v.precio.toLocaleString("es-AR")}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-white/40">Precio base:</span>
                              <span className="text-naranja-400 font-bold text-base">
                                ${prod.precioBase?.toLocaleString("es-AR")}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Imagen si posee */}
                      {prod.imagen && (
                        <div className="w-full h-24 rounded-lg overflow-hidden border border-white/10 relative">
                          <img 
                            src={prod.imagen} 
                            alt={prod.nombre} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {/* Acciones */}
                      <div className="flex items-center gap-2 border-t border-white/5 pt-3 mt-auto">
                        <button
                          onClick={() => handleOpenEdit(prod)}
                          className="flex-1 flex items-center justify-center gap-1 text-xs bg-white/5 hover:bg-white/10 text-white/80 py-2 rounded-xl transition-all border border-white/5"
                        >
                          <FiEdit2 size={12} />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={() => handleDelete(prod.id, prod.nombre)}
                          className="flex-none p-2 bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-400 rounded-xl transition-all border border-white/5"
                          title="Eliminar producto"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })}

                {activeCategory.productos.length === 0 && (
                  <div className="col-span-full py-16 text-center text-white/30 text-sm border border-dashed border-white/10 rounded-2xl">
                    No hay productos en esta categoría. ¡Agrega el primero!
                  </div>
                )}
              </div>
            </>
          )}
        </div>

      </div>

      {/* Drawer Lateral (Slide-in) para Crear/Editar */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-screen max-w-md bg-oscuro-800 border-l border-white/10 flex flex-col shadow-2xl relative"
              >
                {/* Header Drawer */}
                <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between bg-oscuro-900">
                  <h3 className="font-bold text-lg text-white">
                    {editingProduct ? "Editar Producto" : "Nuevo Producto"}
                  </h3>
                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="p-1.5 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                {/* Formulario */}
                <form onSubmit={handleSave} className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-5">
                  
                  {/* Nombre */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/50 font-bold uppercase tracking-wider">Nombre del Producto *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Empanada de Pollo"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      className="bg-oscuro-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-naranja-500 text-white"
                    />
                  </div>

                  {/* Descripción */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/50 font-bold uppercase tracking-wider">Descripción</label>
                    <textarea
                      placeholder="Ej: Pollo desmenuzado con verdeo y morrón..."
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                      rows={3}
                      className="bg-oscuro-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-naranja-500 text-white resize-none"
                    />
                  </div>

                  {/* Emoji + Tipo */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-white/50 font-bold uppercase tracking-wider flex items-center gap-1">
                        <FiSmile size={12} />
                        <span>Emoji</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: 🥟"
                        value={emoji}
                        onChange={(e) => setEmoji(e.target.value)}
                        className="bg-oscuro-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-naranja-500 text-white text-center"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-white/50 font-bold uppercase tracking-wider">Tipo</label>
                      <select
                        value={tipo}
                        onChange={(e) => setTipo(e.target.value)}
                        className="bg-oscuro-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-naranja-500 text-white"
                      >
                        <option value="simple">Simple / Estándar</option>
                        <option value="combo">Combo / Promoción</option>
                      </select>
                    </div>
                  </div>

                  {/* Configuración especial de Combo */}
                  {tipo === "combo" && (
                    <div className="bg-oscuro-900/50 border border-white/5 rounded-2xl p-4 flex flex-col gap-4">
                      <span className="text-[10px] text-naranja-400 font-bold uppercase tracking-wider">Configuración de Combo</span>
                      
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-white/40">Elegir productos de la categoría:</label>
                        <select
                          value={opcionesDe}
                          onChange={(e) => setOpcionesDe(e.target.value)}
                          className="bg-oscuro-900 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-naranja-500 text-white"
                        >
                          {categorias.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs text-white/40">Cantidad Combo:</label>
                          <input
                            type="number"
                            min="1"
                            value={cantidadCombo}
                            onChange={(e) => setCantidadCombo(e.target.value)}
                            className="bg-oscuro-900 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-naranja-500 text-white"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs text-white/40">Etiqueta Filtro (Opcional):</label>
                          <input
                            type="text"
                            placeholder="Ej: comun"
                            value={filtroCombo}
                            onChange={(e) => setFiltroCombo(e.target.value)}
                            className="bg-oscuro-900 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-naranja-500 text-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Variantes vs Precio Base */}
                  <div className="border-t border-white/5 pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-white/50 font-bold uppercase tracking-wider">Estructura de Precios</span>
                      {variantes.length === 0 && (
                        <button
                          type="button"
                          onClick={handleAddVariante}
                          className="text-[10px] text-naranja-400 hover:text-naranja-300 font-bold uppercase tracking-wide border border-naranja-500/25 hover:border-naranja-500/50 bg-naranja-500/5 px-2.5 py-1 rounded-lg"
                        >
                          Usar Variantes
                        </button>
                      )}
                    </div>

                    {variantes.length > 0 ? (
                      <div className="flex flex-col gap-3 bg-oscuro-900/50 border border-white/5 rounded-2xl p-4">
                        <span className="text-[10px] text-naranja-400 font-bold uppercase tracking-wider">Variantes de Precios</span>
                        
                        {variantes.map((v, idx) => (
                          <div key={v.id} className="flex gap-2 items-center">
                            <input
                              type="text"
                              required
                              placeholder="Ej: Grande"
                              value={v.nombre}
                              onChange={(e) => handleVarianteChange(idx, "nombre", e.target.value)}
                              className="flex-1 bg-oscuro-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                            />
                            <div className="relative w-28">
                              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40 text-xs">$</span>
                              <input
                                type="number"
                                required
                                min="0"
                                placeholder="Precio"
                                value={v.precio}
                                onChange={(e) => handleVarianteChange(idx, "precio", e.target.value)}
                                className="w-full bg-oscuro-900 border border-white/10 rounded-xl pl-6 pr-3 py-2 text-xs text-white"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveVariante(idx)}
                              className="text-white/40 hover:text-red-400 p-1.5"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={handleAddVariante}
                          className="flex items-center justify-center gap-1 text-[11px] text-white/60 hover:text-white border border-dashed border-white/10 hover:border-white/20 py-2 rounded-xl transition-all mt-1"
                        >
                          <FiPlus size={12} />
                          <span>Agregar otra variante</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setVariantes([])}
                          className="text-[10px] text-white/30 hover:text-white/50 text-center mt-1 underline"
                        >
                          Volver a precio fijo simple
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-white/40">Precio Base ($) *</label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-sm">$</span>
                          <input
                            type="number"
                            required
                            min="0"
                            placeholder="Ej: 2500"
                            value={precioBase}
                            onChange={(e) => setPrecioBase(e.target.value)}
                            className="w-full bg-oscuro-900 border border-white/10 rounded-xl pl-8 pr-4 py-2.5 text-sm focus:outline-none focus:border-naranja-500 text-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Imagen */}
                  <div className="border-t border-white/5 pt-4 flex flex-col gap-2">
                    <label className="text-xs text-white/50 font-bold uppercase tracking-wider flex items-center gap-1">
                      <FiImage size={12} />
                      <span>Imagen del Producto</span>
                    </label>
                    
                    {imagen ? (
                      <div className="relative rounded-2xl overflow-hidden border border-white/10 w-full h-40 bg-black/40">
                        <img src={imagen} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImagen("")}
                          className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-colors"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    ) : (
                      <div 
                        onClick={() => fileInputRef.current.click()}
                        className="border-2 border-dashed border-white/10 hover:border-naranja-500/40 hover:bg-naranja-500/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200"
                      >
                        <div className="p-3 rounded-full bg-white/5 text-white/40">
                          <FiImage size={24} />
                        </div>
                        <span className="text-xs text-white/60 font-semibold">Haz clic para subir o arrastra</span>
                        <span className="text-[10px] text-white/30">Límite sugerido: JPG, PNG. Optimizado en el navegador</span>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>

                  {/* Disponibilidad */}
                  <div className="border-t border-white/5 pt-4 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-white/50 font-bold uppercase tracking-wider block">Disponibilidad inicial</span>
                      <span className="text-[10px] text-white/30 block mt-0.5">Controla si el producto figura en la grilla del catálogo</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDisponible(!disponible)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none border
                        ${disponible 
                          ? "bg-naranja-500 border-naranja-500" 
                          : "bg-oscuro-900 border-white/10"
                        }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                          ${disponible ? "translate-x-6" : "translate-x-1"}`}
                      />
                    </button>
                  </div>

                </form>

                {/* Footer Drawer */}
                <div className="p-6 border-t border-white/5 bg-oscuro-900 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="flex-1 py-3 border border-white/10 hover:bg-white/5 text-white rounded-xl text-sm font-semibold transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="flex-1 py-3 bg-naranja-500 hover:bg-naranja-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-naranja-500/20 transition-all active:scale-97 flex items-center justify-center gap-1.5"
                  >
                    <FiCheck size={16} />
                    <span>{editingProduct ? "Guardar" : "Crear"}</span>
                  </button>
                </div>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
