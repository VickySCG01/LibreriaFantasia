import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function iniciarSesion() {
    setCargando(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('Correo o contraseña incorrectos')
    } else {
      onLogin()
    }
    setCargando(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow w-full max-w-md">
        <h1 className="text-2xl font-bold text-purple-700 mb-2">📖 Librería Fantasía</h1>
        <p className="text-gray-500 mb-6">Acceso Administrador</p>
        {error && (
          <p className="bg-red-100 text-red-600 p-3 rounded mb-4">{error}</p>
        )}
        <input
          className="border p-2 rounded w-full mb-3"
          placeholder="Correo electrónico"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          className="border p-2 rounded w-full mb-4"
          placeholder="Contraseña"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <button
          onClick={iniciarSesion}
          disabled={cargando}
          className="bg-purple-700 text-white w-full py-2 rounded hover:bg-purple-800 font-bold"
        >
          {cargando ? 'Entrando...' : 'Entrar'}
        </button>
      </div>
    </div>
  )
}