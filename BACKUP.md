# Puntos de restauración · lummacreative.com

Registro de versiones estables del sitio, para poder volver atrás si hace falta.

> **Punto de restauración antes de la auditoría: `fd4b032`.** Es el estado
> anterior a los ajustes de arquitectura de marca y de promesas. Para volver:
> `git reset --hard fd4b032 && git push --force-with-lease`.

> **Estado actual: v10.** El sitio parte de v2 (`e973288`, restaurado el 23 de
> agosto) y sobre esa base se aplicaron las Fases 0 y 1 del documento de copy
> aprobado por Sonia. Todo el trabajo intermedio (v3, v4 y v5) sigue recuperable
> por hash; no se borró nada del historial. Para volver a la versión híbrida:
> `git read-tree --reset -u eb0d28c && git commit`.

## ⚠ Medición · qué hay puesto y qué no debe duplicarse

En las cinco páginas conviven tres cosas, y conviene no confundirlas:

| Qué | Identificador | Cómo está puesto |
|---|---|---|
| Google Tag Manager | `GTM-K3XW6G57` | Contenedor en el `<head>` y `<noscript>` tras `<body>` |
| GA4 | `G-NF9MCX9QXM` | `gtag.js` **a mano**, no desde el contenedor |
| Meta Pixel | `1023247670057801` | `fbq` **a mano**, no desde el contenedor |

**GA4 y el píxel NO deben volver a configurarse dentro del contenedor.** Ya
están cargados directamente en el código. Si se añaden también como etiquetas
en Tag Manager, cada visita se contaría dos veces en GA4 y cada `Lead` de
`/oferta` dos veces en Meta. Lo segundo es lo grave: inflaría las
conversiones y el algoritmo de la campaña optimizaría sobre datos falsos.

El contenedor se instaló para poder añadir etiquetas **nuevas** sin tocar el
código. Si algún día se quiere gobernar GA4 o el píxel desde él, hay que
quitarlos antes del `<head>` de las cinco páginas, en el mismo despliegue.

Los eventos propios (`cta_click`, `form_start`, `form_submit`,
`booking_click`) los emite `assets/analytics.js` con `gtag` directo, así que
tampoco dependen del contenedor.

## v10 · `/oferta` · landing de campaña, tres nuevos clientes en Miami

- **Commits:** de `d660268` a `2c03c7f`
- **Fecha:** 21–24 de octubre de 2026
- **Ruta:** `/oferta`, en `noindex` y sin un solo enlace desde el resto del
  sitio. Existe sólo para quien reciba la URL desde un anuncio.
- **La oferta:** USD 300 de descuento sobre el primer pago, para quien
  contrate a Lumma por primera vez. Salió a USD 500 y Sonia la bajó a 300
  el 2 de noviembre, antes de empezar a anunciar.

### ⚠ Cuándo se retira

**La oferta termina cuando se llenen los tres lugares de nuevos clientes.**

El día que se cierre el tercero, en el mismo día:

1. **Parar la pauta.** Es lo primero: mientras haya anuncios corriendo se
   sigue pagando por tráfico hacia una oferta que ya no existe.
2. **Retirar `/oferta`.** O se borra la página, o se redirige a
   `/conversacion` desde `vercel.json`. Lo segundo es mejor si hay enlaces
   repartidos por ahí.
3. **Revisar que no quede rastro del descuento** en ninguna otra página.
   Hoy no lo hay —el descuento vive sólo en `/oferta`—, pero conviene
   comprobarlo antes de dar por cerrado.

Lo que **no** hace falta tocar: la hoja de Drive y su Apps Script pueden
quedarse. No estorban y guardan el registro de la campaña.

### Decisiones que quedaron fijadas

- **El corte de presupuesto se queda como está en el formulario.** Los rangos
  arrancan en «menos de $1.500 al mes», por debajo del suelo de USD 2.500 que
  declara el resto del sitio. Es deliberado: esta landing vende creación de
  contenido, no el catálogo completo. Todo lead de `/oferta` va a respuesta
  por escrito y ninguno llega directo a la agenda, así que el filtro lo hace
  una persona y no el formulario.
