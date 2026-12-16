import { http } from './http'

// GET /destinos
export async function getDestinations() {
  const { data } = await http.get('/destinos')
  return data
}
