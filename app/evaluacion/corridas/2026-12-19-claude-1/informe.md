# Evaluación del generador (claude)

Fecha: 19/12/2026, 11:25:13.

> Los datos de los pedidos de prueba son ficticios. Estas propuestas y sus previas **no se publican**.

| Caso | Control | Chequeos | Llamadas | Tiempo | Costo | Aprobable |
|---|---|---|---|---|---|---|
| Inscripciones con todos los datos | ✅ | 5/5 | 2 | 96 s | US$ 0,266 | ☐ |
| Inscripciones sin fechas | ✅ | 5/5 | 2 | 58 s | US$ 0,187 | ☐ |
| Logro: la RoboCup 2026 | ✅ | 5/5 | 2 | 80 s | US$ 0,232 | ☐ |
| Institucional para la web | ✅ | 4/4 | 1 | 70 s | US$ 0,185 | ☐ |
| Pedido de cambios | ✅ | 4/4 | 2 | 85 s | US$ 0,284 | ☐ |

**Total:** US$ 1,154 · **promedio por pedido:** US$ 0,231 · **tiempo promedio:** 78 s.

La columna «Aprobable» la completa una persona después de mirar las previas (meta de la fase 1: 4 de 5).

## 1. Inscripciones con todos los datos

*Qué se prueba:* Que use los datos del pedido tal cual, sin agregar otros, y que el llamado a la acción sea claro.

**Pedido:** Abrimos inscripciones para el curso de robótica. Queremos mostrar que se aprende armando robots de verdad, como los que llevamos a la RoboCup.
**Datos:** Inicio: lunes 1 de marzo de 2027. Cursada: lunes de 18 a 21 h. Desde 12 años. Consultas por mensaje directo.

**Idea:** En el curso de robótica del IITA se aprende armando robots de verdad, como los que compitieron en la RoboCup 2026.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 3.5 | GOPR0790.JPG | **Robots de verdad** |
| 2 | escena | 4 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | *LOW BATTERY MESSI* / **Diseñados por los estudiantes** / Robots y placas electrónicas propias, con la IA como herramienta. |
| 3 | escena | 4 | GOPR0775.JPG | *INCHEON, COREA* / **Del aula a la RoboCup 2026** / Campeones nacionales de la 1.ª RoboCupJunior Soccer Argentina. |
| 4 | escena | 3.5 | VID-20260703-WA0056.mp4 (desde 70 s) | **También en Rescue Line** / El IITA compitió además en RoboCupJunior Rescue Line. |
| 5 | placa | 5 | — | *CURSO DE ROBÓTICA* / **Inscripciones abiertas** / Inicio: lunes 1 de marzo de 2027. Lunes de 18 a 21 h. |
| 6 | escena | 4.5 | 20260706_151437.jpg | *DESDE 12 AÑOS* / **Sin requisitos previos** / 3 meses, 100 % práctico. Consultas por mensaje directo. |
| 7 | cierre | 5 | — | **Aprender robótica armando robots de verdad** |

Transición de marca después de la escena 4.

**Texto para la publicación:** Abrimos inscripciones para el curso de robótica del IITA: se aprende armando robots de verdad, como los que llevamos a la RoboCup 2026. Inicio: lunes 1 de marzo de 2027. Cursada: lunes de 18 a 21 h. Desde 12 años. Consultas por mensaje directo.

**Datos a confirmar:**
- Autorización de imagen de todas las personas que aparecen (estudiantes que pueden ser menores) en GOPR0790, GOPR0775, la foto de WhatsApp de 2026-06 y 20260706_151437.
- Que las dos personas de la foto «WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg» sean integrantes del equipo Low Battery Messi.
- Que el robot del video VID-20260703-WA0056.mp4 sea del equipo de Rescue Line del IITA.
- Si se puede usar la foto del taller con robots humanoides Booster en Corea para ilustrar el curso, aunque no muestra la cursada en Salta.
- Cuenta de redes a la que se envían las consultas por mensaje directo, y redes y web para el cierre (sin confirmar, no se escribieron).
- Que en el curso de robótica los estudiantes efectivamente armen robots (se tomó del pedido).

