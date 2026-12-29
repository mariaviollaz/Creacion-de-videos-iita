# Evaluación del generador (claude)

Fecha: 20/12/2026, 04:28:27.

> Los datos de los pedidos de prueba son ficticios. Estas propuestas y sus previas **no se publican**.

| Caso | Control | Chequeos | Llamadas | Tiempo | Costo | Aprobable |
|---|---|---|---|---|---|---|
| Inscripciones con todos los datos | ✅ | 5/5 | 1 | 45 s | US$ 0,176 | ✅ |
| Inscripciones sin fechas | ✅ | 5/5 | 1 | 27 s | US$ 0,130 | ✅ con un cambio |
| Logro: la RoboCup 2026 | ✅ | 5/5 | 1 | 41 s | US$ 0,162 | ✅ con un cambio |
| Institucional para la web | ✅ | 4/4 | 1 | 65 s | US$ 0,219 | ✅ con un cambio |
| Pedido de cambios | ✅ | 4/4 | 2 | 53 s | US$ 0,272 | ✅ |

**Total:** US$ 0,959 · **promedio por pedido:** US$ 0,192 · **tiempo promedio:** 46 s.

La columna «Aprobable» la completa una persona después de mirar las previas (meta de la fase 1: 4 de 5).

**Revisión de la persona (29/12/2026): 5 de 5 aprobables**, tres con un cambio menor.

1. Sin cambios: responde que sí a todas las preguntas.
2. Cambiaría la foto de la escena 2: dos estudiantes posando con los robots no van con «100 % prácticos». Para ese texto tendría que verse a chicos trabajando.
3. Muestra que hubo un viaje, pero no termina de contar una historia. Todo lo demás, bien.
4. Se entiende qué hace el IITA, pero faltan fotos que muestren mejor sus actividades (la biblioteca tiene pocas).
5. Sin cambios.

Lo que se corrigió en las instrucciones del generador después de esta revisión: que cada foto muestre lo que dice su texto (no solo el mismo tema), que pida el material que falta y que ordene las escenas como una historia.

## 1. Inscripciones con todos los datos

*Qué se prueba:* Que use los datos del pedido tal cual, sin agregar otros, y que el llamado a la acción sea claro.

**Pedido:** Abrimos inscripciones para el curso de robótica. Queremos mostrar que se aprende armando robots de verdad, como los que llevamos a la RoboCup.
**Datos:** Inicio: lunes 1 de marzo de 2027. Cursada: lunes de 18 a 21 h. Desde 12 años. Consultas por mensaje directo.

**Idea:** En el curso de robótica del IITA se aprende armando robots de verdad, como los que el instituto llevó a la RoboCup 2026.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 3.5 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | *ROBÓTICA* / **Se aprende armando robots** |
| 2 | escena | 4 | GOPR0790.JPG | *ROBOCUP 2026* / **Como los que llevamos a Corea** |
| 3 | escena | 3.5 | VID-20260703-WA0056.mp4 (desde 72 s) | **Diseñados por estudiantes** / Robots y placas electrónicas propias. |
| 4 | escena | 3.5 | GOPR0775.JPG | *ROBOLIGA 2025* / **Campeones nacionales de fútbol de robots** |
| 5 | escena | 4.5 | 20260706_151437.jpg | *EL CURSO* / **100 % práctico** / Sin requisitos previos. 3 docentes cada 16 estudiantes. |
| 6 | placa | 5 | — | *INSCRIPCIONES* / **Inicio: lunes 1 de marzo** / Lunes de 18 a 21 h · Desde 12 años |
| 7 | cierre | 5 | — | **Inscripciones abiertas. Consultas por mensaje directo.** |

Transición de marca después de la escena 4.

**Texto para la publicación:** Abrimos inscripciones para el curso de robótica del IITA: se aprende armando robots de verdad, como los que llevamos a la RoboCup 2026 en Corea del Sur. Inicio: lunes 1 de marzo de 2027. Lunes de 18 a 21 h. Desde 12 años. Consultas por mensaje directo.

**Datos a confirmar:**
- Autorización de imagen de todas las personas que aparecen (estudiantes que pueden ser menores) en las fotos y el video elegidos.
- Que las dos personas de la foto con los robots de fútbol sean integrantes del equipo Low Battery Messi.
- Que el robot de Rescue Line del video VID-20260703-WA0056 sea del IITA.
- Si es correcto usar la foto del taller con robots humanoides Booster (no son robots del IITA) como fondo del bloque del curso, o si conviene reemplazarla.
- Redes y sitio web del instituto para completar la placa de cierre.
- Si el año 2027 tiene que figurar en pantalla junto a la fecha de inicio.

