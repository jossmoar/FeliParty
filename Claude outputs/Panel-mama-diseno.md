# Panel de confirmaciones (link de la mamá) — especificación de diseño

Implementá en FeliParty la página privada donde la mamá ve quién confirmó asistencia al almuerzo de Feli.
El diseño ya está aprobado. La referencia visual exacta está en `Claude outputs/Registros.dc.html`
(es HTML con plantillas `{{ }}`; usalo solo como referencia de estilos, estructura y textos, no lo copies tal cual).

> Este panel **no** lleva la temática del Saprissa. Es formal, elegante y moderno: fondo claro, un solo color de acento (ciruela) y serif para títulos y números.

---

## 1. Ruta y acceso

- Ruta: **`/mama`** (es la que ya menciona `firestore.rules`).
- Solo la pueden ver los correos de administradores (`esAdmin()` en `firestore.rules`; mantener la lista igual en `src/config/admins.ts`).
- Si no hay sesión o el correo no es admin: mostrar una pantalla simple con el mismo estilo (título "Panel de confirmaciones", texto "Iniciá sesión con el correo autorizado para ver las confirmaciones." y el formulario de inicio de sesión). No mostrar ningún dato.
- No usar el selector de diseños ni el botón "← Diseños" en esta página.

## 2. Datos (Firestore)

Colección **`confirmaciones`**, un documento por cada confirmación, con exactamente estos campos (son los que permiten las reglas):

| Campo | Tipo | Notas |
|---|---|---|
| `nombre` | string | Nombre del niño o invitado que confirmó (1–80 caracteres) |
| `ninos` | int | 1–20 |
| `adultos` | int | 0–20 |
| `alergia` | string | `''` si no tiene; si tiene, a qué alimento (máx. 200) |
| `creado` | timestamp | `serverTimestamp()` al crear → **es la fecha y hora del registro** |
| `actualizado` | timestamp | solo si se edita |

**Requisito previo:** el formulario de la invitación (Diseño 3 · Almuerzo, `useInvitation().enviar`) hoy no guarda nada. Debe crear el documento con `addDoc(collection(db, 'confirmaciones'), { nombre, ninos, adultos, alergia: alergia === 'si' ? alergiaTexto.trim() : '', creado: serverTimestamp() })`, guardar el id (por ejemplo en `localStorage`) y, si el invitado pulsa "Editar mi respuesta", usar `updateDoc` con `actualizado: serverTimestamp()` sin tocar `creado`.

En el panel: escuchar en vivo con `onSnapshot(query(collection(db, 'confirmaciones'), orderBy('creado', 'desc')))`. Mientras `creado` venga `null` (escritura pendiente), usar la hora local.

## 3. Estilo

### Colores
| Uso | Valor |
|---|---|
| Fondo de página | `#F6F4F1` |
| Tarjetas | `#FFFFFF`, borde `1px solid #E6E1DA`, radio `18px` |
| Texto principal | `#1E1B24` |
| Texto secundario | `#5F5A66` (subtítulos, etiquetas, fechas) |
| Texto de los datos del encabezado | `#4A4552` |
| Acento (ciruela) | `#5B2A4E` (hover de links `#3D1B34`) |
| Acento claro (avatar) | `#F1E9EF` |
| Texto sobre acento | `#FFFFFF`, secundario `#EBDDE6` |
| Chips neutros | fondo `#F3F1EE`, texto `#3F3A46` |
| Separadores de filas | `#EEEAE4` |
| Buscador | fondo `#FAF9F7`, borde `#DAD4CC` |
| Recuadro de alergias | fondo `#FFF8EC`, borde `#F1DFBF`, título `#5C3800`, ícono `#8A5300` |
| Chip de alergia en fila | fondo `#FDF0D8`, texto `#6B4100` |
| Punto "en vivo" | `#2E7D5B` |

### Tipografía
- Títulos y números grandes: **Fraunces** 500 (`'Fraunces', Georgia, serif`).
- Todo lo demás: **Inter** 400/500/600.
- Agregar a la `<link>` de Google Fonts en `index.html`: `family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600`.
- **Nada en mayúsculas sostenidas** (sin `uppercase`, sin `letter-spacing` amplio). Escritura normal.

