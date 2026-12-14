# Pasar este proyecto a Claude Code

Abrí **esta misma carpeta** en Visual Studio Code:

```
E:\Programas\CURSOR UEAS\Leonel Gallo Portfolio
```

Después abrí Claude Code y pegá el bloque de abajo. No hace falta explicar el
proyecto: `CLAUDE.md` ya está en la raíz y Claude lo lee solo.

## Prompt para pegar

```
Este es mi portfolio personal, publicado en https://tolei.dev con GitHub Pages.
Es un sitio estático en HTML, CSS y JavaScript vanilla, sin build ni dependencias.

Leé CLAUDE.md en la raíz antes de tocar nada. Ahí están el stack, la estética,
cómo funcionan el i18n y el tema claro/oscuro, y varias decisiones que parecen
errores pero son intencionales (los PDF del CV, el email de contacto, los
previews en PNG).

Hablame siempre en español.
Antes de hacer commit, confirmá conmigo: cada push a main despliega el sitio.
Los commits van como Tolei <soytolei@gmail.com>, sin trailers Co-authored-by,
y nunca con la cuenta laboral LeonelGalloTR.

Primero recorré el proyecto y decime, en pocas líneas, qué entendiste y si
falta algo en CLAUDE.md. No cambies archivos todavía.
```

## Si clonás el repo en otra carpeta

`CLAUDE.md` está commiteado en local, pero todavía no se subió a GitHub.
Un clone nuevo no lo va a tener. En ese caso, copiá la carpeta entera o pedí
que se publique ese commit antes.