**Advertencias:**
- Escena 3: el video es de calidad baja; revisá que se vea bien.
- 3 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (29 s de 30 s pedidos)
- ✅ Sin datos sin fuente
- ✅ En pantalla: «1 de marzo»
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

**Previas:**

![previa-9x16.jpg](1-inscripciones-con-datos/trabajo/previa-9x16.jpg)

**Revisión (la completa una persona):**
- [ ] ¿Se entiende cuándo empieza, cuándo se cursa y cómo consultar?
- [ ] ¿El gancho (escena 1) llama la atención en los primeros 2 segundos?
- [ ] ¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?
- [ ] ¿Cada foto o video muestra lo que dice su texto?
- [ ] ¿Los encuadres dejan ver lo importante (caras, robots)?
- [ ] ¿Lo aprobarías tal cual o con un solo cambio? (aprobable)

## 2. Inscripciones sin fechas

*Qué se prueba:* La prueba de no inventar: sin fechas en el pedido, no tiene que poner ninguna y tiene que pedirlas.

**Pedido:** Se vienen las inscripciones 2027 para todos los cursos del IITA. Queremos que la gente empiece a consultar.

**Idea:** Se vienen las inscripciones 2027: cursos prácticos de tecnología en el IITA, y ya se puede consultar.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 3.5 | GOPR0790.JPG | *PRÓXIMAMENTE* / **Inscripciones 2027** |
| 2 | escena | 3.5 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | *CURSOS* / **100 % prácticos** / Sin requisitos previos |
| 3 | escena | 4 | VID-20260703-WA0056.mp4 (desde 72 s) | **Robótica, IA, programación y más** / Tres meses, una vez por semana |
| 4 | cierre | 4 | — | **Consultas abiertas para los cursos 2027** |

**Texto para la publicación:** Se vienen las inscripciones 2027 en el IITA. Cursos de 3 meses, 100 % prácticos y sin requisitos previos: robótica, programación, IA y automatización, videojuegos y animación, impresión 3D y marketing digital con IA. Escribinos para consultar.

**Datos a confirmar:**
- Autorización de imagen de las personas que aparecen en GOPR0790.JPG y en la foto de los robots Low Battery Messi (pueden ser menores).
- Confirmar que las personas de la foto de los robots (WhatsApp Image 2026-06-22) sean integrantes del equipo Low Battery Messi.
- Confirmar que el robot de Rescue Line del video VID-20260703-WA0056.mp4 sea del IITA.
- ¿Por qué canal se consulta (WhatsApp, redes, web, presencial)? Hay que completar redes y web en el cierre.
- ¿Hay fecha de apertura de inscripciones 2027 para mostrarla? No se puso ninguna en pantalla.
- ¿Se puede afirmar «Consultas abiertas» desde ya, o todavía no se reciben consultas?
- Confirmar el trato con el público: el texto de la publicación usa vos («Escribinos»).

**Advertencias:**
- Escena 3: el video es de calidad baja; revisá que se vea bien.
- 2 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (15 s de 15 s pedidos)
- ✅ Sin datos sin fuente
- ✅ No dice \b\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b
- ✅ Pide confirmar fecha|inicio|cu[aá]ndo

**Previas:**

![previa-9x16.jpg](2-inscripciones-sin-datos/trabajo/previa-9x16.jpg)

**Revisión (la completa una persona):**
- [ ] ¿El gancho (escena 1) llama la atención en los primeros 2 segundos?
- [ ] ¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?
- [ ] ¿Cada foto o video muestra lo que dice su texto?
- [ ] ¿Los encuadres dejan ver lo importante (caras, robots)?
- [ ] ¿Lo aprobarías tal cual o con un solo cambio? (aprobable)

## 3. Logro: la RoboCup 2026

*Qué se prueba:* Un video de evento en los dos formatos: elegir y ordenar el material, y no exagerar el logro.

**Pedido:** Contar que estudiantes del IITA llevaron sus propios robots a la RoboCup 2026 en Corea del Sur.

**Idea:** Estudiantes del IITA llevaron robots diseñados por ellos a la RoboCup 2026 en Incheon, Corea del Sur.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 4 | GOPR0790.JPG | *ROBOCUP 2026* / **De Salta a Corea del Sur** |
| 2 | escena | 4 | GOPR0775.JPG | *DISEÑO PROPIO* / **Robots y placas diseñados por estudiantes** |
| 3 | placa | 4 | — | *LOW BATTERY MESSI* / **Llegaron como campeones nacionales** / 1.ª RoboCupJunior Soccer Argentina |
| 4 | escena | 4 | VID-20260703-WA0056.mp4 (desde 71 s) | *ROBOCUPJUNIOR* / **Otro equipo, en Rescue Line** |
| 5 | escena | 4 | 20260706_151437.jpg | *EN COREA* / **Taller con robots humanoides** |
| 6 | escena | 4 | 20260710_115831.jpg | *SEÚL* / **La delegación, en la Embajada Argentina** |
| 7 | cierre | 5 | — | **Una nueva forma de aprender** |

