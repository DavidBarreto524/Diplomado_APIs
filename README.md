# Proyecto JavaScript: marcas de moto + logos

- **`frontend`**: HTML, CSS y JavaScript. Lista marcas de moto desde **VPIC** (API publica NHTSA) y logos desde **vehicle-logotypes** (CDN jsDelivr). Funciona en **GitHub Pages** sin backend.
- **`backend`**: Express opcional que reproduce el mismo listado de VPIC en `GET /api/marcas-motos` (util si prefieres desarrollo local sin CORS o quieres capa propia mas adelante).

## Frontend local

Abre `frontend/index.html` en el navegador o usa Live Server.

Pulsa **Cargar marcas**. No necesitas levantar el backend para que funcione el frontend.

## Backend opcional

```bash
cd backend
npm install
npm start
```

- `http://localhost:3001`
- `GET /api/marcas-motos` devuelve `{ id, nombre }` desde VPIC.

El frontend actual **no usa** este endpoint; consume VPIC directamente.

## GitHub Pages (GitHub Actions)

1. Sube el repo a GitHub (rama `main` o `master`).
2. En el repo: **Settings → Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions** (no “Deploy from a branch” si usas el workflow incluido).
4. Haz push a `main`/`master`: el workflow **Desplegar GitHub Pages** publica el contenido de la carpeta **`frontend/`**.

La URL sera algo como `https://TU_USUARIO.github.io/NOMBRE_DEL_REPO/`.

## Flujo en el navegador

1. `fetch` a VPIC: motocicletas → `Results` → `{ id: MakeId, nombre: MakeName }`.
2. `fetch` al JSON de logos en jsDelivr → se empareja por nombre/slug.
3. Cada `<img>` pide la imagen directamente al CDN de los logos.
