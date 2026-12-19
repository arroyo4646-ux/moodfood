<img src="assets/icon.svg" width="64" height="64" alt="">

# Moodfood

App iOS que resuelve el problema de no saber qué comer: según tu estado de ánimo, el momento del día y tu
presupuesto, te recomienda un plato y te lleva directo a pedirlo en Just Eat, Uber Eats o Glovo (España).

## Cómo funciona

1. Al entrar, eliges tus preferencias: restricciones alimentarias y apps de delivery que usas.
2. En "Descubrir" haces un check-in rápido: qué comida toca (desayuno/comida/merienda/cena), cómo te sientes y
   cuánto quieres gastar.
3. Toca "Sorpréndeme": te da un plato con la razón de por qué encaja contigo.
4. Pídelo en tu app de delivery con un toque, guárdalo en "Me apetece" o pide otra opción.

## Desarrollo

- Requisitos: Node 20+ y la app **Expo Go** en tu iPhone (no hace falta Mac).
- `npm install` y `npx expo start`; escanea el QR con la cámara del iPhone.
- `npm test` (Jest) y `npm run typecheck` (TypeScript).
- Arquitectura y reglas: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Stack

Expo SDK 58 · Expo Router · TypeScript · Zustand + AsyncStorage · react-native-reanimated · react-native-svg.

Created in [T3 Code](https://t3.codes).
