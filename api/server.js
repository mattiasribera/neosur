// NeoSur REST API: JSON Server with server-side validation for bookings.
// Run: npm start  (PORT and HOST can be set with environment variables)
const jsonServer = require('json-server')
const path = require('path')

const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
const middlewares = jsonServer.defaults() // logger, CORS, static, no-cache

const CLASES = ['economica', 'ejecutiva']
const ESTADOS = ['pendiente', 'confirmada', 'cancelada']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validateReserva(body, db) {
  const errors = {}
  if (!body.pasajero || String(body.pasajero).trim().length < 3) errors.pasajero = 'El nombre debe tener al menos 3 caracteres.'
  if (!EMAIL.test(body.email || '')) errors.email = 'El email no es válido.'
  if (!/^[A-Za-z0-9]{5,12}$/.test(body.documento || '')) errors.documento = 'El documento debe tener entre 5 y 12 letras o números.'
  if (!db.get('destinos').find({ id: Number(body.destinoId) }).value()) errors.destinoId = 'El destino no existe.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.fecha || '')) errors.fecha = 'La fecha no es válida.'
  const pasajeros = Number(body.pasajeros)
  if (!Number.isInteger(pasajeros) || pasajeros < 1 || pasajeros > 9) errors.pasajeros = 'Entre 1 y 9 pasajeros.'
  if (!CLASES.includes(body.clase)) errors.clase = 'Clase no válida.'
  if (body.estado && !ESTADOS.includes(body.estado)) errors.estado = 'Estado no válido.'
  return errors
}

server.use(middlewares)
server.use(jsonServer.bodyParser)

server.use('/reservas', (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    const errors = validateReserva(req.body, router.db)
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Datos de la reserva inválidos.', errors })
    }
    req.body.destinoId = Number(req.body.destinoId)
    req.body.pasajeros = Number(req.body.pasajeros)
    req.body.estado = req.body.estado || 'pendiente'
    if (req.method === 'POST') req.body.creadaEn = new Date().toISOString()
  }
  next()
})

// Destinations are read-only
server.use('/destinos', (req, res, next) => {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Los destinos son de solo lectura.' })
  next()
})

server.use(router)

const PORT = process.env.PORT || 3001 // Render sets PORT; locally the app expects 3001
const HOST = process.env.HOST || '0.0.0.0'
server.listen(PORT, HOST, () => {
  console.log(`NeoSur API running on http://${HOST}:${PORT}`)
})
