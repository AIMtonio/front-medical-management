# 🦷 Front Medical Management — Consultorio Dental

Sistema de gestión para consultorio dental desarrollado con **Angular 21** (standalone, zoneless, signals).

---

## 📋 Descripción

Aplicación web SPA que permite administrar citas médicas, servicios y usuarios de un consultorio dental. Incluye autenticación JWT con control de acceso por rol.

---

## 🚀 Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| Angular | 21 | Framework principal |
| TypeScript | 5.x | Lenguaje de programación |
| RxJS | 7.8 | Programación reactiva / HTTP |
| jwt-decode | latest | Decodificación de JWT en cliente |
| SCSS | — | Estilos globales |

---

## ⚙️ Configuración de entornos

Los archivos de entorno se encuentran en `src/environments/`:

| Archivo | Entorno | API Base URL |
|---|---|---|
| `environment.development.ts` | Desarrollo (`ng serve`) | `http://localhost:3000` |
| `environment.ts` | Producción (`ng build`) | `https://api.front-medical-management.com` |

Ambos exponen las variables:
```ts
export const environment = {
  production: boolean,
  apiBaseUrl: string,
  jwtSecret: string   // Referencia — la verificación real es responsabilidad del backend
};
```

---

## 🔐 Autenticación

- Login mediante `POST /auth/login` → retorna `accessToken` (JWT)
- El token se almacena en **`sessionStorage`** (se borra al cerrar el tab)
- Todas las peticiones protegidas se autentican automáticamente mediante el interceptor `auth.interceptor.ts` que agrega el header:
  ```
  Authorization: Bearer <accessToken>
  ```
- El JWT contiene: `sub` (idUsuario), `username`, `tipoUsuario`, `iat`, `exp`

---

## �� Roles y permisos

| Módulo | Doctor / Administrador | Paciente |
|---|---|---|
| Citas Médicas | ✅ CRUD completo | 👁️ Solo lectura |
| Servicios (catálogo) | ✅ CRUD completo | ❌ No visible |
| Pacientes | ✅ (próximamente) | ❌ No visible |
| Reportes | ✅ (próximamente) | ❌ No visible |

---

## 📁 Estructura del proyecto

```
src/
├── environments/
│   ├── environment.ts                  # Producción
│   └── environment.development.ts     # Desarrollo
└── app/
    ├── app.config.ts                   # Providers: zoneless, router, httpClient + interceptor
    ├── app.routes.ts                   # Definición de rutas
    ├── interceptors/
    │   └── auth.interceptor.ts         # Adjunta Bearer token a todas las peticiones
    ├── services/
    │   ├── auth.ts                     # Login, registro, manejo de sesión y JWT
    │   ├── appointments.ts             # CRUD de citas, catálogos de pacientes y doctores
    │   └── catalog.ts                  # CRUD del catálogo de precios/servicios
    └── pages/
        ├── login/                      # Inicio de sesión
        ├── register/                   # Registro de usuario
        ├── dashboard/                  # Panel principal con cards por rol
        ├── appointments/               # Gestión de citas médicas
        └── services/                   # Gestión del catálogo de servicios
```

---

## 🌐 Endpoints consumidos

### Públicos (sin token)
| Método | Endpoint | Descripción |
|---|---|---|
| `POST` | `/usuario/registro` | Registro de nuevo usuario |
| `POST` | `/auth/login` | Inicio de sesión |

### Protegidos — Citas (`appointments.service.ts`)
| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/cita/usuario/:idUsuario` | Citas del usuario autenticado |
| `GET` | `/usuario/pacientes/activos` | Lista de pacientes para dropdown |
| `GET` | `/usuario/doctores/activos` | Lista de doctores para dropdown |
| `POST` | `/cita/asignar` | Registrar nueva cita |
| `PUT` | `/cita/:idCita` | Actualizar fecha de una cita |
| `DELETE` | `/cita/:idCita?usuarioBaja=` | Cancelar (baja lógica) de una cita |

### Protegidos — Servicios (`catalog.service.ts`)
| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/catalogo-precio` | Listar servicios del consultorio |
| `POST` | `/catalogo-precio` | Registrar nuevo servicio |
| `DELETE` | `/catalogo-precio/:idPrecio?usuarioBaja=` | Dar de baja un servicio |

---

## 🏃 Cómo ejecutar

### Prerequisitos
- Node.js ≥ 18
- Angular CLI (`npm install -g @angular/cli`)
- Backend corriendo en `http://localhost:3000`

### Instalación
```bash
npm install
```

### Servidor de desarrollo
```bash
ng serve
# Abre http://localhost:4200
```

### Build de producción
```bash
ng build
# Artifacts en dist/front-medical-management/
```

---

## 🗂️ Rutas de la aplicación

| Ruta | Componente | Acceso |
|---|---|---|
| `/login` | `LoginComponent` | Público |
| `/register` | `RegisterComponent` | Público |
| `/dashboard` | `DashboardComponent` | Autenticado |
| `/appointments` | `AppointmentsComponent` | Autenticado |
| `/services` | `ServicesComponent` | Doctor / Administrador |

---

## 🏗️ Decisiones de arquitectura

- **Zoneless + Signals**: Angular 21 sin `zone.js`. Todo el estado reactivo usa `signal()` para garantizar detección de cambios inmediata tras respuestas HTTP.
- **Standalone components**: Sin NgModules, cada componente declara sus propias dependencias.
- **HTTP Interceptor funcional**: `withInterceptors([authInterceptor])` — patrón moderno sin clases.
- **`forkJoin`**: Las llamadas paralelas (pacientes + doctores + precios) se lanzan en una sola ronda de red.
- **`sessionStorage`**: El token se almacena en sessionStorage (más seguro que localStorage — no persiste entre tabs ni sesiones).
