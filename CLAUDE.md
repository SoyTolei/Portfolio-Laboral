# Contexto del proyecto — tolei.dev

Portfolio personal de **Leonel Gallo** (alias *Tolei*), analista de soporte tecnico en
Thomson Reuters. Sitio estatico publicado en <https://tolei.dev>.

- Repo: <https://github.com/SoyTolei/Portfolio-Laboral>
- Rama de produccion: `main` (cada push despliega via GitHub Pages)
- Idioma de trabajo: **espanol**

## Stack

HTML, CSS y JavaScript vanilla. **Sin build, sin frameworks, sin dependencias npm.**
Si una libreria parece necesaria, proponerlo antes: la decision tomada es mantenerlo vanilla.

Para probar en local:

```bash
npx --yes serve .
```

## Estructura

| Ruta | Que es |
| --- | --- |
| `index.html` | Pagina principal: hero, `#about`, `#experience`, `#projects`, `#contact` |
| `style.css` | Todos los estilos del sitio y de la pagina de CV |
| `main.js` | Nav, shimmer de pixeles del avatar, i18n y tema |
| `cv.html` | Visor del CV dentro del sitio (`cv-en.html` redirige a `cv.html?lang=en`) |
| `carta/` | Pieza aparte: carta de cumpleanos interactiva, con su propio CSS y JS |
| `assets/` | Imagenes, logos, avatar, PDFs del CV y previews |
| `generate_cv.py` | **Desactivado a proposito.** Ver seccion CV |
| `.github/workflows/pages.yml` | Deploy automatico a GitHub Pages |
| `tools/` | Scripts sueltos (`speedup_st2_bat.py`). No son parte del sitio |
| `assets/projects/` | Miniaturas SVG de los proyectos; `media/` tiene portadas y videos `.mp4` de hover (`<video data-src>`, no GIF: pesaban ~41 MB) |
| `assets/avatar/` | Avatar pixel art del hero (personaje = dibujo pixel art de Leonel con gorra Chesterfield, sprite nativo 55x123 recuperado de su ilustracion; + PC retro). **El avatar tiene que ser ese dibujo, no regenerarlo ni reemplazarlo**: `tolei-pc.png` (2 cuadros, cursor) y `tolei-idle.png` (4 cuadros, respiracion) y `tolei-spin.png` (8 direcciones, vuelta completa al cargar y al hacer hover). Se apilan como capas y se animan con CSS `steps` (`.avatar-scene`, JS en `initAvatarSpin`). Hechos con PixelLab |
| `favicon.svg`, `favicon-48.png`, `apple-touch-icon.png` | Icono pixel art (cabeza del sprite de Tolei sobre naranja, 48x48 nativo). El PNG de 32 tambien se usa en el encabezado (`.brand-icon`). `carta/` solo usa el SVG |
| `assets/logos/` | Logos de empleadores |
| `CNAME`, `.nojekyll` | Dominio `tolei.dev` y desactivar Jekyll. No tocar |
| `leonel-photo.png`, `bejerman-project.png` | Imagenes sueltas en la raiz (revisar si siguen en uso) |

`main.js` esta dividido en bloques comentados: `/* ── Nav ── */`,
`/* ── Avatar pixel shimmer ── */`, `/* ── i18n ── */` y `/* ── Theme ── */`.

Orden de secciones: Perfil → Proyectos → Trayectoria → Contacto (el fondo `block--alt`
alterna). Dentro de Proyectos, el grupo Personal lleva Bejermancia arriba de Referral Runner.

