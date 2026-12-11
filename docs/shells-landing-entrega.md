# Landing /soluciones/data-center-shells/: entrega para revisión

Rama `feat/ce-shells-data-center`, sobre `a2b5b77`. Especificación v0.2 (11 de diciembre de 2026). Sin merge, sin publicación.

## Qué incluye
- Ruta nueva `/soluciones/data-center-shells/` en el manifiesto (prerender y sitemap), registro de componentes y entrada «Shells para data center en contenedor» en el menú Soluciones.
- Secciones en el orden de la especificación: hero con dos CTA, formatos con matriz 10/20 ft, tres casos de uso con esquema, homologación y FAT, seis preguntas frecuentes (H3, respuesta siempre en el documento) y formulario de dos pasos.
- SEO: título, descripción, H1, cinco H2 y canonical exactos de la especificación; JSON-LD `WebPage`, `Service`, `FAQPage` y `BreadcrumbList`. Sin `Product`, `Offer`, precios ni reseñas.
- Frontera comercial visible en hero, matriz, preguntas frecuentes y formulario. Los renders con equipos llevan «Render conceptual. Equipos ilustrativos a cargo del cliente».
- Los datos técnicos viven en `src/data/shellsDataCenter.ts`. Cada celda de la matriz muestra «Pendiente de validación de Arquitectura e Ingeniería» hasta que se cargue el valor aprobado; el PDF por formato muestra «Solicitar ficha técnica» hasta que exista una ficha aprobada.
- Lógica del formulario aislada y probada: `src/lib/shellsForm.mjs`.

## Bloqueo: receptor de solicitudes
El receptor existente (`formulario-creativosespacios.php`) envía un correo con `mail()`. No guarda la solicitud, no asigna folio, no enruta y no evita duplicados. La especificación exige que la confirmación dependa del registro persistente.
- Sin un receptor aprobado, el formulario valida y muestra una **vista previa local** (cola propuesta y contenido); no confirma ni inventa un folio.
- El contrato que espera el cliente queda listo: POST JSON a `VITE_SHELLS_ENDPOINT`; `201` o `200` con `{ success, folio }`; `422` con `{ errors }` por campo; `solicitud_id` estable para reintentos.
- Hasta que ese receptor exista, esta página no debe publicarse con el formulario.

## Pruebas ejecutadas
| Prueba | Resultado |
|---|---|
| `npm run check` y `npm run lint` | Sin errores (el punto de partida también estaba limpio) |
| `npm run build` | 70/70 rutas, `verify-dist` sin defectos, ruta y sitemap presentes |
| Pruebas unitarias (`node --test`) | 111/111, 13 nuevas de la lógica del formulario |
| Navegador (42 comprobaciones, Chrome) | Ver abajo |

Comprobaciones en navegador, con un receptor **simulado** y datos ficticios: dos CTA del hero y su precarga editable; recorridos Integrador, Relocalización, Planta activa y Por definir; municipio obligatorio al cotizar; cola propuesta y cola efectiva; usos como etiquetas; respuesta perdida tras guardar y reintento con el mismo folio, sin duplicado; contenido cambiado tras un resultado incierto; 422, 503 y respuesta HTML del hosting; triple clic envía una sola solicitud; teclado (Tab, Enter, Espacio en las preguntas); vista previa local sin folio; etiquetas de todos los controles; objetivos táctiles de 44 px; sin desborde del contenido a 320, 360, 768 y 1440 px; sin errores de consola.

Contraste: todos los pares de color de la página cumplen 4.5:1.

## Pendientes
| Pendiente | Responsable |
|---|---|
| Receptor persistente con folio, enrutamiento y reintentos idempotentes | Raúl y Tecnología |
| Propietario, sustituto y tiempo de primera revisión por cola (hoy todas caen en Preventa central) | Comercial |
| Valores técnicos y fichas PDF aprobados por formato (matriz) | Arquitectura e Ingeniería, Producto |
| Evidencia de plazos antes de cualquier comparación «semanas vs. meses» | Operaciones |
| Aviso de privacidad: confirmar si el control de aceptación es el aprobado (se guarda la versión «última actualización 2026-10-02») | Raúl y Legal |
| Fotos reales de taller, plan FAT y ejemplo de trazabilidad | Calidad |
| Medición: la página escribe eventos en `window.dataLayer` si existe; el sitio no tiene analítica instalada | Marketing |
| Decidir si se integran los renders nuevos (`docs/shells-renders.md`) y si se retira el letrero en inglés | Raúl |
| Corredores: esquema no geográfico; validar la lista | Operaciones y Logística |
| El menú compartido desborda 31 px a 768 px en todo el sitio (ya ocurre en producción) | Tecnología |

## Datos no incluidos a propósito
La especificación pide no afirmar certificaciones, plazos ni valores sin evidencia. Por eso no hay medidas, cargas, aislamiento ni tiempos; ninguna entidad `Product`; ninguna afirmación de certificación TIA, ICREA o Uptime; y el mapa de corredores no representa plantas ni sucursales.

## Cruce con otra página existente
Ya existe `/contenedores-para-data-center-cdmx/` (contenedores para data center, venta). La nueva página se diferencia por «shell fabricado en México, 10 y 20 ft». No se enlazan entre sí; conviene decidir si deben referenciarse para evitar canibalización.