### Estructura general
- Contenedor centrado, `max-width: 1080px`, padding `clamp(28px,5vw,56px)` arriba y `clamp(20px,4vw,48px)` a los lados.
- Bloques apilados con `gap: 28px`.
- Estilos en un archivo propio (por ejemplo `src/pages/mama.css` con prefijo de clases `mm-`, como `d1-`/`d2-`/`d3-`) o con Tailwind; no reutilizar clases de los diseños de invitación.

## 4. Secciones (de arriba a abajo)

### 4.1 Encabezado
- Línea pequeña: "Panel de confirmaciones" (14px, 500, secundario).
- Título: "Almuerzo de Feli" (Fraunces 500, `clamp(32px,5vw,48px)`, line-height 1.08). Usar `party.birthdayKid`.
- Debajo, en fila que se envuelve (gap `8px 18px`, 15px): íconos de línea de 16px + fecha, hora y lugar desde `src/config/party.ts`.
- A la derecha (o debajo en celular): una píldora blanca con un punto verde de 8px y el texto "Última confirmación: 29 nov, 6:05 p.m." (fecha del registro más reciente). Si no hay ninguno: "Aún no hay confirmaciones".

### 4.2 Resumen (4 tarjetas)
Grilla `repeat(auto-fit, minmax(150px, 1fr))`, gap 12px. Cada tarjeta: padding `20px 22px`, etiqueta 14px/500 y número en Fraunces 44px.
1. **Asisten en total** — tarjeta con fondo de acento, texto blanco, debajo del número "personas". Valor = suma de niños + adultos.
2. **Niños** — suma de `ninos`.
3. **Adultos** — suma de `adultos`.
4. **Registros** — cantidad de documentos.

### 4.3 Alergias a tener en cuenta
- Solo se muestra si alguien tiene alergia.
- Recuadro ámbar con ícono de advertencia y título "Alergias a tener en cuenta" (16px, 600).
- Chips blancos que se envuelven: "**Nombre** · alimento".

### 4.4 Registros (lista)
- Tarjeta blanca con `overflow: hidden`.
- Cabecera (padding `20px 22px`): título "Registros" (Fraunces 24px) + al lado "7 registros" (14px, secundario). A la derecha, un buscador (`type="search"`, alto 44px, radio 12px, ícono de lupa a la izquierda, placeholder "Buscar por nombre", con `<label>` oculto visualmente). Filtra por nombre sin importar mayúsculas ni tildes.
- Cada fila (padding `16px 22px`, borde superior `#EEEAE4`), en flex que se envuelve (gap `12px 24px`):
  - Avatar circular de 42px con las iniciales (fondo acento claro, texto acento, 15px/600).
  - Nombre (16px/600) y debajo "Registrado el 29 nov, 6:05 p.m." (14px, secundario). Si fue editado, agregar " · editado".
  - Chips: "2 niños", "1 adulto" (singular/plural correcto) y, si aplica, "Alergia: Maní" en ámbar.
  - Al final, el total de la fila en Fraunces 20px: "3 personas".
- Orden: más reciente primero.
- Sin resultados de búsqueda: "No hay registros con ese nombre." centrado.
- Sin ningún registro: "Todavía nadie ha confirmado. Las confirmaciones aparecerán aquí en cuanto lleguen."
- Cargando: tarjetas y filas en gris claro (skeleton) o el texto "Cargando confirmaciones…".

### 4.5 Formato de fecha y hora
`29 nov, 6:05 p.m.` — meses abreviados en minúscula (`ene feb mar abr may jun jul ago sep oct nov dic`), hora en 12 h con `a.m.`/`p.m.`, zona horaria de Guatemala (`America/Guatemala`).

## 5. Celular
Debe verse bien desde 360px de ancho (la mamá probablemente lo abra en el teléfono):
- El resumen queda en 2 columnas.
- El buscador baja debajo del título y ocupa todo el ancho.
- En cada fila, los chips y el total bajan a una segunda línea debajo del nombre.
- La píldora "Última confirmación" queda debajo del encabezado.

## 6. Accesibilidad
- Contraste de texto ≥ 4.5:1 (los colores de arriba ya cumplen).
- Íconos decorativos con `aria-hidden="true"`; el resumen como `<section aria-label="Resumen">`.
- Buscador con `<label>`; objetivos táctiles de al menos 44px.

## 7. Fuera de alcance
- No cambiar los diseños de invitación 1, 2 y 3 (salvo el guardado del formulario indicado en la sección 2).
- No hacer commit; dejar los cambios listos para revisar.
