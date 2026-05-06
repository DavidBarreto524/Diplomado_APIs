# Proyecto JavaScript: Frontend + Backend con API Publica

Este proyecto tiene:

- `backend`: API en Express que consume [JSONPlaceholder](https://jsonplaceholder.typicode.com/).
- `frontend`: HTML, CSS y JavaScript que consumen el backend y muestran resultados.

## 1) Ejecutar backend

```bash
cd backend
npm install
npm start
```

El backend queda en:

- `http://localhost:3001`
- Endpoint: `http://localhost:3001/api/posts`

## 2) Ejecutar frontend

Abre `frontend/index.html` en el navegador.

Tambien puedes usar Live Server en Cursor/VS Code para una mejor experiencia.

## Flujo de consumo

1. Frontend llama a `http://localhost:3001/api/posts`
2. Backend llama a `https://jsonplaceholder.typicode.com/posts?_limit=12`
3. Backend devuelve datos al frontend