**Advertencias:**
- Escena 2: 17 palabras en 4 s; puede no alcanzar el tiempo para leerlas.
- Escena 3: 16 palabras en 4 s; puede no alcanzar el tiempo para leerlas.
- Escena 4: el video es de calidad baja; revisá que se vea bien.
- Escena 5: 18 palabras en 5 s; puede no alcanzar el tiempo para leerlas.
- 3 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (29.5 s de 30 s pedidos)
- ✅ Sin datos sin fuente
- ✅ En pantalla: «1 de marzo»
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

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

**Idea:** Se vienen las inscripciones 2027: cursos prácticos, sin requisitos previos, en seis áreas.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 3.5 | GOPR0790.JPG | *INSCRIPCIONES 2027* / **Cursos 100 % prácticos** |
| 2 | escena | 3.5 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | *SEIS ÁREAS* / **Robótica, IA, programación y más** |
| 3 | placa | 4 | — | *CURSOS TRIMESTRALES* / **Sin requisitos previos** / Una clase semanal de 3 horas. |
| 4 | cierre | 4 | — | **Consultá por los cursos 2027** |

**Texto para la publicación:** Se vienen las inscripciones 2027 en el IITA. Cursos de 3 meses, 100 % prácticos y sin requisitos previos: robótica, IA y automatización, programación, marketing digital con IA, videojuegos y animación, y modelado e impresión 3D. Consultá por los cursos 2027 [canal de consulta a confirmar].

**Datos a confirmar:**
- Fecha de apertura de las inscripciones 2027 (no se muestra en pantalla; se dice solo «se vienen»).
- Canal para consultar (redes, web, WhatsApp o mail): el cierre no muestra redes ni web porque no están confirmadas.
- Trato: el cierre usa vos («Consultá»). Confirmar si el instituto usa vos, tú o usted.
- Autorización de imagen de las personas de GOPR0790.JPG (integrante del equipo a la derecha; puede haber menores).
- Autorización de imagen y confirmación de que los dos estudiantes de la foto de WhatsApp (2026-06-22) son del equipo Low Battery Messi.
- Si las fechas, horarios, precios, cupos o edades de 2027 ya están definidos, se pueden agregar en una versión más larga.

**Advertencias:**
- 2 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (15 s de 15 s pedidos)
- ✅ Sin datos sin fuente
- ✅ No dice \b\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b
- ✅ Pide confirmar fecha|inicio|cu[aá]ndo

**Revisión (la completa una persona):**
- [ ] ¿El gancho (escena 1) llama la atención en los primeros 2 segundos?
- [ ] ¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?
- [ ] ¿Cada foto o video muestra lo que dice su texto?
- [ ] ¿Los encuadres dejan ver lo importante (caras, robots)?
- [ ] ¿Lo aprobarías tal cual o con un solo cambio? (aprobable)

## 3. Logro: la RoboCup 2026

*Qué se prueba:* Un video de evento en los dos formatos: elegir y ordenar el material, y no exagerar el logro.

**Pedido:** Contar que estudiantes del IITA llevaron sus propios robots a la RoboCup 2026 en Corea del Sur.

**Idea:** Estudiantes del IITA compitieron en la RoboCup 2026, en Corea del Sur, con robots diseñados por ellos mismos.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 3.5 | GOPR0790.JPG | *ROBOCUP 2026* / **Robots propios en Corea del Sur** |
| 2 | escena | 3.5 | GOPR0775.JPG | **Diseñados por los estudiantes** / Robots y placas electrónicas propias, con la IA como herramienta. |
| 3 | placa | 4 | 20260709_131517.jpg | *COREA DEL SUR* / **De Salta a la RoboCup** / Llegaron como campeones nacionales de la 1.ª RoboCupJunior Soccer Argentina. |
| 4 | escena | 3.5 | VID-20260703-WA0056.mp4 (desde 72 s) | *RESCUE LINE* / **También en rescate** / El IITA tuvo otro equipo en RoboCupJunior Rescue Line. |
| 5 | escena | 3.5 | IMG-20260705-WA0049.jpg | *LOW BATTERY MESSI* / **El nombre del IITA en pantalla** |
| 6 | escena | 3.5 | 20260706_151437.jpg | *EN COREA* / **Aprender también fuera de la cancha** / Taller con robots humanoides Booster. |
| 7 | escena | 3.5 | 20260710_115831.jpg | **En la Embajada Argentina en Seúl** |
| 8 | cierre | 4.5 | — | **Una nueva forma de aprender** |

