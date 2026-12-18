# Guion: De Salta al mundial de robótica (piloto)
- Objetivo: que conozcan el logro del equipo y relacionen al IITA con robótica, programación e IA.
- Público: adolescentes y jóvenes de Salta interesados en tecnología, y sus familias.
- Destinos y formatos: reels 9:16 (principal) y YouTube o web 16:9 con las mismas escenas.
- Duración objetivo: 31 s.
- Supuestos y datos a confirmar: ver la lista de `brief.md`. Sin locución; textos sin segunda persona porque el trato no está definido.

## Escenas
Cortes al ritmo de la música (120 BPM: todos los cortes caen en un pulso).

| # | Tiempo | Imagen (qué se ve) | Texto en pantalla | Locución / voz | Pieza de marca |
|---|---|---|---|---|---|
| 1 | 0:00–0:03,5 | Gancho: cancha de fútbol de robots, con los robots y la pelota (GOPR0790) | Etiqueta: «RoboCup 2026» / Título: «De Salta al mundial de robótica» / Bajada: «Incheon, Corea del Sur» | — | escena (9:16 texto arriba, enfoque en los robots) |
| 2 | 0:03,5–0:07,5 | Estudiantes con los robots de fútbol (foto del 22/06) | Etiqueta: «Low Battery Messi» / Título: «Robots hechos por estudiantes» / Bajada: «Placas electrónicas propias, diseñadas con ayuda de IA.» | — | placa (fondo noche, foto en mosaico) |
| 3 | 0:07,5–0:11,5 | Robot de rescate en la pista (VID-20260703-WA0056, desde 1:10) [CONFIRMAR: robot del IITA] | Etiqueta: «Rescue Line» / Título: «Dos equipos: fútbol y rescate» / Bajada: «El IITA compitió en dos ligas de RoboCupJunior.» | — | escena tarjeta (9:16) o capa sobre video (16:9) |
| 4 | 0:11,5–0:15 | Partido en la cancha, robot en el centro (GOPR0775) | Etiqueta: «Soccer Open League» / Título: «Llegaron como campeones nacionales» / Bajada: «1.ª RoboCupJunior Soccer Argentina · Roboliga 2025» | — | escena |
| 5 | 0:15–0:18,5 | Escenario de la premiación con el nombre del equipo en pantalla (WA0049) | Etiqueta: «Premiación» / Título: «Low Battery Messi, en el escenario» / Bajada: «RoboCupJunior Soccer · SSL Technical Challenge» | — | escena tarjeta |
| 6 | 0:18,5–0:22 | La delegación en la Embajada Argentina en Seúl | Etiqueta: «Seúl» / Título: «Visita a la Embajada Argentina» / Bajada: «La delegación del IITA en Corea del Sur.» | — | escena tarjeta + transición de marca al final (golpe musical) |
| 7 | 0:22–0:26,5 | Fondo azul noche | Etiqueta: «En el IITA» / Título: «Robótica, programación e IA» / Bajada: «Cursos de 3 meses, 100 % prácticos y sin requisitos previos.» | — | placa (fondo noche) |
| 8 | 0:26,5–0:31 | Logo | «Una nueva forma de aprender» [CONFIRMAR: lema; faltan redes y web] | — | cierre (la batería se corta y queda el acorde final) |

## Locución completa
Sin locución en el piloto. Si se agrega, unas 70 palabras como máximo para 31 s.

## Notas para el editor
- El montaje completo está en `montaje.json` y se arma con `python3 herramientas/montar.py videos/2026-12-18_piloto-robocup-2026/montaje.json`.
- Música provisoria generada con `herramientas/musica_provisoria.py` (120 BPM, golpe en 0:22 y acorde final en 0:26,5). Reemplazar por un tema con licencia antes de publicar.
- Fotos alternativas en la biblioteca: taller de robots humanoides (20260706_151437, 20260706_160413) y visita a POSCO (20260707_*), por si no hay autorización para la foto de la embajada.
