import { http } from './http'

// GET /reservas?_expand=destino&_sort=fecha  → list with its destination
export async function getReservations() {
  const { data } = await http.get('/reservas', { params: { _expand: 'destino', _sort: 'fecha', _order: 'asc' } })
  return data
}

// GET /reservas/:id
export async function getReservation(id) {
  const { data } = await http.get(`/reservas/${id}`)
  return data
}

// POST /reservas
export async function createReservation(reservation) {
  const { data } = await http.post('/reservas', reservation)
  return data
}

// PUT /reservas/:id
export async function updateReservation(id, reservation) {
  const { data } = await http.put(`/reservas/${id}`, reservation)
  return data
}

// DELETE /reservas/:id
export async function deleteReservation(id) {
  await http.delete(`/reservas/${id}`)
}