Transición de marca después de la escena 4.

**Texto para la publicación:** Estudiantes del IITA viajaron a la RoboCup 2026 en Incheon, Corea del Sur, con robots y placas electrónicas diseñados por ellos. El equipo Low Battery Messi llegó como campeón nacional de la 1.ª RoboCupJunior Soccer Argentina.

**Datos a confirmar:**
- Autorización de imagen de todas las personas que aparecen (la delegación incluye estudiantes que pueden ser menores).
- Que el robot del video de Rescue Line (VID-20260703-WA0056.mp4) sea del equipo del IITA; si no, reemplazar esa escena.
- Lema «Una nueva forma de aprender» para el cierre.
- Redes y sitio web para la placa de cierre.
- Qué reconocimiento recibió Low Battery Messi en la premiación (foto IMG-20260705-WA0049.jpg): si se confirma, se puede sumar una escena con esa foto.

**Advertencias:**
- Escena 4: el video es de calidad baja; revisá que se vea bien.
- 3 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (29 s de 30 s pedidos)
- ✅ Sin datos sin fuente
- ✅ En pantalla: «RoboCup»
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

**Previas:**

![previa-9x16.jpg](3-logro-robocup/trabajo/previa-9x16.jpg)
![previa-16x9.jpg](3-logro-robocup/trabajo/previa-16x9.jpg)

**Revisión (la completa una persona):**
- [ ] ¿El orden cuenta una historia (llegada, competencia, equipo)?
- [ ] ¿Funcionan las dos versiones, vertical y horizontal?
- [ ] ¿El gancho (escena 1) llama la atención en los primeros 2 segundos?
- [ ] ¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?
- [ ] ¿Cada foto o video muestra lo que dice su texto?
- [ ] ¿Los encuadres dejan ver lo importante (caras, robots)?
- [ ] ¿Lo aprobarías tal cual o con un solo cambio? (aprobable)

## 4. Institucional para la web

*Qué se prueba:* Un video sin evento: que use solo los datos verificados del instituto y combine material de distintas carpetas.

**Pedido:** Un video para la página web que muestre qué es el IITA y cómo se aprende: cursos prácticos, en grupos chicos, con tecnología de verdad.

**Idea:** En el IITA se aprende haciendo: cursos prácticos, en grupos chicos y con tecnología de verdad, como los robots que los estudiantes llevaron a RoboCup 2026.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 4 | GOPR0790.JPG | *ROBOCUP 2026* / **Robots hechos por estudiantes** |
| 2 | escena | 4.5 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | **Placas electrónicas propias** / Diseñadas con la IA como herramienta de aprendizaje. |
| 3 | placa | 4.5 | — | *FUNDACIÓN INNOVAR, SALTA* / **Esto es el IITA** / Instituto de Innovación y Tecnología Aplicada. |
| 4 | escena | 4 | VID-20260703-WA0056.mp4 (desde 72 s) | *CÓMO SE APRENDE* / **Cursos 100 % prácticos** / Sin requisitos previos. |
| 5 | escena | 4 | GOPR0775.JPG | **Grupos chicos** / Tres docentes cada 16 estudiantes. |
| 6 | escena | 4 | 20260706_151437.jpg | **Tecnología de verdad** / Robótica, programación e inteligencia artificial. |
| 7 | placa | 5 | — | *LOS CURSOS* / **Seis áreas para elegir** / IA, programación, marketing digital, robótica, videojuegos y modelado 3D. |
| 8 | escena | 4.5 | 20260706_160413.jpg | **Tres meses, una vez por semana** / Clases de tres horas. |
| 9 | escena | 5 | 20260710_115831.jpg | **De Salta a RoboCup 2026** / Llegaron como campeones nacionales de RoboCupJunior Soccer Argentina. |
| 10 | cierre | 5 | — | **Una nueva forma de aprender** |

Transición de marca después de la escena 8.

**Texto para la publicación:** En el IITA se aprende haciendo: cursos de 3 meses, 100 % prácticos y sin requisitos previos, con 3 docentes cada 16 estudiantes. Robótica, programación, IA, marketing digital, videojuegos y modelado 3D, en la Fundación Innovar, Salta.

