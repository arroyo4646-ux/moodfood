# Arquitectura de Moodfood (Expo / React Native)

Stack: Expo SDK 58, Expo Router (rutas en `src/app`), TypeScript estricto, Zustand + AsyncStorage,
react-native-gesture-handler + reanimated, react-native-svg, Jest (`jest-expo`).
Alias de imports: `@/` → `src/`. Solo pantalla vertical. Tema claro/oscuro.

## Mapa de carpetas

```
src/
  app/                  rutas (Expo Router)
    _layout.tsx         raíz: fuentes, hidratación de stores, Stack
    index.tsx           redirige a onboarding o a la home
    (onboarding)/       welcome → diets (2 pasos, sin selector de apps)
    (tabs)/             home · profile (sin "Mi lista")
  config/api.ts         URL del backend de catálogo + radio (5 km)
  theme/                colores, tipografías, radios, sombras
  domain/               tipos + datos estáticos de dominio + lógica pura (match.ts, geo.ts)
  store/                catalogStore + preferencesStore + locationStore + themeStore
  data/                 hooks públicos (hooks.ts) sobre el catálogo remoto
  components/
    ui/                 Text, Button, Icon (primitivas compartidas)
    food/               FoodImages (fotos remotas de platos, portadas y logos)
  features/
    glovo/              reverseGeocode (Glovo) para resolver la zona del usuario
    location/           useLocation (permisos + fallback)
    links/              deep links a la ficha exacta del plato en Glovo
    home/               la mano de 3: HandCard, HandCarousel, TuneSheet, StateCard, moodMeta
    onboarding/ profile/ tabs/   UI por pantalla
  media/                solo marca: images.ts + brand/glovo-logo.png
```

## Reglas comunes

- Color/tipografía SIEMPRE desde `@/theme`. Texto con `<Text variant=…>` de `@/components/ui/Text`.
- Textos de interfaz en español.
- `src/domain/types.ts`, `src/theme/*`, `src/store/*`, `src/components/ui/*` y `src/data/*` son **contratos
  compartidos**. Un módulo NO los edita: si necesita un cambio, lo pide en su informe final.
- Cada módulo toca únicamente sus propios archivos.
- Entrega verificada: `npx tsc --noEmit` sin errores y `npx jest` en verde.
- Accesibilidad: `accessibilityRole`/`accessibilityLabel` en controles.
- Nada de platos, notas, minutos ni dietas inventadas: nombres, descripciones, precios y fotos salen de
  Glovo. Solo se usa el logo real de Glovo.

## Dominio

- Tipos: `MealType` (`desayuno|comida|merienda|cena`), `MoodId` (8 ánimos), `DietId`, `BudgetId`,
  `Dish`, `Restaurant`, `Recommendation`, `MatchInput`.
- `domain/match.ts`: `recommendMany()` (la mano: shortlist ordenada con variedad de restaurante), `recommend()`,
  `rankDishes()`, `scoreDish()`, `dietCompatible()`, `buildReason()` (lógica pura).
- `domain/geo.ts`: Haversine y `restaurantIdsWithinRadius()` (devuelve un `Set`, nunca cae a tiendas lejanas).
- `data/hooks.ts`: `useHand(input, { location })` → `{ hand, deal, reset }`: mano acotada (por defecto 3),
  semilla estable por mano y exclusión efímera de platos vistos (se resetea al cambiar ánimo/filtros o al
  agotar candidatos). `filterDishesByContext(...)`, `getDish(id)`, `getRestaurant(id)`. Primero filtra por
  radio de 5 km; excluye tiendas con `deliveryNotAvailable`; si hay alguna tienda cercana abierta
  (`open !== false`) solo usa esas; si todas las cercanas están cerradas mantiene su carta para que la app
  siga funcionando con el aviso "Cerrado ahora".

## Catálogo remoto (`catalogStore`)

- `config/api.ts`: `CATALOG_API_URL` (env `EXPO_PUBLIC_CATALOG_API_URL`, por defecto
  `https://t3-vm.tail4b4933.ts.net:8444`) y `CATALOG_RADIUS_KM = 5`.
- `store/catalogStore.ts`: Zustand no persistido. `loadFor(coords, { force })` hace
  `GET /api/catalog?lat=…&lon=…&radius=5` con timeout de 12 s, deduplica peticiones en curso y guarda
  `status` (`idle|loading|ready|error`), `stores`, `dishes`, `nearestKm`, `version`, `loadedFor`.
  Si la API falla, limpia los datos y expone el error para reintentar.
- La home carga el catálogo automáticamente al tener coordenadas; si no hay tiendas en el radio muestran un
  estado vacío con la distancia a la tienda más cercana (nunca tiendas lejos).

## Backend de catálogo (fuera de este repo, en la VM)

Ruta en la VM: `/home/dev/moodfood-api`.

- `data/catalog.sqlite`: tiendas y platos reales de Glovo (`MAD`, `TCC` Tres Cantos, `HEN` Torrejón de
  Ardoz). Se regenera con `scripts/build-db.mjs` a partir de `data/existing.json` + `data/ingested.json`.
- `media/`: fotos reales de platos, portadas y logos (las URLs absolutas las devuelve la API).
- `server.mjs`: API Node en `127.0.0.1:8787`:
  - `GET /health`
  - `GET /api/catalog?lat=&lon=&radius=` (radio por defecto y usado por la app: 5 km)
  - `GET /api/stores`
  - `GET /media/...`
  Mezcla `data/status.json` (estado abierto/reparto en vivo) sobre los valores de SQLite.
- `scripts/refresh-status.mjs`: refresca estado de Glovo espaciado (~3,2 s) y escribe `data/status.json`.
- Servicios systemd `moodfood-api` y `moodfood-refresh`; publicados solo en la tailnet mediante
  **Tailscale Serve** en `https://t3-vm.tail4b4933.ts.net:8444` (HTTPS, 80/443 públicos bloqueados).

## Stores (persistidos en AsyncStorage)

- `usePreferencesStore`: `diets`, `budget`, `onboarded`, `hydrated` + setters.
- `useLocationStore`: última ubicación/etiqueta del usuario.
- `useThemeStore`: `appearance` (`system|light|dark`).

No hay store de favoritos ni de apps de delivery: el producto pide siempre en Glovo y no guarda platos.

## Delivery

- `features/links/openDelivery.ts`: `openDishOnGlovo(id)` abre la ficha exacta del plato en Glovo usando
  `dish.productUrl` (generada por el backend con `productId` + `storeProductId`); si el plato no tiene
  `productUrl`, cae a la tienda del restaurante (`restaurant.url`). Añadir a la cesta se hace dentro de
  Glovo (no hay API pública para hacerlo desde fuera). Glovo es la única app de delivery.

## Publicación

- Solo **EAS Update** a la rama `expo-go` (Expo Go). No se publica en GitHub Pages.

## Diseño

- Paleta: `primary` #FF6B3D (naranja), `bg` #FFF8F4, `card` #FFFFFF, `ink900` #261713. Amarillo de marca
  Glovo #FFC244.
- Tipografías: Bricolage Grotesque (display) + Inter (texto).
- Referencia de estilo y stack: el repo hermano `appukis` (misma base de Expo SDK 58). Animaciones con
  react-native-reanimated y háptica con expo-haptics.
