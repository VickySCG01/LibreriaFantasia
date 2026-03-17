import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface Libro {
  id: number
  titulo: string
  autor: string
  precio: number
  stock: number
  categoria_id: number
  categorias: { nombre: string }
}

interface ItemCarrito {
  libro: Libro
  cantidad: number
}

interface Ticket {
  id: number
  fecha: string
  items: ItemCarrito[]
  total: number
  metodoPago: string
  montoRecibido?: number
  cambio?: number
}

export default function Catalogo() {
  const [libros, setLibros] = useState<Libro[]>([])
  const [carrito, setCarrito] = useState<ItemCarrito[]>([])
  const [categoriaActiva, setCategoriaActiva] = useState<string>('Todas')
  const [modalPago, setModalPago] = useState(false)
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'tarjeta'>('efectivo')
  const [montoRecibido, setMontoRecibido] = useState('')
  const [procesando, setProcesando] = useState(false)
  const [ticket, setTicket] = useState<Ticket | null>(null)

  useEffect(() => {
    cargarLibros()
  }, [])

  async function cargarLibros() {
    const { data } = await supabase
      .from('libros')
      .select('*, categorias(nombre)')
      .gt('stock', 0)
    if (data) setLibros(data as Libro[])
  }

  function agregarAlCarrito(libro: Libro) {
    const existe = carrito.find(item => item.libro.id === libro.id)
    if (existe) {
      if (existe.cantidad >= libro.stock) {
        alert('No hay suficiente stock')
        return
      }
      setCarrito(carrito.map(item =>
        item.libro.id === libro.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ))
    } else {
      setCarrito([...carrito, { libro, cantidad: 1 }])
    }
  }

  function quitarDelCarrito(libroId: number) {
    setCarrito(carrito.filter(item => item.libro.id !== libroId))
  }

  const total = carrito.reduce((sum, item) => sum + item.libro.precio * item.cantidad, 0)
  const cambio = metodoPago === 'efectivo' && montoRecibido
    ? parseFloat(montoRecibido) - total
    : 0

  async function procesarVenta() {
    if (metodoPago === 'efectivo' && parseFloat(montoRecibido) < total) {
      alert('El monto recibido es menor al total')
      return
    }
    setProcesando(true)

    const { data: venta } = await supabase
      .from('ventas')
      .insert({
        total,
        metodo_pago: metodoPago,
        monto_recibido: metodoPago === 'efectivo' ? parseFloat(montoRecibido) : total,
        cambio: metodoPago === 'efectivo' ? cambio : 0
      })
      .select()
      .single()

    if (!venta) {
      alert('Error al procesar la venta')
      setProcesando(false)
      return
    }

    await supabase.from('detalle_ventas').insert(
      carrito.map(item => ({
        venta_id: venta.id,
        libro_id: item.libro.id,
        cantidad: item.cantidad,
        precio_unitario: item.libro.precio
      }))
    )

    for (const item of carrito) {
      await supabase
        .from('libros')
        .update({ stock: item.libro.stock - item.cantidad })
        .eq('id', item.libro.id)
    }

    setTicket({
      id: venta.id,
      fecha: new Date().toLocaleString('es-MX', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      }),
      items: [...carrito],
      total,
      metodoPago,
      montoRecibido: metodoPago === 'efectivo' ? parseFloat(montoRecibido) : undefined,
      cambio: metodoPago === 'efectivo' ? cambio : undefined
    })

    setCarrito([])
    setModalPago(false)
    setMontoRecibido('')
    cargarLibros()
    setProcesando(false)
  }

  const categorias = ['Todas', ...Array.from(new Set(libros.map(l => l.categorias?.nombre).filter(Boolean)))]
  const librosFiltrados = categoriaActiva === 'Todas'
    ? libros
    : libros.filter(l => l.categorias?.nombre === categoriaActiva)

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-purple-700 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">📖 Librería Fantasía</h1>
        <div className="flex items-center gap-2">
          <span>🛒</span>
          <span className="bg-white text-purple-700 font-bold px-2 rounded">{carrito.length}</span>
        </div>
      </nav>

      <div className="p-6 grid grid-cols-3 gap-6">
        {/* Libros */}
        <div className="col-span-2">
          <div className="flex gap-2 mb-4 flex-wrap">
            {categorias.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoriaActiva(cat)}
                className={`px-3 py-1 rounded-full text-sm font-semibold ${categoriaActiva === cat ? 'bg-purple-700 text-white' : 'bg-white text-purple-700 border border-purple-700'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {librosFiltrados.map(libro => (
              <div key={libro.id} className="bg-white p-4 rounded shadow">
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                  {libro.categorias?.nombre}
                </span>
                <h3 className="font-bold mt-2">{libro.titulo}</h3>
                <p className="text-sm text-gray-500 mb-2">{libro.autor}</p>
                <div className="flex justify-between items-center">
                  <p className="text-purple-700 font-bold">${libro.precio}</p>
                  <button
                    onClick={() => agregarAlCarrito(libro)}
                    className="bg-purple-700 text-white px-3 py-1 rounded hover:bg-purple-800 text-sm"
                  >
                    ➕ Agregar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carrito */}
        <div>
          <h2 className="text-xl font-bold mb-4">🛒 Mi Carrito</h2>
          {carrito.length === 0 ? (
            <p className="text-gray-500">No hay libros en el carrito.</p>
          ) : (
            <>
              <div className="space-y-2 mb-4">
                {carrito.map(item => (
                  <div key={item.libro.id} className="bg-white p-3 rounded shadow">
                    <p className="font-semibold text-sm">{item.libro.titulo}</p>
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-sm text-gray-500">x{item.cantidad} — ${item.libro.precio * item.cantidad}</p>
                      <button
                        onClick={() => quitarDelCarrito(item.libro.id)}
                        className="text-red-500 text-sm hover:text-red-700"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-purple-700 text-white p-4 rounded shadow">
                <p className="font-bold text-lg mb-3">Total: ${total}</p>
                <button
                  onClick={() => setModalPago(true)}
                  className="bg-white text-purple-700 font-bold w-full py-2 rounded hover:bg-gray-100"
                >
                  💰 Proceder al pago
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal de pago */}
      {modalPago && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">💳 Método de Pago</h2>

            <div className="flex gap-3 mb-4">
              <button
                onClick={() => setMetodoPago('efectivo')}
                className={`flex-1 py-2 rounded font-semibold border-2 ${metodoPago === 'efectivo' ? 'border-purple-700 bg-purple-50 text-purple-700' : 'border-gray-200'}`}
              >
                💵 Efectivo
              </button>
              <button
                onClick={() => setMetodoPago('tarjeta')}
                className={`flex-1 py-2 rounded font-semibold border-2 ${metodoPago === 'tarjeta' ? 'border-purple-700 bg-purple-50 text-purple-700' : 'border-gray-200'}`}
              >
                💳 Tarjeta
              </button>
            </div>

            {metodoPago === 'efectivo' && (
              <div className="mb-4">
                <label className="text-sm text-gray-600 mb-1 block">Monto recibido</label>
                <input
                  type="number"
                  className="border p-2 rounded w-full"
                  placeholder="$0.00"
                  value={montoRecibido}
                  onChange={e => setMontoRecibido(e.target.value)}
                />
                {montoRecibido && parseFloat(montoRecibido) >= total && (
                  <p className="text-green-600 font-bold mt-2">
                    Cambio: ${(parseFloat(montoRecibido) - total).toFixed(2)}
                  </p>
                )}
                {montoRecibido && parseFloat(montoRecibido) < total && (
                  <p className="text-red-500 mt-2">Monto insuficiente</p>
                )}
              </div>
            )}

            <div className="bg-gray-50 p-3 rounded mb-4">
              <p className="font-bold text-lg">Total: ${total}</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setModalPago(false); setMontoRecibido('') }}
                className="flex-1 py-2 rounded border border-gray-300 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={procesarVenta}
                disabled={procesando || (metodoPago === 'efectivo' && (!montoRecibido || parseFloat(montoRecibido) < total))}
                className="flex-1 py-2 rounded bg-purple-700 text-white font-bold hover:bg-purple-800 disabled:opacity-50"
              >
                {procesando ? 'Procesando...' : 'Confirmar Pago'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket */}
      {ticket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded shadow-lg p-6 w-full max-w-sm">
            <div className="text-center mb-4">
              <h2 className="text-2xl font-bold">📖 Librería Fantasía</h2>
              <p className="text-gray-500 text-sm">Ticket de compra</p>
              <p className="text-gray-400 text-xs mt-1">{ticket.fecha}</p>
              <p className="text-gray-400 text-xs">Venta #{ticket.id}</p>
            </div>

            <div className="border-t border-dashed pt-3 mb-3">
              {ticket.items.map(item => (
                <div key={item.libro.id} className="flex justify-between text-sm mb-1">
                  <span>{item.libro.titulo} x{item.cantidad}</span>
                  <span>${item.libro.precio * item.cantidad}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed pt-3 mb-3">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>${ticket.total}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>Método de pago</span>
                <span>{ticket.metodoPago === 'efectivo' ? '💵 Efectivo' : '💳 Tarjeta'}</span>
              </div>
              {ticket.metodoPago === 'efectivo' && (
                <>
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Monto recibido</span>
                    <span>${ticket.montoRecibido}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-green-600 mt-1">
                    <span>Cambio</span>
                    <span>${ticket.cambio?.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>

            <p className="text-center text-gray-400 text-xs mb-4">¡Gracias por su compra!</p>

            <button
              onClick={() => setTicket(null)}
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