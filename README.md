# FotoListo 1.4 · De fotos a PDF

[**Abrir FotoListo**](https://foto-listo.vercel.app/) · [Instalación](#ejecución) · [Pruebas](#pruebas-locales)

Selecciona hasta 15 imágenes JPG o PNG, cambia su orden, gira las que lo necesiten y descarga un PDF A4. Para probar la conversión basta con abrir la aplicación en el navegador y usar imágenes de ejemplo.

FotoListo convierte imágenes en un PDF ordenado y permite conservar la estructura de una entrega entre sesiones. Las fotos y el PDF se procesan en el dispositivo. La nube guarda nombres, secciones, orden, rotaciones y anotaciones. Al cambiar de dispositivo hay que asociar las imágenes de nuevo.

## Recorrido visual

[![Demostración animada de la selección, el orden y la conversión a PDF](docs/capturas/recorrido.gif)](docs/capturas/recorrido.gif)

En esta demostración se cargan tres imágenes de prueba, se coloca la portada al principio y se gira la última imagen 90°. El PDF resultante contiene dos páginas A4 horizontales y una vertical.

![PDF de tres páginas listo para descargar](docs/capturas/pdf.png)

| 1. Selección de archivos | 2. Vista previa |
| --- | --- |
| ![Pantalla inicial](docs/capturas/inicio.png) | ![Tres imágenes cargadas](docs/capturas/carga.png) |
| **3. Orden y rotación** | **4. Proyectos y plantillas** |
| ![Portada al inicio y última imagen girada](docs/capturas/orden.png) | ![Opciones de gestión de proyectos](docs/capturas/proyectos.png) |

<details>
<summary>Ver la interfaz en una pantalla de 390 píxeles de ancho</summary>

<img src="docs/capturas/movil.png" alt="Conversión rápida en una vista móvil simulada" width="320">

</details>

## Arquitectura y privacidad

La interfaz llama a POST /api/data en el mismo origen. El servidor valida solicitudes y claves de acceso. Supabase mantiene proyectos y páginas con relaciones y transacciones. Atlas guarda plantillas de secciones variables y anotaciones. Al crear un proyecto desde una plantilla, el servidor lee Atlas y genera las páginas en PostgreSQL. Cada nota referencia el proyecto y la página por UUID.

Las conexiones usan TLS con verificación de certificados. Conserva el enlace de edición como una contraseña. Quien lo tenga puede modificar el proyecto. No incluyas enlaces privados en evidencias. Usa roles limitados a la aplicación y restringe las IP de Atlas cuando la infraestructura lo permita.

## Ejecución

1. Instala Node 22 o posterior, pnpm y Edge para las pruebas. Ejecuta pnpm install --frozen-lockfile.
2. Para una instalación nueva, aplica supabase/001_proyectos_paginas.sql una vez y configura el acceso del servidor. Copia .env.example a .env y completa las variables solo en el servidor. Para desarrollo usa APP_ORIGIN=http://127.0.0.1:8774.
3. Inicializa una base vacía con pnpm setup:atlas usando permisos de configuración. Para la operación normal utiliza un usuario de aplicación. No repitas la inicialización en producción.
4. Inicia con pnpm dev. Ejecuta pnpm test con motores locales y pnpm build para generar dist. La primera prueba puede descargar el motor local de MongoDB.
5. En Vercel configura las mismas variables por entorno y el origen HTTPS exacto sin diagonal final. Despliega el repositorio completo con la función api/data.js. La carpeta dist sola permite únicamente la conversión local.

## Demostración

Crea una plantilla de dos secciones, genera un proyecto y añade una nota a una página. Cambia el nombre, gira la página y edita la nota. Recarga y verifica la persistencia. Asocia fotos, genera el PDF y revisa el orden. Elimina únicamente los datos de la demostración y verifica su ausencia en ambas bases.


## Mapa del código

| Capa | Archivos | Función |
| --- | --- | --- |
| Navegador | `index.html`, `app.js`, `pdf.js`, `projects.js` | Selección, preparación del PDF y gestión de proyectos |
| API en Node.js | `api/data.js`, `server/validation.mjs` | Método POST, origen autorizado, JSON y límite de 64 KiB |
| Persistencia | `server/service.mjs`, `server/db.mjs` | Operaciones con PostgreSQL y MongoDB mediante TLS |
| Empaquetado | `scripts/build.mjs`, `vercel.json` | Selección explícita de recursos públicos y configuración de despliegue |

## Pruebas locales

- `pnpm test` incluye pruebas de navegador y de servicio. La suite usa PGlite y MongoMemoryServer para aislar los datos de prueba.
- `tests/service.test.mjs` cubre permisos de edición, conflictos, reintentos y errores HTTP. `tests/browser.test.mjs` comprueba la interacción desde el navegador.
- Tras `pnpm build`, revisa que los ocho archivos de `dist/` correspondan a la lista de `scripts/build.mjs`. Mantén las variables de conexión y los certificados fuera de esa carpeta.

Para compartir una demostración, usa la URL principal. Evita mostrar enlaces de edición o nombres de archivo personales en capturas.
