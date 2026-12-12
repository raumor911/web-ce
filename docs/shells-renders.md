# Renders de shells de 10 y 20 ft: nombres, metadatos y optimización

Fuente: imágenes entregadas el 11 de diciembre de 2026 (carpeta Descargas). Los originales no se modificaron.

## Nombres
Patrón `shell-data-center-<formato>-pies-<vista>.webp`, en minúsculas, sin acentos ni espacios, con las palabras clave del producto. La versión de 800 px lleva el sufijo `-800`. Úsense juntas en `srcset`.

| Original | Archivo nuevo (1600 px) y versión de 800 px | Tamaño | Texto alternativo propuesto |
|---|---|---|---|
| `03_37_25` (1860×846, 1.8 MB) | `shell-data-center-10-pies-exterior.webp` (1600×728, 39 KB) y `shell-data-center-10-pies-exterior-800.webp` (17 KB) | 97.8% menos | Render conceptual del exterior de un shell metálico de 10 pies sobre base contenedor, con puertas de doble hoja y puerta de acceso lateral. |
| `03_37_32` (1860×846, 1.9 MB) | `shell-data-center-10-pies-interior-climatizacion.webp` (1600×728, 49 KB) y `shell-data-center-10-pies-interior-climatizacion-800.webp` (19 KB) | 97.5% menos | Render conceptual del interior de un shell de 10 pies: unidad de climatización de pared, gabinetes ilustrativos, luminaria y puerta con barra antipánico. |
| `03_37_45` (1860×846, 1.7 MB) | `shell-data-center-10-pies-vista-aerea-interior.webp` (1600×728, 34 KB) y `shell-data-center-10-pies-vista-aerea-interior-800.webp` (14 KB) | 98.0% menos | Render conceptual en vista cenital, con la cubierta retirada, de un shell de 10 pies: gabinetes ilustrativos, luminarias, extintor y puerta de salida. |
| `10ft data center.png` (1536×1024, 2.0 MB) | `shell-data-center-10-pies-perspectiva-corte.webp` (1536×1024, 80 KB) y `shell-data-center-10-pies-perspectiva-corte-800.webp` (29 KB) | 95.9% menos | Render conceptual en perspectiva aérea con la cubierta retirada de un shell de 10 pies: climatización en muros, gabinetes ilustrativos, extintor y puerta con barra antipánico. |
| `03_47_34` (1860×846, 1.8 MB) | `shell-data-center-20-pies-isometrico-corte.webp` (1600×728, 37 KB) y `shell-data-center-20-pies-isometrico-corte-800.webp` (15 KB) | 97.9% menos | Render conceptual isométrico con corte de un shell de 20 pies: dos filas de gabinetes ilustrativos, unidades de climatización, luminarias y extintor. |
| `03_47_18` (1860×846, 1.8 MB) | `shell-data-center-20-pies-interior-gabinetes.webp` (1600×728, 40 KB) y `shell-data-center-20-pies-interior-gabinetes-800.webp` (16 KB) | 97.8% menos | Render conceptual del interior de un shell de 20 pies: unidad de climatización de pared, hilera de gabinetes ilustrativos y luminaria lineal. |
| `03_47_24` (1860×846, 1.8 MB) | `shell-data-center-20-pies-vista-aerea-interior.webp` (1600×728, 41 KB) y `shell-data-center-20-pies-vista-aerea-interior-800.webp` (15 KB) | 97.8% menos | Render conceptual en vista aérea de un shell de 20 pies con la cubierta retirada: dos filas de gabinetes ilustrativos, pasillo central y luminarias. |
| `03_47_29` (1860×846, 2.0 MB) | `shell-data-center-20-pies-pasillo-gabinetes.webp` (1600×728, 32 KB) y `shell-data-center-20-pies-pasillo-gabinetes-800.webp` (13 KB) | 98.4% menos | Render conceptual del pasillo central de un shell de 20 pies, con gabinetes ilustrativos a ambos lados, luminaria y unidades de climatización. |

El archivo `contenedor-20-pies-corte-isometrico.jpg` es la misma imagen que `03_47_34` y se omitió. Falta un render exterior del shell de 20 ft: se conserva el de la primera entrega (`20ft-exterior-*.webp`).

## Edición
En `shell-data-center-10-pies-exterior` se reemplazó el cielo azul por un fondo gris continuo con el piso, para igualarlo al resto de los renders. El contenedor no se modificó.

## Metadatos incrustados en cada WebP
- **XMP**: título, descripción, autoría (Creativos Espacios), derechos, palabras clave, idioma `es-MX`, condiciones de uso («Render conceptual. Equipos ilustrativos.») y fecha de creación.
- **EXIF**: descripción, autor y derechos, en ASCII por compatibilidad.
- **Origen del contenido (IPTC `DigitalSourceType`)**: `trainedAlgorithmicMedia`, porque los archivos de origen son imágenes generadas con IA. Si prefieres no declararlo, se retira del paso de metadatos y se regeneran los archivos.

## Optimización
WebP con pérdida (calidad 86), perfil de color conservado. Las ocho imágenes principales pasan de 14.7 MB a 351 KB.

## Texto en las imágenes
Los renders de 10 ft muestran un letrero en inglés («FIRE EXIT / PUSH BAR TO OPEN») y los de 20 ft, fragmentos del mismo. Confirmar si se publican así.
