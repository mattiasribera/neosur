# NeoSur Airlines · SPA en Vue.js

Proyecto final de **Diseño Web II**. SPA de una aerolínea sudamericana ficticia (**NeoSur**) con una portada de *scroll* inmersivo en 3D y un CRUD de reservas que consume una API REST con Axios.

> NeoSur es una empresa ficticia creada con fines académicos.

## Funcionalidades

- **Portada inmersiva**: un avión 3D (Three.js) cuya cámara se mueve con el scroll (GSAP ScrollTrigger + Lenis) a través de cinco capítulos.
- **Destinos** (`/destinos`): listado desde la API con filtro por región.
- **Mis reservas** (`/reservas`): CRUD completo con buscador, estados de carga, manejo de errores y confirmación antes de eliminar.
- **Formulario validado** (`/reservas/nueva`, `/reservas/:id/editar`): validación en el cliente y en el servidor, con el total calculado en vivo.
- Interfaz en español e inglés, *responsive* y accesible (navegación por teclado, `aria-*`, respeta «reducir movimiento»).

## Tecnologías

| Capa | Herramientas |
|------|--------------|
| Frontend | Vue 3 (`<script setup>`), Vite, Vue Router, Axios |
| Animación | Three.js, GSAP + ScrollTrigger, Lenis |
| API | JSON Server 0.17 con validación propia (`api/server.js`) |
| Despliegue | Vercel (frontend) · Render (API) |

## Estructura

```
neosur/
├── api/                    API REST (JSON Server)
│   ├── db.json             datos (destinos y reservas)
│   ├── db.seed.json        copia inicial para restaurar los datos
│   └── server.js           servidor + validación de reservas
├── public/                 imágenes, modelo 3D y HDRI
└── src/
    ├── components/         componentes reutilizables
    ├── composables/        estado compartido (idioma, toasts, header)
    ├── directives/         v-reveal
    ├── i18n/               textos ES / EN y créditos
    ├── lib/                scroll suave (Lenis + GSAP)
    ├── router/             rutas de Vue Router
    ├── services/           llamadas a la API con Axios
    ├── three/              escena 3D del avión
    └── views/              vistas de cada ruta
```

## Endpoints consumidos

URL base: la variable `VITE_API_URL` (en local `http://localhost:3001`).

| Método | Ruta | Uso | Ejemplo |
|--------|------|-----|---------|
| GET | `/destinos` | Lista de destinos | `GET /destinos` |
| GET | `/reservas?_expand=destino&_sort=fecha` | Reservas con su destino | `GET /reservas?_expand=destino` |
| GET | `/reservas/:id` | Una reserva (para editar) | `GET /reservas/2` |
| POST | `/reservas` | Crear reserva | ver abajo |
| PUT | `/reservas/:id` | Actualizar reserva | `PUT /reservas/2` con la reserva completa |
| DELETE | `/reservas/:id` | Eliminar reserva | `DELETE /reservas/2` |

Ejemplo de `POST /reservas`:

```json
{
  "pasajero": "Lucía Fernández",
  "email": "lucia@correo.com",
  "documento": "8456123",
  "destinoId": 1,
  "fecha": "2027-01-20",
  "pasajeros": 2,
  "clase": "economica"
}
```

Si los datos no son válidos, la API responde `400` con el error de cada campo:

```json
{ "message": "Datos de la reserva inválidos.", "errors": { "email": "El email no es válido." } }
```

## Ejecutar en local

Requisitos: Node.js 20 o superior.

```bash
npm install                 # dependencias del frontend
npm install --prefix api    # dependencias de la API

npm run api                 # API en http://localhost:3001
npm run dev                 # app en http://localhost:5173 (en otra terminal)
```

Otros comandos:

```bash
npm run build       # compila para producción en dist/
npm run api:reset   # restaura los datos originales de la API
```

## Despliegue

- **App**: https://neosur.vercel.app (Vercel)
- **API**: https://neosur-api.onrender.com (Render)

1. **API en Render**: *New → Blueprint* y elegir este repositorio. Render lee `render.yaml` y publica la carpeta `api/` como servicio web.
2. **Frontend en Vercel**: con la [CLI de Vercel](https://vercel.com/docs/cli) iniciada (`vercel login`), ejecutar:

   ```bash
   npm run deploy
   ```

   El script (`scripts/deploy.mjs`, funciona en Windows, macOS y Linux) compila con `VITE_API_URL` apuntando a la API de Render, vincula `dist/` al proyecto `neosur` la primera vez y publica esa carpeta. El archivo `public/vercel.json` redirige todas las rutas a `index.html` para que Vue Router funcione al recargar la página.

> En el plan gratuito, Render «duerme» la API tras 15 minutos sin uso: la primera petición puede tardar unos 30 s (la app muestra «Cargando…»). Los cambios en los datos se pierden al reiniciarse el servicio.

## Pruebas

| Prueba | Resultado |
|--------|-----------|
| Lighthouse (escritorio): inicio, destinos, reservas, nueva reserva | Accesibilidad 100 en las cuatro vistas; rendimiento 91–97 |
| Lighthouse (móvil): reservas | Rendimiento 99, accesibilidad 100 |
| CRUD en producción: crear, editar estado y eliminar una reserva | Correcto |
| Validación: enviar el formulario vacío | 4 errores por campo, resumen y foco en el primer campo |
| API caída | Mensaje «No se pudo conectar con el servidor…» y botón «Reintentar» |

## Créditos

- Modelo 3D «Airplane» de Poly by Google (CC BY 3.0), vía [Poly Pizza](https://poly.pizza/m/a3XrQkLNna9).
- Cielo HDRI de [Poly Haven](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) (CC0).
- Fotografías de Wikimedia Commons y rawpixel (CC0 / CC BY); el detalle está en el footer de la app, en «Créditos de imágenes».
- Tipografía Exo 2 (SIL Open Font License).
