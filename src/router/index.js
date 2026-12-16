import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { scrollToTarget } from '../lib/smoothScroll'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/destinos', name: 'destinations', component: () => import('../views/DestinationsView.vue') },
  { path: '/reservas', name: 'reservations', component: () => import('../views/ReservationsView.vue') },
  { path: '/reservas/nueva', name: 'reservation-new', component: () => import('../views/ReservationFormView.vue') },
  {
    path: '/reservas/:id(\\d+)/editar',
    name: 'reservation-edit',
    component: () => import('../views/ReservationFormView.vue'),
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) {
      // Wait for the new view to render when coming from another page
      setTimeout(() => scrollToTarget(to.hash), from.name && from.name !== to.name ? 300 : 0)
      return false
    }
    return { top: 0 }
  },
})

// Page titles for each view (accessibility and browser history)
const titles = {
  destinations: 'Destinos',
  reservations: 'Mis reservas',
  'reservation-new': 'Nueva reserva',
  'reservation-edit': 'Editar reserva',
  'not-found': 'Página no encontrada',
}
router.afterEach((to) => {
  document.title = titles[to.name] ? `${titles[to.name]} | NeoSur Airlines` : 'NeoSur Airlines | Conectamos Sudamérica con el mundo'
})

export default router
