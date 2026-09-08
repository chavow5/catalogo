import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CatalogoProvider, useCatalogo } from "./context/CatalogoContext"
import { CarritoProvider } from "./context/CarritoContext"
import Header from "./components/Header"
import HeroSection from "./components/HeroSection"
import CategoryTabs from "./components/CategoryTabs"
import { ProductCard } from "./components/ProductCard"
import CartSidebar from "./components/CartSidebar"
import Footer from "./components/Footer"
import SorteoSection from "./components/SorteoSection"
import BannerHotSale from "./components/BannerHotSale"
import { config } from "./config/local"
import { FiRefreshCw, FiAlertCircle } from "react-icons/fi"

const animGrilla = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
}

function AppContent() {
  const { categoriasExtendidas, cargando, error, recargar } = useCatalogo()

  const [categoriaActivaId, setCategoriaActivaId] = useState(null)
  const [filtroActivo, setFiltroActivo] = useState("todas")

  // Cuando carguen las categorías, seleccionamos la primera disponible
  useEffect(() => {
    if (categoriasExtendidas.length > 0) {
      if (!categoriaActivaId || !categoriasExtendidas.some((c) => c.id === categoriaActivaId)) {
        setCategoriaActivaId(categoriasExtendidas[0].id)
      }
    }
  }, [categoriasExtendidas, categoriaActivaId])

  // Reseteamos el filtro interno cada vez que cambiamos de categoría
  useEffect(() => {
    setFiltroActivo("todas")
  }, [categoriaActivaId])

  const categoriaActiva = categoriasExtendidas.find((c) => c.id === categoriaActivaId)

  const productosRender = () => {
    if (!categoriaActiva) return []
    const prods = categoriaActiva.productos.filter((p) => p.disponible)

    if (categoriaActiva.filtros && filtroActivo !== "todas") {
      return prods.filter((p) => p.etiquetaFiltro === filtroActivo)
    }

    return prods
  }

  return (
    <>
      <Header />
      <CartSidebar />

      <main className="min-h-screen">
        <HeroSection />
        <BannerHotSale />
        <SorteoSection />

        <section className="max-w-6xl mx-auto px-4 py-10">
          {cargando ? (
            <div className="py-24 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 border-4 border-naranja-500/20 border-t-naranja-500 rounded-full animate-spin mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Cargando menú...</h3>
              <p className="text-white/50 text-sm">
                Sincronizando los productos y precios más actualizados.
              </p>
            </div>
          ) : error ? (
            <div className="py-16 max-w-lg mx-auto text-center px-4 bg-oscuro-800/60 border border-naranja-500/20 rounded-2xl p-8 backdrop-blur-sm">
              <div className="text-5xl mb-4">📋</div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Estamos actualizando nuestra carta
              </h3>
              <p className="text-white/60 text-sm mb-6">
                En este momento estamos sincronizando los precios y productos. ¡Consultanos o hacé tu pedido directamente por WhatsApp!
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                    "¡Hola! Quería consultar la carta y hacer un pedido."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-all duration-200 shadow-lg shadow-green-600/20 flex items-center justify-center gap-2"
                >
                  <span>💬</span>
                  <span>Pedir por WhatsApp</span>
                </a>
                <button
                  onClick={recargar}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-oscuro-700 hover:bg-oscuro-600 text-white/80 border border-white/10 font-medium transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <FiRefreshCw size={15} />
                  <span>Reintentar</span>
                </button>
              </div>
              {import.meta.env.DEV && (
                <div className="mt-8 p-3 rounded-lg bg-red-950/40 border border-red-500/20 text-xs text-red-300 text-left">
                  <p className="font-bold mb-1 flex items-center gap-1.5">
                    <FiAlertCircle size={14} />
                    <span>Aviso para desarrollo:</span>
                  </p>
                  <p>{error}</p>
                </div>
              )}
            </div>
          ) : (
            <>
              <CategoryTabs
                categorias={categoriasExtendidas}
                categoriaActivaId={categoriaActivaId}
                setCategoriaActivaId={setCategoriaActivaId}
              />

              <AnimatePresence mode="wait">
                {categoriaActiva && (
                  <motion.div
                    key={categoriaActiva.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                  >
                    {/* Cabecera dinámica de la categoría */}
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                          <span>{categoriaActiva.emoji}</span>
                          <span>{categoriaActiva.nombre}</span>
                        </h2>
                        {categoriaActiva.descripcion && (
                          <p className="text-white/40 text-sm mt-1">
                            {categoriaActiva.descripcion}
                          </p>
                        )}
                      </div>

                      {/* Renderizar Filtros si la categoría los provee */}
                      {categoriaActiva.filtros && categoriaActiva.filtros.length > 0 && (
                        <div className="flex gap-2">
                          {categoriaActiva.filtros.map((f) => (
                            <button
                              key={f.id}
                              onClick={() => setFiltroActivo(f.id)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold scrollbar-hide whitespace-nowrap transition-all duration-200 border
                                ${
                                  filtroActivo === f.id
                                    ? "bg-naranja-500 border-naranja-500 text-white"
                                    : "border-white/10 text-white/50 hover:border-white/30"
                                }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Grilla Genérica de Productos */}
                    <motion.div
                      variants={animGrilla}
                      initial="hidden"
                      animate="visible"
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                    >
                      {productosRender().map((producto) => (
                        <ProductCard
                          key={producto.id}
                          producto={producto}
                          categoriaId={producto.categoriaOriginalId || categoriaActiva.id}
                        />
                      ))}

                      {productosRender().length === 0 && (
                        <div className="col-span-full text-center py-10 text-white/30">
                          No hay productos disponibles en esta sección actualmente.
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </section>

        <Footer />
      </main>
    </>
  )
}

export default function App() {
  return (
    <CatalogoProvider>
      <CarritoProvider>
        <AppContent />
      </CarritoProvider>
    </CatalogoProvider>
  )
}