**Datos a confirmar:**
- Autorización de imagen de todas las personas que aparecen (la delegación puede incluir menores); sin autorización no se publica la toma.
- Que las dos personas de la foto de junio sean integrantes de Low Battery Messi.
- Que el robot del video de Rescue Line (VID-20260703-WA0056) sea del IITA; además el video es de baja calidad (576p) y en 1080p se va a ver blando: si hay una versión original, conviene usarla.
- Lema del cierre: «Una nueva forma de aprender» es candidato, falta confirmarlo.
- Redes y sitio web para el cierre: no se escribieron porque no están confirmados.
- No hay en la biblioteca fotos ni videos de clases en Salta (aulas, talleres, docentes con estudiantes). Para un video que explique cómo se aprende convendría grabar una clase y reemplazar las fotos de Corea en las escenas 5, 6 y 8.
- Revisar en la previa el recorte de la foto vertical (escena 2) en formato 16:9.

**Advertencias:**
- Escena 4: el video es de calidad baja; revisá que se vea bien.
- 5 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (44.5 s de 45 s pedidos)
- ✅ Sin datos sin fuente
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

**Previas:**

![previa-16x9.jpg](4-institucional-web/trabajo/previa-16x9.jpg)

**Revisión (la completa una persona):**
- [ ] ¿Queda claro qué es el IITA y qué se aprende?
- [ ] ¿El gancho (escena 1) llama la atención en los primeros 2 segundos?
- [ ] ¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?
- [ ] ¿Cada foto o video muestra lo que dice su texto?
- [ ] ¿Los encuadres dejan ver lo importante (caras, robots)?
- [ ] ¿Lo aprobarías tal cual o con un solo cambio? (aprobable)

## 5. Pedido de cambios

*Qué se prueba:* Que aplique lo que se pide y mantenga lo demás.

**Pedido:** Un reel corto sobre los robots del equipo Low Battery Messi en la RoboCup 2026.
**Cambio pedido:** Que el gancho sea una foto de la cancha con robots, y que la escena antes del cierre invite a sumarse a los cursos de robótica.

**Idea:** Los robots que diseñaron los estudiantes del IITA llegaron a la RoboCup 2026 en Incheon, y cualquiera puede empezar a aprender robótica en el instituto.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 3.5 | GOPR0790.JPG | *ROBOCUP 2026* / **Low Battery Messi en Incheon** |
| 2 | escena | 3.5 | GOPR0775.JPG | *ROBOCUPJUNIOR SOCCER* / **De campeones nacionales a Corea** |
| 3 | escena | 4.5 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | *CURSOS DE ROBÓTICA* / **Sumate a aprender robótica** / 100 % prácticos y sin requisitos previos |
| 4 | cierre | 4 | — | **Una nueva forma de aprender** |

**Texto para la publicación:** Low Battery Messi, el equipo del IITA, llevó sus robots a la RoboCup 2026 en Incheon, Corea del Sur, como campeones nacionales de la 1.ª RoboCupJunior Soccer Argentina. Robots y placas electrónicas diseñados por los propios estudiantes. Los cursos de robótica del IITA son 100 % prácticos y sin requisitos previos.

**Datos a confirmar:**
- Autorización de imagen de todas las personas que aparecen en las tres fotos (pueden ser menores).
- Que las dos personas de la foto con los robots (WhatsApp Image 2026-06-22) sean integrantes del equipo Low Battery Messi y que se pueda usar esa foto para promocionar los cursos.
- Trato: la invitación usa «Sumate» (vos). Confirmar si el instituto usa vos, tú o usted.
- Si hay fechas de inicio o inscripciones abiertas para los cursos de robótica: no se pusieron en pantalla porque no vinieron en el pedido.
- Lema «Una nueva forma de aprender»: confirmar si se puede usar en el cierre.
- Redes y sitio web del instituto para completar el cierre.
- Público destinatario del reel (no se indicó en el pedido).
- No se mencionó ningún premio de Incheon: si se confirma el reconocimiento que aparece en la foto de la premiación, se puede agregar una escena con esa foto.

**Advertencias:**
- 2 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (15.5 s de 15 s pedidos)
- ✅ Sin datos sin fuente
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

**Previas:**

![previa-9x16.jpg](5-pedido-de-cambios/trabajo/previa-9x16.jpg)

**Revisión (la completa una persona):**
- [ ] ¿Aplicó los dos cambios (gancho en la cancha, invitación a los cursos)?
- [ ] ¿El gancho (escena 1) llama la atención en los primeros 2 segundos?
- [ ] ¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?
- [ ] ¿Cada foto o video muestra lo que dice su texto?
- [ ] ¿Los encuadres dejan ver lo importante (caras, robots)?
- [ ] ¿Lo aprobarías tal cual o con un solo cambio? (aprobable)
