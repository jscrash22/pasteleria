# Proyecto: Página web de venta de pasteles (Front-end)

## Objetivo

Construye una página web de una pastelería llamada **"Dulce Real"** (puedes cambiar el nombre si se te ocurre uno mejor). La página debe vender pasteles, verse elegante y profesional, y funcionar **100% en el navegador, sin backend**.

## Reglas técnicas (obligatorias)

- Solo **HTML, CSS y JavaScript puro** (vanilla). Sin frameworks, sin Node, sin build tools.
- **Solo front-end**: no crear servidor, base de datos ni APIs. Los datos de los pasteles viven en un arreglo de JavaScript.
- Debe abrirse con doble clic en `index.html`.
- Código limpio, comentado y organizado.
- Totalmente **responsive** (móvil, tablet y escritorio), con enfoque mobile-first.
- Accesible: etiquetas semánticas, `alt` en imágenes, contraste suficiente, navegación con teclado.
- Idioma de la página: **español**.

## Estructura de archivos

```
pasteleria/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── img/            (opcional, ver sección de imágenes)
```

## Paleta de colores (azul y dorado)

Define todo con variables CSS en `:root`:

| Variable | Color | Uso |
|---|---|---|
| `--azul-oscuro` | `#0A1F44` | Fondos principales, header, footer |
| `--azul` | `#1B3A7A` | Secciones alternas, botones secundarios |
| `--azul-claro` | `#E8EEF9` | Fondos suaves, tarjetas |
| `--dorado` | `#D4AF37` | Acentos, botones principales, títulos destacados |
| `--dorado-claro` | `#F0D77B` | Hover, detalles, degradados |
| `--blanco` | `#FFFFFF` | Texto sobre fondos oscuros |
| `--texto` | `#1A1A2E` | Texto sobre fondos claros |

Usa degradados sutiles dorado → dorado claro en botones y líneas decorativas. No introduzcas otros colores de acento.

## Tipografía

- Títulos: una fuente serif elegante (por ejemplo **Playfair Display** de Google Fonts).
- Texto: una sans-serif legible (por ejemplo **Poppins** o **Lato**).
- Incluye fuentes de respaldo (`serif`, `sans-serif`).

## Secciones de la página

1. **Header / Navbar** (fijo al hacer scroll)
   - Logo/nombre a la izquierda, enlaces (Inicio, Pasteles, Nosotros, Contacto) y botón del carrito con contador.
   - Menú hamburguesa en móvil.

2. **Hero**
   - Fondo azul oscuro con detalles dorados.
   - Título grande, subtítulo y botón "Ver pasteles".
   - Imagen o ilustración de un pastel.

3. **Catálogo de pasteles**
   - Mínimo **8 productos** generados desde un arreglo en JS (nombre, descripción, precio, categoría, imagen).
   - Tarjetas con imagen, nombre, descripción corta, precio y botón "Agregar al carrito".
   - **Filtros por categoría** (Todos, Chocolate, Frutas, Tres leches, Cumpleaños, etc.).
   - **Barra de búsqueda** por nombre.

4. **Carrito de compras** (panel lateral deslizable)
   - Agregar, quitar y cambiar cantidad de productos.
   - Mostrar subtotal y total.
   - Guardar el carrito en `localStorage` para que no se pierda al recargar.
   - Botón "Finalizar pedido" que abra un formulario/modal simple (nombre, teléfono, dirección, fecha de entrega) y muestre un mensaje de confirmación simulado. **No se envía a ningún servidor.**

5. **Por qué elegirnos / Nosotros**
   - 3 o 4 iconos con ventajas (ingredientes frescos, hecho a mano, entrega a domicilio, personalizados).

6. **Testimonios**
   - 3 reseñas de clientes ficticios con estrellas doradas.

7. **Contacto**
   - Formulario (nombre, correo, mensaje) con validación en JavaScript y mensaje de éxito simulado.
   - Datos de contacto y horario.

8. **Footer**
   - Fondo azul oscuro, enlaces, redes sociales (iconos), derechos reservados.

## Funcionalidades de JavaScript

- Renderizar el catálogo dinámicamente desde un arreglo de objetos.
- Filtrar por categoría y buscar por texto en tiempo real.
- Lógica completa del carrito (agregar, eliminar, +/- cantidad, total, persistencia con `localStorage`).
- Menú móvil, scroll suave y navbar que cambia de estilo al hacer scroll.
- Validación de formularios con mensajes de error claros.
- Animaciones de aparición al hacer scroll (`IntersectionObserver`).
- Notificación tipo "toast" al agregar un producto al carrito.
- Formato de precios con `toLocaleString` (moneda USD).

## Diseño y estilo

- Estilo **elegante y premium**: mucho espacio en blanco, bordes redondeados, sombras suaves.
- Efectos hover en tarjetas y botones (elevación, brillo dorado).
- Transiciones suaves (0.3s).
- Usa CSS Grid y Flexbox para los layouts.
- Líneas o separadores dorados entre secciones.

## Imágenes

- Preferiblemente usa imágenes de **Unsplash** mediante URL directa, por ejemplo `https://images.unsplash.com/...?w=600`, o placeholders con degradado azul/dorado si no hay conexión.
- Todas con `alt` descriptivo y `loading="lazy"`.

## Criterios de aceptación

- [ ] Se abre `index.html` y todo funciona sin instalar nada.
- [ ] Solo se ven tonos de azul y dorado (más blanco y texto oscuro).
- [ ] Se ve bien en móvil (360px), tablet (768px) y escritorio (1280px+).
- [ ] El carrito funciona y conserva los datos al recargar.
- [ ] Los filtros y la búsqueda funcionan.
- [ ] Los formularios validan y muestran mensajes.
- [ ] Sin errores en la consola del navegador.

## Instrucciones finales para el agente

1. Crea primero la estructura de carpetas y archivos.
2. Escribe el HTML semántico, luego el CSS y por último el JavaScript.
3. Prueba mentalmente cada funcionalidad y corrige errores antes de terminar.
4. Al finalizar, entrega un resumen breve de lo que construiste y cómo abrir el proyecto.