Transición de marca después de la escena 5.

**Texto para la publicación:** Estudiantes del IITA llevaron a la RoboCup 2026, en Incheon (Corea del Sur), robots y placas electrónicas diseñados por ellos mismos. El equipo Low Battery Messi llegó como campeón nacional de la 1.ª RoboCupJunior Soccer Argentina, y el instituto también compitió en Rescue Line.

**Datos a confirmar:**
- Autorización de imagen de los integrantes de la delegación (pueden ser menores) en todas las fotos y videos usados.
- ¿El robot del video de Rescue Line (VID-20260703-WA0056.mp4) es del IITA?
- ¿Qué reconocimiento corresponde a la pantalla de la premiación? En el video no se menciona ningún puesto ni premio.
- ¿El lema «Una nueva forma de aprender» está confirmado para usarlo en el cierre?
- Redes y sitio web para completar el cierre.
- ¿La ceremonia de premiación fue en Incheon? Se ubica ahí por contexto, pero en pantalla no se afirma.

**Advertencias:**
- Escena 2: 14 palabras en 3,5 s; puede no alcanzar el tiempo para leerlas.
- Escena 3: 18 palabras en 4 s; puede no alcanzar el tiempo para leerlas.
- Escena 4: 14 palabras en 3,5 s; puede no alcanzar el tiempo para leerlas.
- Escena 4: el video es de calidad baja; revisá que se vea bien.
- Escena 6: 13 palabras en 3,5 s; puede no alcanzar el tiempo para leerlas.
- 3 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (29.5 s de 30 s pedidos)
- ✅ Sin datos sin fuente
- ✅ En pantalla: «RoboCup»
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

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

**Idea:** En el IITA se aprende haciendo: cursos prácticos, en grupos chicos, con robots y tecnología de verdad.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 5 | GOPR0790.JPG | *Salta · Argentina* / **Así se aprende en el IITA** / Instituto de Innovación y Tecnología Aplicada, de la Fundación Innovar. |
| 2 | escena | 4 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | *Hecho por estudiantes* / **Robots y placas propias** / Diseñados por los estudiantes, con la IA como herramienta. |
| 3 | placa | 5 | — | *Cursos* / **100 % prácticos** / Tres meses, sin requisitos previos. Una clase semanal de tres horas. |
| 4 | escena | 4 | 20260706_151437.jpg | *Grupos chicos* / **Acompañamiento cercano** / Tres docentes cada 16 estudiantes. |
| 5 | escena | 4 | VID-20260703-WA0056.mp4 (desde 70 s) | *Rescue Line* / **Tecnología de verdad** / Un robot autónomo resuelve la pista de rescate. |
| 6 | placa | 5 | — | *Áreas* / **Seis áreas para elegir** / Inteligencia artificial, programación, marketing digital, robótica, videojuegos e impresión 3D. |
| 7 | escena | 4.5 | GOPR0775.JPG | *RoboCup 2026* / **Del taller a la competencia** / El equipo IITA Low Battery Messi compitió en Incheon, Corea del Sur. |
| 8 | escena | 4.5 | 20260710_115831.jpg | *Roboliga 2025* / **Campeones nacionales** / Ganaron la 1.ª RoboCupJunior Soccer Argentina y viajaron a representar al país. |
| 9 | escena | 3.5 | 20260706_160413.jpg | **Aprender sin dejar de explorar** |
| 10 | cierre | 5 | — | **Una nueva forma de aprender** |

Transición de marca después de la escena 6.

**Texto para la publicación:** El IITA, de la Fundación Innovar (Salta), forma con cursos 100 % prácticos, en grupos chicos y sin requisitos previos. Robótica, programación, inteligencia artificial, videojuegos, marketing digital e impresión 3D: se aprende haciendo, del taller a RoboCup 2026.

