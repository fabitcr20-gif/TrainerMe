# TrainerME

Aplicación web para entrenadores personales en Costa Rica: gestión de clientes, rutinas, retos físicos, progreso, agenda y pagos en colones (₡). Interfaz 100% en español (Costa Rica), responsive y con modo oscuro.

## Cómo ejecutarla

No requiere build ni dependencias. Opciones:

```bash
# Opción 1: abrir directamente
open index.html          # macOS
xdg-open index.html      # Linux

# Opción 2: servir localmente (recomendado)
python3 -m http.server 8080
# luego abra http://localhost:8080
```

> Nota: los iconos (Lucide) y la fuente Inter se cargan por CDN; con internet se ve completa y sin internet funciona igual con fallbacks.

## Cuenta de demostración

- Correo: `pro@trainerme.cr`
- Contraseña: `demo1234`

También puede crear una cuenta nueva (se precargan datos de ejemplo) o usar "Continuar con Google" (simulado en esta versión front-end).

## Estructura

```
trainerme/
├── index.html        Landing + autenticación + shell de la app
├── css/styles.css    Paleta, modo oscuro, responsive, animaciones
└── js/
    ├── data.js       Modelo de datos, almacenamiento y datos semilla
    ├── ui.js         Toasts, modales, gráficos SVG, animación de números
    ├── views.js      Vistas: panel, clientes, rutinas, retos, progreso, agenda, pagos
    └── app.js        Router por hash, autenticación y arranque
```

## Módulos

1. **Panel** — clientes activos, retos en curso, calorías de la semana, pagos pendientes, gráfico semanal, próximas sesiones y registro de sesión en 2 toques.
2. **Clientes** — búsqueda, ficha completa (objetivo, pesos, medidas, notas) y botón de WhatsApp.
3. **Rutinas** — por día con ejercicios/series/repeticiones, asignación a uno o varios clientes y duplicado.
4. **Retos** — meta numérica, fechas y barra de progreso animada.
5. **Progreso** — peso, medidas, calorías por sesión, gráfica de línea por cliente y fotos (guardadas comprimidas).
6. **Agenda** — calendario mensual, recordatorio del día y sesiones por fecha.
7. **Pagos** — efectivo, SINPE Móvil o transferencia; estado pagado/pendiente y totales del mes.

## Datos

Todo se guarda en `localStorage` por cuenta: cada entrenador solo ve sus propios datos. Esta versión es un prototipo front-end (la autenticación con Google y la recuperación de contraseña son simuladas); para producción conviene conectar un backend real (Firebase/Supabase) reutilizando el mismo modelo de datos.

## Accesibilidad y animaciones

Transiciones de 200–300 ms, aparición escalonada de tarjetas, números y barras animados, esqueletos de carga y microinteracción de check al guardar. Todo se desactiva automáticamente si el sistema tiene activado "reducir movimiento".
