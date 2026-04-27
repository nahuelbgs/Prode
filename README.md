# Prode Mundial 2026

Aplicación de pronósticos deportivos para el Mundial 2026 (USA · Canada · México), construida con React + Vite.

---

## Requisitos

- Node.js 18+
- npm 9+

---

## Instalación y ejecución

```bash
# 1. Entrar al directorio
cd prode-mundial-2026

# 2. Instalar dependencias
npm install

# 3. Correr en modo desarrollo
npm run dev
```

La app estará disponible en `http://localhost:5173`.

```bash
# Build de producción
npm run build

# Preview del build
npm run preview
```

---

## Estructura del proyecto

```
prode-mundial-2026/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.jsx             # Barra superior con puntaje y navegación
│   │   ├── Header.module.css
│   │   ├── MatchList.jsx          # Lista de partidos con filtros por grupo
│   │   ├── MatchList.module.css
│   │   ├── MatchCard.jsx          # Tarjeta individual de partido
│   │   ├── MatchCard.module.css
│   │   ├── PredictionInput.jsx    # Inputs de goles + botón guardar
│   │   ├── PredictionInput.module.css
│   │   ├── Dashboard.jsx          # Tabla de puntaje y estadísticas
│   │   └── Dashboard.module.css
│   ├── data/
│   │   └── matches.json           # 36 partidos mock (Grupos A–F)
│   ├── services/
│   │   └── matchService.js        # Capa de datos — reemplazable sin tocar UI
│   ├── utils/
│   │   └── scoring.js             # Lógica de puntaje pura y testeable
│   ├── App.jsx                    # Estado global + routing de tabs
│   ├── index.css                  # Estilos globales (dark mode)
│   └── main.jsx
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## Sistema de puntaje

| Resultado | Puntos |
|-----------|--------|
| Marcador exacto (ej: pronóstico 2-1, real 2-1) | **3 pts** |
| Ganador/empate correcto (ej: pronóstico 2-0, real 1-0) | **1 pt** |
| Predicción incorrecta | **0 pts** |

La lógica vive en `src/utils/scoring.js` y es independiente del framework.

---

## Cómo conectar una base de datos real

Solo hay que modificar `src/services/matchService.js`. Los componentes no cambian
porque ya consumen Promises.

```js
// Antes (mock local):
import matchesData from '../data/matches.json';
export async function getMatches() { return matchesData; }

// Después (REST API):
export async function getMatches() {
  const res = await fetch('/api/matches');
  return res.json();
}

// Después (Prisma en un framework full-stack como Next.js):
export async function getMatches() {
  return prisma.match.findMany({ orderBy: { date: 'asc' } });
}
```

---

## Base de datos recomendada

**PostgreSQL + Prisma ORM**

- Escala bien para relaciones usuario → predicciones → partidos.
- En desarrollo: SQLite con Prisma (un cambio de config para pasar a Postgres).

Esquema sugerido:

```prisma
model Match {
  id          String       @id
  group       String
  matchday    Int
  teamAName   String
  teamACode   String
  teamBName   String
  teamBCode   String
  date        DateTime
  venue       String
  status      String
  goalsA      Int?
  goalsB      Int?
  predictions Prediction[]
}

model Prediction {
  id        String   @id @default(cuid())
  matchId   String
  match     Match    @relation(fields: [matchId], references: [id])
  userId    String
  goalsA    Int
  goalsB    Int
  savedAt   DateTime @default(now())
}
```

---

## Funcionalidades implementadas

- 36 partidos de la fase de grupos (Grupos A–F) con datos mock
- 12 partidos ya "jugados" con resultados para probar la lógica de puntos
- Filtros por grupo (A–F) y estado (pendiente / jugado)
- Pronósticos guardados en `localStorage` (persisten entre sesiones)
- Puntaje total calculado en tiempo real en el header
- Dashboard con desglose: plenos, ganadores, errores y pendientes
- Dark mode por defecto con paleta inspirada en apps deportivas modernas
