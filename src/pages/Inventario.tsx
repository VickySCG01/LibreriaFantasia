import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import AgregarLibro from './AgregarLibro'

interface Libro {
  id: number
  titulo: string
  autor: string
  isbn: string
  precio: number
  stock: number
  categoria_id: number
}

export default function Inventario() {
  const [libros, setLibros] = useState<Libro[]>([])
  const [loading, setLoading] = useState(true)
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const [nuevoStock, setNuevoStock] = useState('')

  useEffect(() => {
    cargarLibros()
  }, [])

  async function cargarLibros() {
    const { data } = await supabase.from('libros').select('*')
    if (data) setLibros(data)
    setLoading(false)
  }

  async function eliminarLibro(id: number) {
    if (!confirm('¿Seguro que quieres eliminar este libro?')) return
    await supabase.from('libros').delete().eq('id', id)
    cargarLibros()
  }

  async function actualizarStock(id: number) {
    await supabase.from('libros').update({ stock: parseInt(nuevoStock) }).eq('id', id)
    setEditandoId(null)
    setNuevoStock('')
    cargarLibros()
  }

  return (
    <div className="p-6">
      <AgregarLibro onLibroAgregado={cargarLibros} />
      <h1 className="text-2xl font-bold mb-4">📚 Inventario</h1>
      {loading ? (
        <p>Cargando...</p>
      ) : libros.length === 0 ? (
        <p className="text-gray-500">No hay libros todavía.</p>
      ) : (
        <table className="w-full border-collapse bg-white shadow rounded">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 text-left">Título</th>
              <th className="p-3 text-left">Autor</th>
              <th className="p-3 text-left">Precio</th>
              <th className="p-3 text-left">Stock</th>
              <th className="p-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {libros.map(libro => (
              <tr key={libro.id} className="border-b hover:bg-gray-50">
                <td className="p-3">{libro.titulo}</td>
                <td className="p-3">{libro.autor}</td>
                <td className="p-3">${libro.precio}</td>
                <td className="p-3">
                  {editandoId === libro.id ? (
                    <input
                      type="number"
                      className="border p-1 rounded w-20"
                      value={nuevoStock}
                      onChange={e => setNuevoStock(e.target.value)}
                    />
                  ) : (
                    libro.stock
                  )}
                </td>
                <td className="p-3 flex gap-2">
                  {editandoId === libro.id ? (
                    <>
                      <button
                        onClick={() => actualizarStock(libro.id)}
                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 text-sm"
                      >
                        ✅ Guardar
                      </button>
                      <button
                        onClick={() => setEditandoId(null)}
                        className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500 text-sm"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => { setEditandoId(libro.id); setNuevoStock(String(libro.stock)) }}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-sm"
                      >
                        ✏️ Stock
                      </button>
                      <button
                        onClick={() => eliminarLibro(libro.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-sm"
                      >
                        🗑️ Eliminar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}