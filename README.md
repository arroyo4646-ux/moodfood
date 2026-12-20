<img src="assets/icon.svg" width="64" height="64" alt="">

# Moodfood

App iOS que resuelve el problema de no saber qué comer: abres la app, te enseña **una mano de 3 platos
reales de Glovo** que puedes pedir cerca de ti (radio de 5 km) según tu ánimo, la hora y tu presupuesto, y
cada carta te lleva directo a la ficha exacta del plato en Glovo (España). Sin listas, sin favoritos y sin
rerolls infinitos: la decisión es inmediata.

## Cómo funciona

1. Al entrar (solo la primera vez), eliges tus restricciones alimentarias. Se pide solo Glovo.
2. En "Hoy" la app adivina la comida que toca (desayuno/comida/merienda/cena) según la hora y te enseña la
   mano: el primer plato es la mejor apuesta y los demás buscan variedad de restaurante.
3. La app usa tu ubicación para pedir al backend el catálogo real de tiendas y platos de Glovo a menos de 5 km.
4. Deslizas entre las 3 cartas (foto, local, precio y razón reales). Si ninguna encaja, al llegar a la última
   puedes pedir "Otra mano": platos nuevos, sin repetir los que ya has visto.
5. "Pedir en Glovo" abre la ficha exacta del plato en un toque; ahí solo pulsas "Añadir".
6. El botón "Ajustar" cambia comida, presupuesto o restricciones y la mano se recalcula al instante.

Nunca se muestran tiendas lejanas como sustituto: si no hay ninguna tienda de Glovo en 5 km, se avisa con la
distancia a la más cercana. Las tiendas sin reparto (`deliveryNotAvailable`) siempre se excluyen; si hay
tiendas abiertas cerca solo se usan esas, y si todas están cerradas (p. ej. de noche) se mantiene su carta con
un aviso visible de "Cerrado ahora".

## Catálogo y backend (VM)

El catálogo ya **no vive en este repo** (antes había cientos de MB de fotos y platos estáticos de Madrid).
Ahora lo sirve un backend propio alojado en la VM (`t3-vm`), en `/home/dev/moodfood-api`:

- **SQLite** `data/catalog.sqlite`: tiendas y platos reales de Glovo (Tres Cantos `TCC`, Torrejón de Ardoz
  `HEN` y Madrid `MAD`), con nombre, descripción, precio y foto reales.
- **Media** `media/`: fotos de platos, portadas y logos descargadas de Glovo.
- **API Node** `server.mjs` (`127.0.0.1:8787`):
  - `GET /health`
  - `GET /api/catalog?lat=<lat>&lon=<lon>&radius=5` → tiendas y platos dentro del radio, con distancia,
    estado abierto/cerrado y la distancia a la tienda más cercana si no hay ninguna en el radio.
  - `GET /api/stores`
  - `GET /media/...`
- **Estado en vivo**: `scripts/refresh-status.mjs` consulta Glovo con calma y escribe `data/status.json`;
  la API mezcla ese estado abierto/reparto en cada respuesta.
- **Servicios**: `moodfood-api.service` y `moodfood-refresh.service` (systemd), expuestos por **Tailscale
  Serve** en `https://t3-vm.tail4b4933.ts.net:8444` (solo dentro de la tailnet: los móviles necesitan
  Tailscale). El puerto público 80/443 está bloqueado en la VM.

La app lee la URL del backend de `EXPO_PUBLIC_CATALOG_API_URL` (por defecto la URL de Tailscale de arriba;
ver `.env.example`).

## Publicación

Solo se publica con **EAS Update** a la rama `expo-go` (para Expo Go). **No** se publica en GitHub Pages.

## Desarrollo

- Requisitos: Node 20+ y la app **Expo Go** en tu iPhone (no hace falta Mac), con Tailscale activo.
- `npm install` y `npx expo start`; escanea el QR con la cámara del iPhone.
- `npm test` (Jest), `npm run typecheck` (TypeScript) y `npm run lint`.
- Arquitectura y reglas: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Stack

Expo SDK 58 · Expo Router · TypeScript · Zustand + AsyncStorage · react-native-reanimated · react-native-svg ·
expo-linear-gradient.

Created in [T3 Code](https://t3.codes).