- **Los datos del caso de Milos Pro** se publican con su autorización, igual
  que en el home. El testimonio en vídeo de Osmel también.
- **El vídeo carga tras una fachada:** hasta que no se pulsa no se pide nada
  a YouTube. La página se abre desde un anuncio y ese megabyte se paga en
  abandonos.

## Anexo · `/investigacion` · retirada, sustituida por Google Forms

- **Estado: retirada** el 9 de septiembre de 2026. `investigacion.html` ya no
  está en el sitio y `/investigacion` vuelve a devolver 404, a propósito.
- **Por qué:** la investigación pasó a un formulario de Google Forms. Las
  respuestas caen solas en una hoja de cálculo, sin depender de configurar un
  destino externo ni del navegador de cada persona, y el micrófono del teclado
  cubre el dictado en el móvil. Mantener dos formularios recogiendo respuestas
  en paralelo habría fragmentado la investigación.
- **Cómo era:** página independiente con `noindex`, fuera del sitemap y sin
  medición. Introducción, información general, validación de perfil, las siete
  preguntas abiertas, la profundización condicional tras la pregunta 4 y el
  cierre con consentimiento. Un paso por pantalla, borrador en el navegador,
  exportación a Word (paquete OOXML armado a mano, sin librerías), CSV y JSON,
  y dictado por voz con el reconocimiento del propio navegador.
- **Cómo recuperarla,** si alguna vez hace falta:

      git show bee2d8c9:investigacion.html > investigacion.html

  Nada de esto se borró del historial: los commits siguen siendo puntos de
  restauración permanentes.

## v9 · El recorrido comercial: fuera el diagnóstico gratuito

- **Commits:** `8adc051` (medición), `a1b8855` (ruta), `a05c9e5`
  (`/conversacion`), `7d66809` (`/gracias`), `de8785b` (home, films, llms.txt)
- **Fecha:** 1 de septiembre de 2026
- **Qué cambia:** la entrada dejaba de cualificar. Una hora sin costo, abierta a
  cualquiera, gastaba el tiempo de Sonia antes de saber si había proyecto. El
  recorrido nuevo es: formulario breve → conversación de cuarenta minutos →
  prioridad → propuesta → acuerdo → diagnóstico completo *dentro* del proyecto,
  como primera fase y con acceso a los datos del cliente.
- **Formulario:** siete campos, uno de ellos el rango de inversión declarado.
  Los campos siguen concatenándose en `message`, así que HubSpot no necesita
  configuración nueva.
- **El suelo de USD 2.500 aparece en un solo sitio:** la nota bajo el rango de
  inversión, donde lo lee quien ya decidió escribir. No hay menú de precios.
- **`/gracias` bifurca:** el rango viaja en `sessionStorage` (no en la URL: un
  enlace compartido no debe llevarlo, ni uno editado abrir el calendario). A
  partir de 2.500 —o sin definir— se ofrece la agenda de Google Calendar como
  paso principal. Por debajo, respuesta por escrito en 24 horas, siempre, con
  recomendación incluida. Sin dato se ofrece la agenda.
- **Ruta:** `/analisis` → `/conversacion`, con redirección permanente en
  `vercel.json` para las dos formas antiguas.
- **Fuera Founding Partner,** de la página, del CSS, del diccionario inglés y de
  `llms.txt`. Deja de estar condicionado a que se llenen los tres lugares.
- **Medición:** `assets/analytics.js` se publicó *antes* del cambio para tener
  línea base de `cta_click`, `form_start`, `form_submit` y `booking_click`.

## v8 · Fase 3 · servicios, Content Day, Founding Partner y fotografía propia

- **Commit:** `dcd4b59` — "Rehacer el caso Milos Pro con la fotografía nueva"
- **Fecha:** 28 de agosto de 2026
- **Origen:** documento `LUMMA · Copy nuevo, Fase 3` en Drive, con las tres
  decisiones de Sonia: Founding Partner va en `/analisis` y no en el home,
  longitud opción B (entran las dos secciones y «el equilibrio» se funde en
  Halo), y la reducción se enuncia como porcentaje.
