# 📖 Librería Fantasía — Sistema de Inventario y Punto de Venta

Sistema web para gestión de inventario y ventas de una librería, desarrollado con React, TypeScript, Vite y Supabase.

---

## 🛠️ Tecnologías utilizadas

- **React 18** — Interfaz de usuario
- **TypeScript** — Tipado estático
- **Vite** — Servidor de desarrollo y bundler
- **Tailwind CSS 3** — Estilos
- **Supabase** — Base de datos PostgreSQL en la nube

---

## 👥 Roles de usuario

### Cliente (sin login)
- Ver catálogo de libros organizados por categoría
- Agregar libros al carrito
- Elegir método de pago (efectivo o tarjeta)
- Recibir ticket digital con resumen de compra

### Administrador (con login)
- Gestionar inventario (agregar, editar stock, eliminar)
- Ver historial de ventas con tickets
- Acceder con email y contraseña desde el botón 🔐 Admin

---

## 📦 Requisitos previos

- Node.js v18 o superior → [nodejs.org](https://nodejs.org)
- Cuenta en Supabase → [supabase.com](https://supabase.com)

---

## 🚀 Instalación

### 1. Clonar o descomprimir el proyecto
```bash
cd libreria-fantasia
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:
```env
VITE_SUPABASE_URL=tu_project_url
VITE_SUPABASE_ANON_KEY=tu_publishable_key
```

Obtén estos valores en Supabase → Connect → API Keys.

### 4. Configurar la base de datos

En Supabase → SQL Editor, corre este script:
```sql
-- Categorías
CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Libros
CREATE TABLE libros (
  id SERIAL PRIMARY KEY,
  titulo TEXT NOT NULL,
  autor TEXT NOT NULL,
  isbn TEXT,
  precio DECIMAL(10,2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  categoria_id INTEGER REFERENCES categorias(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Ventas
CREATE TABLE ventas (
  id SERIAL PRIMARY KEY,
  total DECIMAL(10,2) NOT NULL,
  metodo_pago TEXT DEFAULT 'efectivo',
  monto_recibido DECIMAL(10,2),
  cambio DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Detalle de ventas
CREATE TABLE detalle_ventas (
  id SERIAL PRIMARY KEY,
  venta_id INTEGER REFERENCES ventas(id),
  libro_id INTEGER REFERENCES libros(id),
  cantidad INTEGER NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL
);

-- Categorías de ejemplo
INSERT INTO categorias (nombre) VALUES
  ('Ficción'), ('Romance'), ('Ciencia'),
  ('Historia'), ('Infantil'), ('Terror'), ('Fantasía');
```

### 5. Crear usuario administrador

En Supabase → Authentication → Users → Add User:
- **Email:** admin@tulibreria.com
- **Password:** el que prefieras

### 6. Correr el proyecto
```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

---

## 📁 Estructura del proyecto
```
libreria-fantasia/
├── src/
│   ├── lib/
│   │   └── supabase.ts        # Cliente de Supabase
│   ├── pages/
│   │   ├── Catalogo.tsx       # Vista del cliente
│   │   ├── Inventario.tsx     # Gestión de libros
│   │   ├── Historial.tsx      # Historial de ventas
│   │   └── Login.tsx          # Login del administrador
│   ├── App.tsx                # Componente principal y navegación
│   └── index.css              # Estilos globales (Tailwind)
├── .env                       # Variables de entorno (no subir a Git)
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

---

## ⚠️ Notas importantes

- El archivo `.env` contiene credenciales privadas — nunca lo compartas ni lo subas a GitHub
- El proyecto usa la capa gratuita de Supabase que soporta hasta 500MB de base de datos
- Si el proyecto lleva más de 7 días inactivo en Supabase free tier, la base de datos se pausa automáticamente

---

## 📬 Soporte

Para dudas o problemas con la instalación, revisar la documentación oficial:
- [Supabase Docs](https://supabase.com/docs)
- [Vite Docs](https://vitejs.dev)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)