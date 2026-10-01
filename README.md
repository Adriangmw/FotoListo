# FotoListo 1.1

Tus fotos, un solo PDF. Sitio estático en español para convertir hasta 15 JPG o PNG en un PDF A4, íntegramente en el navegador.

Esta carpeta contiene la última versión corregida. `index.html`, `styles.css`, `app.js` y `pdf.js` están juntos en la raíz. No hay compilación, instalación de dependencias, backend, variables de entorno ni base de datos. No se cambiaron las funciones ni el diseño al preparar esta entrega.

## Publicar

Sigue **PUBLICAR.md**. Sube el contenido de esta carpeta a la raíz del repositorio, no el ZIP ni la carpeta contenedora. `vercel.json` configura Vercel como sitio estático: preset Other, raíz `./`, salida `.`, sin instalación ni compilación. La integración GitHub → Vercel publicará los siguientes commits de la rama de producción.

## Probar localmente

Con Python instalado, abre una terminal en esta carpeta:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Visita http://127.0.0.1:8765. Detén el servidor con Ctrl+C. No requiere administrador. Abrir `index.html` directamente puede funcionar, pero las restricciones `file://` de algunos navegadores y vistas incrustadas hacen preferible HTTP local.

## Uso y límites

Elige fotos, ordénalas con las flechas o arrastrando en computadora, gíralas, elimina las que sobren, escribe el nombre y pulsa Crear PDF → Descargar PDF. Se conserva cada imagen completa en una página A4 con orientación automática y margen de 24 puntos.

Hasta 30 MB por archivo, 40 megapíxeles y 16 384 píxeles por lado. Las imágenes se procesan secuencialmente y se convierten a JPEG con calidad 92 %, hasta 3508 píxeles en el lado largo. Los PNG transparentes se colocan sobre blanco. No es conversión sin pérdida. Un cierre del navegador por falta de memoria no siempre se puede interceptar.

El modo inicial es claro; únicamente el icono cambia el tema. Al salir se limpia la sesión, también al volver desde el historial. Después de solicitar la descarga, se limpia al ocultarse la pestaña. El navegador no informa a la página si finalmente guardaste o cancelaste la descarga.

## Privacidad

Fotos, miniaturas, nombres y PDF se procesan solo en memoria del navegador, sin subirse al servidor. No hay localStorage, IndexedDB, analítica ni servicios externos de imágenes/PDF. Las URL temporales se revocan cuando dejan de utilizarse. El archivo descargado se guarda donde indique el navegador. Vercel sirve los archivos del sitio y puede registrar datos técnicos de las visitas; no recibe las fotos mediante esta aplicación.

## Archivos

- Los cuatro archivos de aplicación: HTML, CSS, interfaz JavaScript y generador PDF.
- `vercel.json`: configuración de publicación.
- `.gitignore` y `.vercelignore`: exclusiones locales y de despliegue.
- `PUBLICAR.md`: pasos de GitHub, Vercel y prueba en teléfono con datos móviles.
- `PRUEBAS.md`: comprobaciones realizadas y pendientes.

Estado de esta entrega: preparada localmente; no implica que exista un repositorio remoto o despliegue. Consulta el estado de acceso y las pruebas de publicación en PUBLICAR.md.