- **Contenido nuevo en el home:** sección de servicios sobre fondo crema, Content
  Day con la escalera de cinco niveles de exposición y una banda de cuatro
  fotos, y el caso de Milos Pro con cifras de antes y después. FAQ recortada de
  diecisiete preguntas a siete, en la página y en el JSON-LD a la vez.
- **Ritmo visual:** la monotonía de bandas oscuras seguidas se rompe pasando
  servicios a crema; se añadieron `--pink-ink` y `--lime-ink` porque el verde y
  el rosa de marca no alcanzan 4.5:1 sobre fondo claro.
- **Fotografía:** entra fotografía propia y de cliente, sin stock. Estudio y
  Content Day en `assets/images/estudio/`; obra de Milos Pro en
  `assets/images/milos/` (taller, portón automático, detalle ornamental,
  instalación y la casa al anochecer).
- **Sin stock, también en `/films`.** «Así se trabaja» ilustraba los sets de
  Lumma con rodajes ajenos; entran tres fotos reales. El hero era un `<video>`
  apuntando a un mp4 que nunca se subió —404 en cada carga— y pasa a imagen. El
  teaser igual: vuelve a ser vídeo cuando exista el reel. La banda del teaser
  pasa a cálido para partir los 2.760px de negro plano del tramo final.
- **Sin stock.** No queda ninguna imagen comprada ni ajena en el sitio. El hero
  pasa a ser la sesión de ciclorama; la foto del equipo en «nosotros» se retira
  sin sustituto porque eran personas de stock presentadas como el equipo, y no
  hay una propia que ocupe ese hueco sin repetir otra de la página. La tarjeta
  para compartir (`og-lumma.jpg`, 1200×630) sale del mismo encuadre y la usan el
  home y `/analisis`.
- **Caso de Milos Pro:** autorizado y revisado por el cliente. Si alguna vez
  revocan, se retira dentro de quince días hábiles.
- **Condicionado:** la banda de Founding Partner en `/analisis` se retira, junto
  con su entrada en `llms.txt`, el día que se llenen los tres lugares.

## v7 · Fase 2 · la página de diagnóstico

- **Fecha:** 27 de agosto de 2026
- **Origen:** documento `LUMMA · Copy nuevo, Fase 2` en Drive, aprobado por Sonia
  en sus tres decisiones: se publica «Para quién no es», las configuraciones se
  nombran por forma y no con Focus/Growth/Ecosystem, y el hero queda aprobado.
- **Contenido:** `/analisis` deja de ser un análisis gratis y pasa a ser el Fit &
  Scope Diagnostic. Nueve secciones: hero nuevo, qué es esta conversación, las
  seis áreas del diagnóstico publicadas por adelantado, las cinco salidas
  posibles —incluida «este no es el momento»—, las tres configuraciones de Halo
  sin publicar cifras, la banda oscura de «para quién no es», Sobre Lumma, ocho
  preguntas de FAQ y el cierre. Marquee y datos estructurados alineados.
- **Fuente:** `02 · LUMMA Fit & Scope Diagnostic v1.0` y
  `09 · HALO Scope & Pricing Architecture v1.0`, ambos en Drive.

## v6 · Fases 0 y 1 del copy nuevo · sobre la base de v2

- **Fecha:** 27 de agosto de 2026
- **Origen:** documento `LUMMA · Copy nuevo, Fases 0 y 1` en Drive, editado y
  aprobado por Sonia (tramo de USD 8,000 se queda; hero aprobado; redacción de
  «Sobre Lumma» reescrita por ella).
- **Fase 0 — correcciones factuales:** marquee con Brand System · Halo Content ·
  Films · Miami, FL · *Light your brand*. Formulario de `/analisis` con el ICP
  real y el filtro de inversión por proyecto de 90 días, más dos preguntas de
  capacidad. Rol de Sonia como Founder & Business Lead. Fuera los tres reels de
  Instagram y la barra de estadísticas. JSON-LD con los tres servicios reales y
  `llms.txt` reescrito.
- **Fase 1 — marco narrativo:** hero nuevo, las tres fases de Halo con las
  definiciones del playbook, «Encendido» pasa a llamarse Halo y se presenta como
  proyecto cerrado de 90 días, la sección del equilibrio invierte su argumento,
  cuatro respuestas de FAQ reescritas y el cierre pasa a «La luz ya está en tu
  marca» con el botón «Solicitar diagnóstico». «Empieza gratis» sale del sitio.
