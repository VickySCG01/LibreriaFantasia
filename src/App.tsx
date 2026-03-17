import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Inventario from './pages/Inventario'
import Historial from './pages/Historial'
import Login from './pages/Login'
import Catalogo from './pages/Catalogo'

function App() {
  const [pagina, setPagina] = useState('inventario')
  const [vista, setVista] = useState<'catalogo' | 'login' | 'admin'>('catalogo')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setVista('admin')
      }
    })
  }, [])

  async function cerrarSesion() {
    await supabase.auth.signOut()
    setVista('catalogo')
  }

  if (vista === 'catalogo') {
    return (
      <div>
        <Catalogo />
        <div className="fixed bottom-4 right-4">
          <button
            onClick={() => setVista('login')}
            className="bg-purple-700 text-white px-4 py-2 rounded shadow hover:bg-purple-800 text-sm"
          >
            🔐 Admin
          </button>
        </div>
      </div>
    )
  }

  if (vista === 'login') {
    return <Login onLogin={() => setVista('admin')} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-purple-700 text-white p-4 flex items-center gap-4">
        <h1 className="text-xl font-bold mr-4">📖 Librería Fantasía</h1>
        <button
          onClick={() => setPagina('inventario')}
          className={`px-4 py-1 rounded ${pagina === 'inventario' ? 'bg-white text-purple-700 font-bold' : 'hover:bg-purple-600'}`}
        >
          📚 Inventario
        </button>
        <button
          onClick={() => setPagina('historial')}
          className={`px-4 py-1 rounded ${pagina === 'historial' ? 'bg-white text-purple-700 font-bold' : 'hover:bg-purple-600'}`}
        >
          📋 Historial
        </button>
        <button
          onClick={cerrarSesion}
          className="ml-auto bg-white text-purple-700 px-4 py-1 rounded font-bold hover:bg-gray-100"
        >
          Cerrar sesion
        </button>
      </nav>
      {pagina === 'inventario' && <Inventario />}
      {pagina === 'historial' && <Historial />}
    </div>
  )
}

export default App