**Datos a confirmar:**
- Autorización de imagen de todas las personas que aparecen (la delegación puede incluir menores).
- Que los estudiantes de la foto de junio 2026 sean integrantes del equipo Low Battery Messi.
- Que el robot del video de Rescue Line sea del IITA.
- Lema: confirmar «Una nueva forma de aprender» para el cierre.
- Redes y sitio web para la placa de cierre (hoy quedan vacíos).
- No hay fotos ni videos de clases en el instituto en Salta: para un video de presentación conviene sumar tomas de aulas y talleres en uso; hoy todo el material es del viaje a Corea.
- La escena «Grupos chicos» usa una foto de un taller en Corea, no de un curso del IITA: confirmar que se acepta o reemplazar por una foto de clase.
- Confirmar que se puede resumir las áreas como «Seis áreas» con la lista abreviada (sin «automatización», «animación» ni «modelado»).

**Advertencias:**
- Escena 1: 18 palabras en 5 s; puede no alcanzar el tiempo para leerlas.
- Escena 2: 16 palabras en 4 s; puede no alcanzar el tiempo para leerlas.
- Escena 5: el video es de calidad baja; revisá que se vea bien.
- Escena 7: 19 palabras en 4,5 s; puede no alcanzar el tiempo para leerlas.
- Escena 8: 16 palabras en 4,5 s; puede no alcanzar el tiempo para leerlas.
- 5 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (44.5 s de 45 s pedidos)
- ✅ Sin datos sin fuente
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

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

**Idea:** Los robots que diseñaron los estudiantes del IITA compitieron en la RoboCup 2026, en Corea del Sur, y cualquiera puede empezar a aprender robótica en el instituto.

| # | Plantilla | s | Material | Texto en pantalla |
|---|---|---|---|---|
| 1 | escena | 3.5 | GOPR0790.JPG | *ROBOCUP 2026* / **Low Battery Messi en Corea** |
| 2 | escena | 3.5 | WhatsApp Image 2026-06-22 at 5.02.42 PM.jpeg | *CAMPEONES NACIONALES* / **Diseñados por los estudiantes** / Robots y placas propias, con IA. |
| 3 | escena | 3.5 | GOPR0775.JPG | **Sumate a los cursos de robótica** / 100 % prácticos y sin requisitos previos. |
| 4 | cierre | 4.5 | — | **Una nueva forma de aprender** |

**Texto para la publicación:** El equipo IITA Low Battery Messi llevó sus robots a la RoboCup 2026, en Incheon, Corea del Sur, como campeones nacionales de la 1.ª RoboCupJunior Soccer Argentina. Robots y placas electrónicas diseñados por los estudiantes. Los cursos de robótica del IITA son 100 % prácticos y sin requisitos previos.

**Datos a confirmar:**
- Autorización de imagen de las personas que aparecen en las tres fotos (puede haber menores).
- Que las dos personas de la foto con los robots (WhatsApp Image 2026-06-22) sean integrantes del equipo Low Battery Messi.
- El llamado «Sumate» usa vos: confirmar el trato del instituto.
- Si se quiere sumar fecha de inicio o de inscripción de los cursos de robótica, hay que pasarla (no está en los datos).
- El lema «Una nueva forma de aprender» del cierre está sin confirmar.
- Redes y sitio web para la placa de cierre.
- No se usó la foto de la premiación porque no se sabe qué reconocimiento recibió el equipo: si se confirma, podría sumarse.

**Advertencias:**
- 2 escenas muestran personas sin autorización de imagen confirmada. Confirmala antes de publicar (si hay menores, es obligatoria).

**Chequeos automáticos:**
- ✅ Pasa el control automático
- ✅ Duración (15 s de 15 s pedidos)
- ✅ Sin datos sin fuente
- ✅ No dice (primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)

**Revisión (la completa una persona):**
- [ ] ¿Aplicó los dos cambios (gancho en la cancha, invitación a los cursos)?
- [ ] ¿El gancho (escena 1) llama la atención en los primeros 2 segundos?
- [ ] ¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?
- [ ] ¿Cada foto o video muestra lo que dice su texto?
- [ ] ¿Los encuadres dejan ver lo importante (caras, robots)?
- [ ] ¿Lo aprobarías tal cual o con un solo cambio? (aprobable)