- **Pendiente:** Fase 2 (la página `/analisis` completa como Fit & Scope
  Diagnostic), Fase 3 (Brand System, Content Day, Founding Partner) y Fase 4
  (Milos Pro como caso real, bloqueado por el acceso a los archivos).

> **Nota sobre tags y ramas de respaldo.** La credencial de las sesiones de
> Claude Code sólo puede escribir en la rama designada, así que no es posible
> publicar ramas ni tags de respaldo. No hace falta: cada commit publicado en
> `origin/claude/lumma-website-redesign-qe2hzt` es un punto de restauración
> permanente y recuperable. Los hashes de abajo son ese respaldo.

## v5 · Intervención híbrida · APROBADA

- **Commit:** `eb0d28c` — "Complete the home and correct Signal Scan, the founder role and the hero"
- **Fecha:** agosto 2026
- **Contenido:** el sistema oscuro de v4 más superficies de hueso (#F8F7F2) en
  capacidades, punto de vista, estudio, ideas y FAQ. Hero con la lógica del
  header de Films y fondo Dual Light. Caso Milos Pro como recorrido de cuatro
  pasos, sin placeholder. Signal Scan sobre hueso con panel de lectura en tinta
  y el verde reducido a señal. Halo con riel de continuidad y una sola
  numeración. **Rol de Sonia corregido a Founder** en ES y EN. Altura de
  desktop 9.927 px.
- **Copia descargable:** `lumma-respaldo-v5-hibrida.zip` (58 archivos),
  entregada por chat el 23 de agosto de 2026.

## v4 · Sistema visual anterior con la estructura nueva

- **Commit:** `6f5b3eb` — "Move the placeholder pages onto the approved visual system"
- **Fecha:** agosto 2026
- **Contenido:** home de trece secciones con el sistema visual del sitio anterior
  (fondo tinta, grano, blobs, sello giratorio, banda verde, tarjetas Halo con
  numerales fantasma) y los copies y la arquitectura de la versión nueva.
  Las cinco páginas marcador, `/films` y `/analisis` comparten el mismo sistema.

## v3 · Home Luminous Matter 2.0 · descartada

- **Commit:** `d386f7e` — "Rebuild the home as Luminous Matter 2.0"
- **Fecha:** agosto 2026
- **Contenido:** home de trece secciones con el sistema Luminous Matter,
  marcadores de ruta en `/work`, `/work/milos-pro`, `/capabilities`,
  `/studio` e `/insights`, y `/films`, `/analisis` y `/gracias` sin cambios
  de diseño.

## v2 · Marco Halo, antes del rediseño Luminous Matter 2.0

- **Commit:** `e973288` — "Set the Sobre Lumma image on /analisis and fix the circular crop"
- **Fecha:** agosto 2026
- **Contenido:** home con marco Halo (situación, método, Encendido, equilibrio,
  trabajo, nosotros, análisis, FAQ de 17 preguntas), `/analisis`, `/films`,
  `/gracias`. Bilingüe ES/EN, Meta Pixel + GA4 + HubSpot, robots.txt,
  sitemap.xml, llms.txt, JSON-LD y menú móvil.

## v1 · Oferta de 4 servicios

- **Commit:** `5fbe378` — "Scope the reduced-motion rule to looping animations only"
- **Contenido:** home con 4 servicios, testimonios y proceso de 4 pasos.

## Cómo volver a cualquiera de estos puntos

Opción A — revertir el repositorio:

    git checkout claude/lumma-website-redesign-qe2hzt
    git revert --no-commit <hash>..HEAD && git commit -m "Restore <hash>"
    # o de forma directa:
    git reset --hard <hash> && git push --force-with-lease

Opción B — rollback instantáneo en Vercel, sin tocar git:
Dashboard → Deployments → elegir el deployment anterior → "Instant Rollback".
Vercel conserva todos los deployments previos.

## Recuperar un archivo suelto

    git show <hash>:index.html > index.html