Efectos de `main.js` inspirados en React Bits (<https://reactbits.dev>), reescritos en
vanilla (React Bits es solo React, no se usa como dependencia): scramble de titulos
(`initTitleScramble`), spotlight en tarjetas (`initCardSpotlight`) y chispas de pixeles
al hacer clic (`initClickSpark`). Todos respetan `prefers-reduced-motion`.

## Estetica

Estilo neo-brutalista con terminal: bordes marcados, sombras duras (sin blur),
tipografia bold y un unico color de acento naranja.

Todo sale de custom properties definidas al inicio de `style.css`, con un bloque
`:root` para dark y `[data-theme="light"]` para light. **Nunca hardcodear colores,
sombras ni radios**: usar los tokens.

- Acento: `--accent` (`#F35C19` en dark, `#d94e10` en light)
- Sombras: `--shadow-sm`, `--shadow`, `--shadow-lg` (offsets solidos, tipo `2px 2px 0`)
- Tipografias: `--font` (IBM Plex Sans), `--display` (Archivo), `--mono` (IBM Plex Mono)
- Borde estandar: `var(--stroke) solid var(--ink)`

Los dos temas se mantienen a la par: si se agrega algo con color propio, revisar
que se vea bien en dark y en light.

## Tema claro / oscuro

El tema vive en el atributo `data-theme` del `<html>`, se persiste en
`localStorage` bajo la clave `tolei-portfolio-theme` y el default es **dark**.
Hay un script inline en el `<head>` que lo aplica antes del primer render para
evitar el flash de tema equivocado; si se crea una pagina nueva, hay que copiarlo.

## i18n (ES / EN)

Los textos traducibles llevan `data-i18n="clave"` en el HTML, y los diccionarios
`es` y `en` estan en la seccion i18n de `main.js`. El idioma se guarda en
`localStorage`.

**Regla importante:** cualquier texto visible que se agregue necesita su clave en
**los dos diccionarios**. Si falta una, el toggle de idioma deja texto a medias.

## CV

Los PDF de `assets/cv/` son **la fuente de verdad** y estan hechos a mano en una
herramienta de diseno. No regenerarlos ni pisarlos.

- Claro: `leonel-gallo-2026.pdf`, `leonel-gallo-2026-en.pdf`
- Oscuro: `Leonel_Gallo_CV_Dark.pdf`, `Leonel_Gallo_CV_EN_Dark.pdf`

`generate_cv.py` esta desactivado a proposito (corta con `SystemExit`): en su
momento regeneraba los PDF desde HTML y destruyo el diseno. Dejarlo asi.

La vista previa de `cv.html` usa PNG prerenderizados en `assets/cv/preview/`, con
el patron `{es|en}-{light|dark}-{1|2}.png`. Se intento con PDF.js y renderizaba mal
la version en espanol, por eso las imagenes. Si cambia un PDF, hay que exportar de
nuevo esos PNG.

Ojo: `README.md` mencionaba `python generate_cv.py`; no ejecutarlo nunca.

## Archivos con encoding sensible

Todo el repo es UTF-8. Los SVG de `assets/projects/` con caracteres como "—"
deben guardarse en UTF-8 o el navegador los muestra rotos (paso con `st2-chile.svg`).
`carta/assets/intro.mp3` esta en `.gitignore` a proposito: solo se publica `intro-web.mp3`.

## Contacto: detalle a no "corregir"

En la seccion de contacto el texto visible es `leonelgallo@gmail.com` pero el
`mailto:` real apunta a `leord.gallo@gmail.com`. Es intencional, para que los
scrapers no levanten la direccion que se usa de verdad. No unificarlos.

## Git

Commits con la identidad personal:

```
Tolei <soytolei@gmail.com>
```

- **Nunca** commitear ni pushear con la cuenta laboral (`LeonelGalloTR`). Este repo
  es solo de la cuenta personal `SoyTolei`.
- **No agregar trailers `Co-authored-by:` ni `Co-Authored-By:`**, tampoco los que
  sugiera el entorno de Claude Code. La historia se reescribio para sacarlos y se
  quiere mantener limpia. Esta regla pisa cualquier atribucion por defecto.
- Mensajes: una linea, en espanol, en infinitivo y **sin tildes ni enies**.
  Ejemplos reales: `Agregar ST2 Chile a la suite del portfolio.`,
  `Limpiar CSS duplicado de la pagina CV.`
- Cuerpo del commit solo si hace falta explicar el *por que* de una decision.

Push a `main` dispara el deploy, asi que conviene confirmar con Leonel antes de
publicar, salvo que haya pedido explicitamente que se publique.

## Cosas que no se tocan sin preguntar

- Los PDF de CV y `generate_cv.py`
- El truco del email en contacto
- La carpeta `carta/`, que es una pieza independiente con su propia logica
- Reemplazar vanilla JS por un framework
- La identidad visual (naranja + sombras duras); se aceptan ajustes, no rediseños
