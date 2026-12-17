# Pad de beats · DAVIARENA

Experiencia web estilo *Guitar Hero* para pantalla vertical (9:16) y táctil. Se elige uno de 3 beats (Dembow 95 BPM, Trap 140, Perreo 105) y se pueden cambiar los sonidos de bajo, acordes y synth. Las notas caen por 6 columnas (Bombo, Caja, Hi-hat, Bajo, Acordes, Synth); el jugador las toca justo cuando llegan al círculo, suma puntos según la precisión y lo que acierta queda sonando, así arma un beat de reggaetón a 95 BPM. Al final puede escuchar el beat completo y su propia grabación.

Hecho para las experiencias de DAVIARENA (Sabaneta, Medellín). Sin dependencias, sin build: HTML + CSS + JavaScript plano y Web Audio API.

## Probar en local

Los audios se cargan con `fetch`, así que hay que servir la carpeta (abrir `index.html` con doble clic no carga las muestras y el juego usa los sonidos sintéticos de respaldo).

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicar en GitHub Pages

1. Crear el repositorio y subir esta carpeta a la rama `main`.
2. En *Settings → Pages* elegir **Source: GitHub Actions**.
3. El flujo `.github/workflows/pages.yml` publica el sitio en cada push.

## Estructura

```
index.html          página y marcado
css/style.css       estilos
js/app.js           motor de audio, modo libre y modo juego
tools/build_single.py  genera dist/pad-beats.html (todo en un solo archivo)
assets/audio/       muestras (bombo, caja, bajo y synth)
assets/img/         4 poses de las bailarinas (sprites con transparencia)
docs/AUDIO.md      cómo se prepararon las muestras
```

## Cómo funciona

- **Motor de audio:** Web Audio con planificador de semicorcheas (64 pasos = 4 compases). Cada pad es una función que suena en los pasos que le tocan.
- **Notas:** se derivan "sondeando" cada pad en un `OfflineAudioContext`, así el juego siempre coincide con lo que suena.
- **Rondas y dificultad:** 3 rondas que suben de dificultad: Bajo + Acordes (8 notas), Synth + Hi-hat (12) y Bombo + Caja (24, la más densa). Cada ronda suma 2 instrumentos. Un instrumento queda fijo en bucle si se acierta al menos el 60 % de sus notas.
- **Puntos:** `(20 + 80·precisión² + 20 si es perfecto) × combo` (el combo sube cada 10 aciertos, hasta x4). Nota final de S a D.
- **Táctil:** eventos de puntero con multitoque. En teclado: 1–6 o A S D F J K.
- **Muestras con respaldo:** si una muestra no carga, el pad usa su sonido sintetizado.
- **Beats y sonidos:** cada beat trae su juego de sonidos (`BEATS` en `js/app.js`); en la pantalla de inicio cada botón de bajo/acordes/synth cambia la variante (808, Perreo, Reese, Pluck, Piano, Campanas, Arpegio, Supersaw, Lead, FM...). Las variantes *Hook* usan los audios reales y solo existen en Dembow (95 BPM).
- **Modo libre:** enlace "Modo libre" en la pantalla de inicio (pads, estilos Reggaetón/Trap y grabación de 30 s).

## Pendientes conocidos

- Hi-hat, acordes, voces y FX siguen sintetizados; faltan sus audios.
- No se ha probado en iOS real (sin pantalla completa; el interruptor de silencio puede mutear el audio) ni en la pantalla del evento.
- Dificultad por ajustar tras una prueba con público (`FALL`, `PERF`, `GOOD` en `js/app.js`).

## Licencias y derechos

- **Código:** sin licencia definida todavía (el propietario del repo debe elegirla antes de hacerlo público).
- **Audio:** las muestras de `assets/audio/` provienen de audios generados por el autor con Suno a partir de sus propios prompts. Revisar los términos del plan de Suno usado antes de uso comercial. No contienen material de Alcolirykoz ni de terceros.
- **Imágenes:** las bailarinas fueron generadas por el autor con Gemini. Revisar los términos de uso del servicio.
- **Marcas:** el nombre DAVIARENA aparece en el título de la página. No se incluyen logos de DAVIARENA, BreakfastLive ni Alcolirykoz; el uso de nombres o logos del artista requiere su autorización.
