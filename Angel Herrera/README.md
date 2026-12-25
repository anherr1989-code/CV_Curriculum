# Angel Herrera — Landing 3D

Landing profesional de **Angel Herrera** (analítica, SEO técnico, desarrollo web y automatización), en su versión cinematográfica 3D. Construida a partir de la información pública de su perfil en [Kromiax](https://web.kromiax.workers.dev/).

Sin build, sin frameworks y sin dependencias instaladas: HTML, CSS y JavaScript puro, con **Three.js 0.187** cargado desde CDN mediante `importmap`.

![Escena 3D de constelación de datos sobre la que se apoya el hero](preview-dark.webp)

La versión editorial anterior (tema claro/oscuro, sin WebGL) sigue disponible en [`classic/index.html`](classic/index.html) y está enlazada desde el pie de página.

## Idea de diseño

La landing original es editorial y formal (marfil, azul marino y bronce). La versión 3D conserva esa identidad y la lleva a un registro cinematográfico:

- **Azul noche** `#070f19` como base, **champagne** `#d8b98a` como acento y **azul acero** `#46697a` como color secundario.
- **WebGL solo donde aporta**: una constelación de datos (nodos, enlaces y polvo volumétrico) que responde al puntero y al scroll detrás del hero.
- **CSS 3D para el contenido**: las tarjetas se inclinan en perspectiva y el carrusel de certificaciones gira en profundidad, pero el texto sigue siendo HTML real, seleccionable, accesible y nítido.
- **El 3D se retira al bajar**: cada sección aplica un velo progresivo, así la escena no compite con la lectura.

## Cómo verlo

Necesita un servidor local: los módulos ES y el `importmap` no funcionan con `file://`.

```bash
cd "/home/codigo/Projects/Angel Herrera"
python3 -m http.server 4173
```

Abre <http://127.0.0.1:4173/>. La versión clásica queda en <http://127.0.0.1:4173/classic/>.

## Estructura

```text
.
├── index.html      # Contenido, metadatos, JSON-LD, importmap y fallback sin JS
├── styles.css      # Tokens, layout, escena, tarjetas 3D, carrusel y responsive
├── scene.js        # Escena Three.js: constelación, polvo, rejilla y cámara
├── app.js          # Parallax, reveal, tilt, carrusel, formulario, copiar, menú
├── assets/         # Retrato, captura de Kromiax, favicon y Open Graph
├── classic/        # Versión editorial anterior (index.html, styles.css, script.js)
└── preview-*.webp  # Capturas de la versión clásica
```

## Cómo funciona la escena 3D

`scene.js` construye una escena mínima y barata de renderizar:

| Elemento | Detalle |
| --- | --- |
| Nodos | 120 (66 en móvil) dentro de una esfera de radio 8,6, con tamaño atenuado por distancia y textura de punto generada en canvas. |
| Enlaces | Segmentos `LineSegments` entre nodos a menos de 3,1 unidades, máximo 3 por nodo. |
| Polvo | 980 partículas (520 en móvil) en una esfera de radio 26. |
| Suelo | `GridHelper` atenuado para dar horizonte y escala. |
| Cámara | 52° de FOV; se desplaza con el puntero (lerp 0,045) y se acerca con el scroll. |

Decisiones técnicas pensadas para que no se sienta pesado:

- `devicePixelRatio` limitado a **2** (1,75 en pantallas pequeñas).
- Render pausado con `visibilitychange` y un único frame cuando `prefers-reduced-motion` está activo.
- Sin `Clock` (deprecado en r187): el tiempo sale de `performance.now()`.
- Sin texturas ni modelos externos: la única textura se dibuja en un canvas de 64 × 64.
- Canvas transparente (`alpha: true`) sobre degradados CSS, así el peso visual lo controla el CSS.

## Interacciones

- **Parallax de puntero**: el hero mueve capas a distinta profundidad (`--mx`, `--my`) y un foco sigue al cursor (`--px`, `--py`).
- **Tilt 3D**: retrato, tarjetas de servicios y principios se inclinan con el puntero (máx. 5–10°) y muestran un brillo radial bajo el cursor.
- **Carrusel de certificaciones**: con 4 o más resultados gira en perspectiva (arrastrar, flechas, clic en una tarjeta lateral, `←`/`→`, `Home`/`End`). Con 3 o menos se muestra como fila plana centrada, sin controles.
- **Filtros**: recalculan el carrusel y actualizan el contador `aria-live`.
- **Formulario**: valida nombre, email, necesidad y mensaje, marca campos con error y abre `mailto:` con asunto y cuerpo ya escritos.
- **Copiar correo** con confirmación tipo toast y respaldo `execCommand` fuera de contextos seguros.

## Accesibilidad y rendimiento

- Un solo `h1`, regiones semánticas, skip link, foco visible y `aria-expanded` en el menú móvil.
- Toda la información es HTML: la escena WebGL es decorativa (`aria-hidden`) y el carrusel conserva sus diez tarjetas en el DOM.
- **axe-core (WCAG 2.1 A/AA): 0 infracciones** en escritorio (1440 × 900) y móvil (390 × 844).
- `prefers-reduced-motion` desactiva animaciones, tilt, marquesina y el bucle de render.
- Sin JS: un bloque `<noscript>` convierte el carrusel en una rejilla estática y muestra todo el contenido.
- Sin WebGL o sin CDN: se retira el canvas y los degradados CSS sostienen la escena.

## Personalizar

### Paleta y tipografía

Todos los colores y medidas están en `:root`, al inicio de `styles.css`. La escena usa sus propios colores (`champagne`, `steel`) al inicio de `scene.js`.

### Escena

En `scene.js`: `nodeCount`, `nodeRadius`, `maxLinkDistanceSq`, `dustCount`, la rejilla y la posición base de la cámara (`13.2`).

### Certificaciones

Cada tarjeta es un `article.cert-card[data-cert][data-cat]`. Categorías: `analytics`, `dev`, `automation`, `lang`. Si cambias el número de tarjetas, actualiza los contadores de los filtros y el total del hero.

### Correo y enlaces

El correo actual es `kromiaxlab@proton.me` (el de Kromiax). Aparece en el formulario, el botón de copiar, el `mailto:` de `app.js` y el JSON-LD de `index.html`.

## Publicar

Es un sitio estático: sube la carpeta completa tal cual, con `assets/` y `classic/` incluidas.

1. Cambia `og:image` y `twitter:image` por URL absolutas.
2. Añade `<link rel="canonical">`.
3. No publiques `3d/` (ya no existe) ni sirvas `classic/` como portada: es solo el archivo de la versión anterior.

## Verificación realizada

- Render en Chromium headless a 1024 × 768, 1280 × 800, 1440 × 900 y 390 × 844, sin errores ni excepciones en consola.
- Sin desbordamiento horizontal en los cuatro tamaños.
- Carrusel: avance, filtrado por categoría, teclado, modo plano y contador correctos.
- Formulario: 4 errores detectados con envío vacío y toast informativo.
- Menú móvil: abre, cierra con Escape, con clic fuera y al navegar.
- `prefers-reduced-motion`: contenido visible, sin transformaciones ni animación.
- Parallax y tilt verificados por evento de puntero real (matrices 3D aplicadas).
- `scene.dataset.ready === "true"` en todos los tamaños: la escena WebGL arranca de verdad.
