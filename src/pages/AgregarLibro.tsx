import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

interface Categoria {
  id: number
  nombre: string
}

export default function AgregarLibro({ onLibroAgregado }: { onLibroAgregado: () => void }) {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [form, setForm] = useState({
    titulo: '',
    autor: '',
    isbn: '',
    precio: '',
    stock: '',
    categoria_id: ''
  })
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    cargarCategorias()
  }, [])

  async function cargarCategorias() {
    const { data } = await supabase.from('categorias').select('*')
    if (data) setCategorias(data)
  }

  async function guardarLibro() {
    if (!form.titulo || !form.autor || !form.precio || !form.stock) {
      alert('Por favor llena todos los campos obligatorios')
      return
    }
    setGuardando(true)
    const { error } = await supabase.from('libros').insert({
      titulo: form.titulo,
      autor: form.autor,
      isbn: form.isbn,
      precio: parseFloat(form.precio),
      stock: parseInt(form.stock),
      categoria_id: form.categoria_id ? parseInt(form.categoria_id) : null
    })
    if (error) {
      alert('Error al guardar: ' + error.message)
    } else {
      setForm({ titulo: '', autor: '', isbn: '', precio: '', stock: '', categoria_id: '' })
      onLibroAgregado()
    }
    setGuardando(false)
  }

  return (
    <div className="bg-white p-4 rounded shadow mb-6">
      <h2 className="text-lg font-bold mb-4">➕ Agregar Libro</h2>
      <div className="grid grid-cols-2 gap-4">
        <input
          className="border p-2 rounded"
          placeholder="Título *"
          value={form.titulo}
          onChange={e => setForm({ ...form, titulo: e.target.value })}
        />
        <input
          className="border p-2 rounded"
          placeholder="Autor *"
          value={form.autor}
          onChange={e => setForm({ ...form, autor: e.target.value })}
        />
        <input
          className="border p-2 rounded"
          placeholder="ISBN"
          value={form.isbn}
          onChange={e => setForm({ ...form, isbn: e.target.value })}
        />
        <input
          className="border p-2 rounded"
          placeholder="Precio *"
          type="number"
          value={form.precio}
          onChange={e => setForm({ ...form, precio: e.target.value })}
        />
        <input
          className="border p-2 rounded"
          placeholder="Stock *"
          type="number"
          value={form.stock}
          onChange={e => setForm({ ...form, stock: e.target.value })}
        />
        <select
          className="border p-2 rounded"
          value={form.categoria_id}
          onChange={e => setForm({ ...form, categoria_id: e.target.value })}
        >
          <option value="">Selecciona categoría</option>
          {categorias.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
          ))}
        </select>
      </div>
      <button
        className="mt-4 bg-purple-700 text-white px-6 py-2 rounded hover:bg-purple-800"
        onClick={guardarLibro}
        disabled={guardando}
      >
        {guardando ? 'Guardando...' : 'Guardar Libro'}
      </button>
    </div>
  )
}