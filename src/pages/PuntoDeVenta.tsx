import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface Libro {
  id: number
  titulo: string
  autor: string
  precio: number
  stock: number
}

interface ItemCarrito {
  libro: Libro
  cantidad: number
}

export default function PuntoDeVenta() {
  const [libros, setLibros] = useState<Libro[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [carrito, setCarrito] = useState<ItemCarrito[]>([])
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    cargarLibros()
  }, [])

  async function cargarLibros() {
    const { data } = await supabase.from('libros').select('*')
    if (data) setLibros(data)
  }

  function agregarAlCarrito(libro: Libro) {
    if (libro.stock === 0) {
      alert('Este libro no tiene stock disponible')
      return
    }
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

  async function procesarVenta() {
    if (carrito.length === 0) {
      alert('El carrito está vacío')
      return
    }
    setProcesando(true)

    // Guardar venta
    const { data: venta } = await supabase
      .from('ventas')
      .insert({ total })
      .select()
      .single()

    if (!venta) {
      alert('Error al procesar la venta')
      setProcesando(false)
      return
    }

    // Guardar detalle
    const detalles = carrito.map(item => ({
      venta_id: venta.id,
      libro_id: item.libro.id,
      cantidad: item.cantidad,
      precio_unitario: item.libro.precio
    }))
    await supabase.from('detalle_ventas').insert(detalles)

    // Actualizar stock
    for (const item of carrito) {
      await supabase
        .from('libros')
        .update({ stock: item.libro.stock - item.cantidad })
        .eq('id', item.libro.id)
    }

    alert(`✅ Venta procesada por $${total}`)
    setCarrito([])
    cargarLibros()
    setProcesando(false)
  }

  const librosFiltrados = libros.filter(libro =>
    libro.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
    libro.autor.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <div className="p-6 grid grid-cols-2 gap-6">
      {/* Panel izquierdo - Libros */}
      <div>
        <h2 className="text-xl font-bold mb-4">🔍 Buscar Libro</h2>
        <input
          className="border p-2 rounded w-full mb-4"
          placeholder="Buscar por título o autor..."
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
        />
        <div className="space-y-2">
          {librosFiltrados.map(libro => (
            <div key={libro.id} className="bg-white p-3 rounded shadow flex justify-between items-center">
              <div>
                <p className="font-semibold">{libro.titulo}</p>
                <p className="text-sm text-gray-500">{libro.autor}</p>
                <p className="text-purple-700 font-bold">${libro.precio}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 mb-1">Stock: {libro.stock}</p>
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

      {/* Panel derecho - Carrito */}
      <div>
        <h2 className="text-xl font-bold mb-4">🛒 Carrito</h2>
        {carrito.length === 0 ? (
          <p className="text-gray-500">No hay libros en el carrito.</p>
        ) : (
          <>
            <div className="space-y-2 mb-4">
              {carrito.map(item => (
                <div key={item.libro.id} className="bg-white p-3 rounded shadow flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{item.libro.titulo}</p>
                    <p className="text-sm text-gray-500">x{item.cantidad} — ${item.libro.precio * item.cantidad}</p>
                  </div>
                  <button
                    onClick={() => quitarDelCarrito(item.libro.id)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    ✕ Quitar
                  </button>
                </div>
              ))}
            </div>
            <div className="bg-purple-700 text-white p-4 rounded shadow">
              <p className="text-lg font-bold mb-3">Total: ${total}</p>
              <button
                onClick={procesarVenta}
                disabled={procesando}
                className="bg-white text-purple-700 font-bold px-6 py-2 rounded hover:bg-gray-100 w-full"
              >
                {procesando ? 'Procesando...' : '💰 Cobrar'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}