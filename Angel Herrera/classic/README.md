# Angel Herrera — Landing profesional

Landing page estática para presentar el perfil de **Angel Herrera** (analítica, SEO técnico, desarrollo web y automatización), construida a partir de la información pública de su perfil en [Kromiax](https://web.kromiax.workers.dev/).

Sin frameworks, sin build y sin librerías de JavaScript. HTML, CSS y JS puro.

![Vista previa de escritorio, tema claro](../preview-desktop.webp)

![Vista previa de escritorio, tema oscuro](../preview-dark.webp)

![Vista previa móvil](../preview-mobile.webp)

## Qué incluye

- **Hero** con foto, disponibilidad, propuesta de valor y accesos directos.
- **Sobre mí** con enfoque, experiencia en Kromiax y principios de trabajo.
- **Servicios**: analítica y medición, SEO técnico, desarrollo web, automatización e IA.
- **10 certificaciones filtrables** por área (Google, Semrush, n8n Academy y Cursa).
- **Caso Kromiax** con captura del sitio y enlace en vivo.
- **Estética formal**: marfil, azul marino y bronce, con tipografía editorial y detalles de consultoría.
- **Modo claro / oscuro** con botón sol/luna en la cabecera, persistencia y respeto por la preferencia del sistema.
- **Proceso** de trabajo en cuatro fases y **FAQ** desplegable.
- **Contacto** con formulario `mailto:` y botón para copiar el correo.
- **SEO**: metadatos, Open Graph, Twitter Card y datos estructurados `Person`.
- **Accesibilidad**: navegación por teclado, skip link, `aria-*`, foco visible, movimiento reducido y contraste revisado.
- **Responsive** de 320 px a 1920 px, sin desbordamiento horizontal.

## Cómo verlo en local

```bash
cd /home/codigo/Projects
python3 -m http.server 4173
```

Abre <http://127.0.0.1:4173/>.

No es necesario compilar nada. Se recomienda usar el servidor local (y no `file://`) para probar el formulario y el botón de copiar.

## Estructura

```text
.
├── index.html                 # Contenido y datos estructurados
├── styles.css                 # Diseño, temas, responsive y animaciones
├── script.js                  # Tema, menú, filtros, FAQ, copiar correo y formulario
├── robots.txt
├── assets/
│   ├── angel-herrera.jpg/.webp # Foto optimizada (4:5)
│   ├── kromiax-preview.webp    # Captura del caso
│   ├── og-image.png/.svg       # Imagen para compartir en redes
│   └── favicon.svg
├── preview-desktop.webp        # Referencia visual del tema claro
├── preview-dark.webp           # Referencia visual del tema oscuro
└── preview-mobile.webp         # Referencia visual móvil
```

## Paleta

La identidad visual es formal y editorial, alineada con la foto de traje:

- Marfil cálido `#f5f2ec` — fondo principal.
- Azul marino `#0f1f33` — texto, botones y pie.
- Bronce `#7d5f36` — acentos, cifras y enlaces.
- Azul acero `#46697a` — detalles secundarios.

El **tema oscuro** invierte la base: azul noche `#0b1522`, superficies `#101f30`, marfil `#f2eee6` y champagne `#d8b98a`. Las dos paletas viven en variables CSS al inicio y al final de `styles.css`.
- Tinta clara `#fbf9f5` — texto sobre azul marino.

Las variables están al inicio de `styles.css` (`:root`), así que se puede ajustar toda la paleta desde ahí.

## Tema claro / oscuro

El botón de la cabecera alterna entre ambos temas. La elección se guarda en `localStorage` con la clave `angel-theme`; si no existe, se usa `prefers-color-scheme` del sistema. El tema se aplica en un script inline del `<head>` para evitar el parpadeo inicial y se actualiza también el `theme-color` del navegador.

Para forzar un tema por defecto, cambia la lógica del script inline de `index.html` o elimina la lectura de `localStorage`/`matchMedia`.

## Personalizar antes de publicar

### 1. Correo y enlaces

El correo actual es **`kromiaxlab@proton.me`**, el de Kromiax, para que el CTA funcione desde ya. Si Angel tiene un correo personal, reemplázalo en:

- `index.html` — 8 apariciones (JSON-LD, contacto, botón de copiar, formulario y pie).
- `script.js` — constante `SITE.email` al inicio.

Busca y reemplaza `kromiaxlab@proton.me` por el correo definitivo.

Añade también LinkedIn, GitHub o el canal que prefiera en la sección de contacto y en el pie.

### 2. Foto

Sustituye `assets/angel-herrera.jpg` y `assets/angel-herrera.webp` manteniendo el nombre y una proporción 4:5 (por ejemplo, 880 × 1100 px). La imagen actual está optimizada y pesa menos de 70 KB.

### 3. Certificaciones

Cada certificación es un `article.cert-card` con:

```html
<article class="cert-card" data-cat="dev">
  ...
</article>
```

Categorías disponibles: `analytics`, `dev`, `automation`, `lang`. Si añades o quitas tarjetas, actualiza también los contadores de los filtros y el total del hero.

### 4. Textos y caso

Todo el contenido está en `index.html`, en español. Los textos del caso Kromiax se basan en la información pública del sitio. Ajusta las descripciones si Angel quiere dar otro enfoque a su rol.

### 5. Dominio, SEO y Open Graph

Antes de publicar:

- Cambia `og:image` y `twitter:image` por la URL **absoluta** de `assets/og-image.png` (por ejemplo, `https://tudominio.com/assets/og-image.png`). Muchas redes sociales no resuelven rutas relativas.
- Añade `<link rel="canonical" href="https://tudominio.com/">`.
- Crea un `sitemap.xml` con el dominio final y añade su referencia en `robots.txt`.
- Revisa el JSON-LD `Person` si añades nuevos enlaces o credenciales.

## Publicar

Es un sitio estático: se puede subir la carpeta tal cual.

- **Cloudflare Pages**: conecta el repositorio, sin comando de build y con el directorio raíz como salida. También puedes usar `npx wrangler pages deploy .`.
- **Netlify / Vercel**: arrastra la carpeta o conecta el repositorio como sitio estático.
- **GitHub Pages**: sube el contenido a la rama de publicación y activa Pages en la raíz.

Activa HTTPS. El formulario no necesita backend porque abre el cliente de correo del visitante, pero tampoco envía nada por sí solo.

## Formulario de contacto

El formulario valida los campos y genera un enlace `mailto:` con asunto y cuerpo ya escritos. Si se quiere recibir el mensaje sin depender del cliente de correo, hay que conectar un servicio:

- Formspree, Netlify Forms o Basin.
- Una función de Cloudflare Workers.
- Un endpoint propio.

En ese caso, sustituye el bloque `form.addEventListener("submit", ...)` de `script.js` por una petición `fetch` al servicio elegido.

## Accesibilidad y rendimiento

- Un solo `h1`, jerarquía de encabezados correcta y regiones semánticas.
- Skip link, foco visible, menú móvil con `aria-expanded`, filtros con `aria-pressed` y contador `aria-live`.
- `prefers-reduced-motion` desactiva animaciones y marquesina.
- Contraste y semántica revisados con axe (WCAG 2.1 A/AA): **0 infracciones** en ambos temas, escritorio y móvil.
- Imágenes optimizadas, `loading="lazy"` en la captura del caso y `fetchpriority="high"` en el retrato.
- Sin cookies, sin analítica y sin scripts de terceros (solo se cargan las fuentes de Google Fonts).

## Fuente del perfil

- Sitio: <https://web.kromiax.workers.dev/>
- Perfil extraído del equipo y de los datos estructurados `Person` del sitio: **Angel Herrera**, *Analítica y Desarrollo*.
- Certificaciones mostradas tal como las emite cada plataforma: Google Analytics, Technical SEO and AI Search Essentials with Semrush, insignias de HTML, CSS y JavaScript de Google, HTML y CSS para la creación de Websites, n8n Quickstart, Programación Python desde cero, Linux desde cero y Curso de inglés para principiantes.

La foto fue proporcionada por Angel Herrera para este perfil. Está optimizada en `assets/angel-herrera.jpg` y `assets/angel-herrera.webp` (880 × 1100 px, proporción 4:5).
