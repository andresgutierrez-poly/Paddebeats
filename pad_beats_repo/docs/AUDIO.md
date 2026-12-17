# Preparación de las muestras

Todas las muestras se pasan a **95 BPM, La menor**, el tempo del pad.

| Archivo | Origen | Proceso |
|---|---|---|
| `kick.wav` | "Pulso Dembow" (audio propio, ~95 BPM) | Golpe grave aislado en t=2,60 s, 0,46 s, fade 0,06 s, normalizado a 0,92, mono 44,1 kHz |
| `snare.wav` | "Pulso Dembow" | Golpe seco aislado en t=2,27 s, 0,30 s, fade 0,05 s, mismo formato |
| `hook0–3.mp3` | "Plucky Hook" (audio propio, 92 BPM, Sol# menor) | 4 compases desde el segundo 28,78; +1 semitono; 92 → 95 BPM; filtro pasa-altos a 150 Hz (pluck); un archivo por compás con 0,45 s de cola |
| `bass0–3.mp3` | "Plucky Hook" | Mismo proceso con filtro pasa-bajos a 150 Hz (sub-bajo) |

Comandos usados (ffmpeg con `rubberband`):

```bash
ffmpeg -ss 28.775 -t 10.9 -i Plucky_Hook.mp3 -ac 1 -ar 44100 raw.wav
ffmpeg -i raw.wav -af "rubberband=tempo=1.0323:pitch=1.0595:transients=crisp" st.wav
# filtros 150 Hz (Butterworth orden 6, fase cero) y corte en 4 compases de 2,526 s
# codificación: libmp3lame 80 kbps
```

En el juego, cada muestra `hookN`/`bassN` suena en el primer paso del compás N (`js/app.js`: `sHook`, `bHook`).
