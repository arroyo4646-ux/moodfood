# Arquitectura de Moodfood (Expo / React Native)

Stack: Expo SDK 58, Expo Router (rutas en `src/app`), TypeScript estricto, Zustand + AsyncStorage,
react-native-gesture-handler + reanimated, react-native-svg, Jest (`jest-expo`).
Alias de imports: `@/` → `src/`. Solo pantalla vertical. Tema claro/oscuro.

## Mapa de carpetas

```
src/
  app/                  rutas (Expo Router)
    _layout.tsx         raíz: fuentes, hidratación de stores, Stack
    index.tsx           redirige a onboarding o al descubrimiento
    (onboarding)/       welcome → diets → delivery
    (tabs)/             home · list · profile
  theme/                colores, tipografías, radios, sombras
  domain/               tipos + datos estáticos + lógica pura (match.ts)
  store/                preferencesStore + favoritesStore + themeStore (persistidos)
  data/                 catálogo de platos + hooks públicos (hooks.ts)
  components/
    ui/                 Text, Button, Icon (primitivas compartidas)
    dish/               DishArt (arte generativo del plato)
  features/
    links/              deep links a delivery
    tabs/               FloatingTabBar
```

## Reglas comunes

- Color/tipografía SIEMPRE desde `@/theme`. Texto con `<Text variant=…>` de `@/components/ui/Text`.
- Textos de interfaz en español.
- `src/domain/types.ts`, `src/theme/*`, `src/store/*`, `src/components/ui/*` y `src/data/*` son **contratos
  compartidos**. Un módulo NO los edita: si necesita un cambio, lo pide en su informe final.
- Cada módulo toca únicamente sus propios archivos.
- Entrega verificada: `npx tsc --noEmit` sin errores y `npx jest` en verde.
- Accesibilidad: `accessibilityRole`/`accessibilityLabel` en controles.

## Dominio

- Tipos: `MealType` (`desayuno|comida|merienda|cena`), `MoodId` (8 ánimos), `DietId`, `BudgetId`,
  `DeliveryAppId`, `Dish`, `Recommendation`, `MatchInput`.
- `domain/match.ts`: `recommend()`, `rankDishes()`, `scoreDish()`, `dietCompatible()`, `buildReason()` (lógica pura).
- `data/catalog.ts`: `DISHES` (catálogo local curado).
- `data/hooks.ts`: `useRecommendation(input)` → `{ recommendation, reroll }` y `getDish(id)`.

## Stores (persistidos en AsyncStorage)

- `usePreferencesStore`: `diets`, `deliveryApps`, `budget`, `onboarded`, `hydrated` + setters.
- `useFavoritesStore`: `saved` (ids de platos), `toggle`/`remove`/`clear`, `hydrated`.
- `useThemeStore`: `appearance` (`system|light|dark`).

## Delivery

- `features/links/openDelivery.ts`: `deliverySearchUrl(app, query)` y `openDeliverySearch(app, query)`.
  Apps: `justeat`, `ubereats`, `glovo`. El pedido se hace por deep link al buscador del plato (no hay API
  pública de pedidos para terceros).

## Diseño

- Paleta: `primary` #FF6B3D (naranja), `bg` #FFF8F4, `card` #FFFFFF, `ink900` #261713.
- Tipografías: Bricolage Grotesque (display) + Inter (texto).
- Referencia de estilo y stack: el repo hermano `appukis` (misma base de Expo SDK 58). Animaciones con
  react-native-reanimated y háptica con expo-haptics.
