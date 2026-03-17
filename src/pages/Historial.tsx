import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface DetalleVenta {
  id: number
  cantidad: number
  precio_unitario: number
  libros: {
    titulo: string
    autor: string
  }
}

interface Venta {
  id: number
  total: number
  metodo_pago: string
  monto_recibido: number
  cambio: number
  created_at: string
  detalle_ventas: DetalleVenta[]
}

export default function Historial() {
  const [ventas, setVentas] = useState<Venta[]>([])
  const [loading, setLoading] = useState(true)
  const [ticketAbierto, setTicketAbierto] = useState<Venta | null>(null)

  useEffect(() => {
    cargarVentas()
  }, [])

  async function cargarVentas() {
    const { data } = await supabase
      .from('ventas')
      .select(`*, detalle_ventas(*, libros(titulo, autor))`)
      .order('created_at', { ascending: false })
    if (data) setVentas(data)
    setLoading(false)
  }

  function formatearFecha(fecha: string) {
    return new Date(fecha).toLocaleString('es-MX', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  const totalDelDia = ventas
    .filter(v => new Date(v.created_at).toDateString() === new Date().toDateString())
    .reduce((sum, v) => sum + v.total, 0)

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">📋 Historial de Ventas</h1>

      {/* Resumen del dia */}
      <div className="bg-purple-700 text-white p-4 rounded shadow mb-6 flex justify-between items-center">
        <div>
          <p className="text-sm opacity-80">Total vendido hoy</p>
          <p className="text-3xl font-bold">${totalDelDia}</p>
        </div>
        <div>
          <p className="text-sm opacity-80">Ventas hoy</p>
          <p className="text-3xl font-bold text-right">
            {ventas.filter(v => new Date(v.created_at).toDateString() === new Date().toDateString()).length}
          </p>
        </div>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : ventas.length === 0 ? (
        <p className="text-gray-500">No hay ventas todavia.</p>
      ) : (
        <div className="space-y-3">
          {ventas.map(venta => (
            <div key={venta.id} className="bg-white rounded shadow p-4 flex justify-between items-center">
              <div>
                <p className="font-semibold">Venta #{venta.id}</p>
                <p className="text-sm text-gray-500">{formatearFecha(venta.created_at)}</p>
                <span className={`text-xs px-2 py-1 rounded-full font-semibold mt-1 inline-block ${venta.metodo_pago === 'efectivo' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                  {venta.metodo_pago === 'efectivo' ? '💵 Efectivo' : '💳 Tarjeta'}
                </span>
              </div>
              <div className="text-right">
                <p className="font-bold text-purple-700 text-lg">${venta.total}</p>
                <button
                  onClick={() => setTicketAbierto(venta)}
                  className="text-sm text-purple-700 hover:underline mt-1"
                >
                  🧾 Ver ticket
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal ticket */}
      {ticketAbierto && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded shadow-lg p-6 w-full max-w-sm">
            <div className="text-center mb-4">
              <h2 className="text-2xl font-bold">📖 Librería Fantasía</h2>
              <p className="text-gray-500 text-sm">Ticket de compra</p>
              <p className="text-gray-400 text-xs mt-1">{formatearFecha(ticketAbierto.created_at)}</p>
              <p className="text-gray-400 text-xs">Venta #{ticketAbierto.id}</p>
            </div>

            <div className="border-t border-dashed pt-3 mb-3">
              {ticketAbierto.detalle_ventas.map(detalle => (
                <div key={detalle.id} className="flex justify-between text-sm mb-1">
                  <span>{detalle.libros.titulo} x{detalle.cantidad}</span>
                  <span>${detalle.precio_unitario * detalle.cantidad}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed pt-3 mb-3">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>${ticketAbierto.total}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>Metodo de pago</span>
                <span>{ticketAbierto.metodo_pago === 'efectivo' ? '💵 Efectivo' : '💳 Tarjeta'}</span>
              </div>
              {ticketAbierto.metodo_pago === 'efectivo' && (
                <>
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Monto recibido</span>
                    <span>${ticketAbierto.monto_recibido}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-green-600 mt-1">
                    <span>Cambio</span>
                    <span>${ticketAbierto.cambio?.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>

            <p className="text-center text-gray-400 text-xs mb-4">Gracias por su compra!</p>

            <button
              onClick={() => setTicketAbierto(null)}
              className="w-full bg-purple-700 text-white py-2 rounded font-bold hover:bg-purple-800"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}