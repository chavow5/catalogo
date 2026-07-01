import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FiX, FiLock, FiEye, FiEyeOff } from "react-icons/fi"
import { config } from "../config/local"
import toast from "react-hot-toast"

export default function AdminAuthModal({ isOpen, onClose, onSuccess }) {
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isError, setIsError] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password === config.adminPassword) {
      toast.success("¡Acceso concedido!")
      setPassword("")
      setIsError(false)
      onSuccess()
      onClose()
    } else {
      setIsError(true)
      toast.error("Contraseña incorrecta")
      // Reset error state after animation finishes so it can be re-triggered
      setTimeout(() => setIsError(false), 500)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={isError ? {
            x: [0, -10, 10, -10, 10, -5, 5, 0],
            transition: { duration: 0.4 }
          } : { opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative z-10 w-full max-w-md bg-oscuro-800 rounded-3xl border border-white/10 shadow-2xl p-6 overflow-hidden"
        >
          {/* Decorative Glow */}
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-naranja-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-dorado-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors"
          >
            <FiX size={18} />
          </button>

          {/* Header */}
          <div className="text-center mb-6 mt-2">
            <div className="w-16 h-16 bg-naranja-500/15 border border-naranja-500/35 rounded-2xl flex items-center justify-center mx-auto mb-4 text-naranja-400">
              <FiLock size={28} className="animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-white">Panel de Administración</h3>
            <p className="text-white/50 text-xs mt-1">
              Ingresá la contraseña para acceder al panel de gestión.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                className={`w-full bg-oscuro-900 border ${
                  isError ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-naranja-500"
                } text-white rounded-xl px-4 py-3 text-sm focus:outline-none transition-all duration-200 pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>

            <button
              type="submit"
              className="w-full bg-naranja-500 hover:bg-naranja-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-naranja-500/25 transition-all duration-200 active:scale-95 text-sm"
            >
              Ingresar
            </button>
          </form>

          {/* Prompt/Help */}
          <div className="text-center mt-4">
            <span className="text-[10px] text-white/30 uppercase tracking-wider">
              Modo seguro · La Huella
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
