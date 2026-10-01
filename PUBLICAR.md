# Publicar FotoListo 1.0 desde GitHub a Vercel

## Estado al preparar esta entrega

GitHub identifica la cuenta conectada como `Thekrikoso23`, pero no devolvió repositorios accesibles. Esto no demuestra que la cuenta no tenga repositorios; puede faltar permiso para verlos. Vercel mostró su pantalla de inicio de sesión. No se creó ni modificó un repositorio remoto, no se realizó un despliegue y todavía no existe una URL pública verificada para esta entrega.

Los cuatro archivos de la aplicación están en la raíz y conservan exactamente el contenido de la última versión corregida. No subas la carpeta `work`, PDFs ni fotos de prueba.

## 1. Guardar el proyecto en GitHub

1. Descomprime `FotoListo-1.0-GitHub-Vercel.zip` en una carpeta nueva. Dentro deben aparecer directamente `index.html`, `styles.css`, `app.js`, `pdf.js`, `vercel.json` y la documentación.
2. Abre https://github.com/login e inicia sesión personalmente. Si esa es tu cuenta elegida, comprueba que el usuario sea `Thekrikoso23`. Si usas otra, elige esa cuenta; no compartas contraseñas ni códigos en el chat.
3. Si ya tienes un repositorio dedicado a FotoListo, ábrelo. Si contiene otros proyectos, no los sobrescribas: crea uno separado para esta entrega.
4. Para crear uno, visita https://github.com/new. En **Owner**, elige tu cuenta u organización; nombre sugerido: `fotolisto`. La visibilidad puede ser **Private**: el sitio en Vercel puede ser público aunque el código sea privado. Elige Public solo si quieres que también sea público el código. Crea el repositorio vacío, sin generar README, licencia o .gitignore adicionales.
5. En un repositorio vacío, pulsa **uploading an existing file**. En uno existente: **Add file → Upload files**.
6. Arrastra los archivos descomprimidos, NO el ZIP ni la carpeta que los contiene. Incluye los archivos con punto inicial `.gitignore` y `.vercelignore` (activa mostrar archivos ocultos si no aparecen).
7. Escribe un mensaje como `Preparar FotoListo 1.0 para Vercel` y confirma **Commit changes** en `main`. Si el repositorio tiene reglas de revisión, usa una rama y combina el cambio mediante pull request.
8. Revisa el listado: `index.html` debe aparecer directamente en la raíz, junto a `styles.css`, `app.js`, `pdf.js` y `vercel.json`, no dentro de `outputs/` ni `fotolisto/`.

## 2. Conectar Vercel

1. Abre https://vercel.com/login e inicia sesión en TU cuenta. Puedes elegir **Continue with GitHub**. Si todavía no tienes cuenta de Vercel, crea una y revisa personalmente el plan y sus condiciones; no hace falta añadir funciones ni comprar un dominio para este sitio.
2. En https://vercel.com/new selecciona la cuenta o equipo de Vercel que será propietario del proyecto.
3. En **Import Git Repository**, conecta GitHub si se solicita. GitHub puede pedir elegir tu cuenta u organización e instalar/autorizar la aplicación de Vercel. Selecciona **Only select repositories** y autoriza el repositorio `fotolisto`. Si pertenece a una organización, puede requerir aprobación de su administrador.
4. Regresa a Vercel y pulsa **Import** junto al repositorio correcto.
5. Nombre sugerido del proyecto: `fotolisto`. Si no está disponible, usa otro nombre; no se ha reservado ningún dominio.
6. Comprueba estos valores:

| Ajuste | Valor |
|---|---|
| Framework Preset | Other |
| Root Directory | `./` (raíz del repositorio) |
| Build Command | Vacío, sin compilación |
| Install Command | Vacío, sin dependencias |
| Output Directory | `.` |
| Environment Variables | Ninguna |

`vercel.json` ya define framework, instalación, compilación y salida. No añadas `npm run build`, PHP ni un servidor Node al despliegue. No hay que subir los iniciadores de Windows.

7. Pulsa **Deploy** y espera a **Ready**. Abre **Visit** y copia el dominio de producción asignado, que termina en `.vercel.app`. Su nombre exacto depende de tu cuenta y de la disponibilidad.
8. En **Settings → Git**, verifica que el repositorio esté conectado y que la rama de producción sea `main` (o la rama predeterminada real que hayas utilizado).
9. Prueba el dominio de producción en una ventana privada sin sesión de Vercel. Debe abrir FotoListo sin pedir acceso. Si muestra una pantalla de autenticación, revisa **Settings → Deployment Protection** y configura el alcance para que el dominio de producción sea público; no compartas un enlace protegido de preview como si fuera el público.

## 3. Actualizaciones futuras

Modifica los archivos en GitHub o desde tu copia del repositorio y guarda un commit en la rama de producción. Vercel creará un nuevo despliegue automáticamente. Espera a Ready y vuelve a probar el mismo dominio de producción. Los cambios en otras ramas pueden crear previews; no sustituyen necesariamente el sitio de producción.

## 4. Prueba real en tu teléfono fuera del Wi-Fi

Esta comprobación requiere tu teléfono. Una ventana de escritorio estrecha no la sustituye.

1. Desactiva el Wi-Fi en Ajustes, activa datos móviles y comprueba que aparezca 4G/5G/LTE. Si usas VPN, desactívala temporalmente para una prueba directa.
2. Abre Safari en iPhone o Chrome en Android y pega el dominio de PRODUCCIÓN con HTTPS. No uses `localhost`, `127.0.0.1` ni la dirección privada del equipo.
3. Confirma que la página abre sin iniciar sesión en Vercel. Pulsa el nombre FotoListo y comprueba que no cambia el tema; alterna claro/oscuro usando el icono.
4. Selecciona tres fotos pequeñas de prueba JPG/PNG, una horizontal y dos verticales. Si tu iPhone usa HEIC, usa una captura PNG o una copia JPG; HEIC no es un formato admitido.
5. Sube y baja una foto, gira otra y elimina una. Añade una de nuevo para obtener tres páginas.
6. Escribe `Prueba celular`, pulsa Crear PDF y espera a que termine. Pulsa Descargar PDF. En iPhone, si abre una vista previa, usa Compartir → Guardar en Archivos; en Android, revisa la carpeta Descargas.
7. Abre el archivo guardado: debe llamarse `Prueba celular.pdf`, tener tres páginas, conservar el orden y giro elegidos, y mostrar las fotos completas, sin recortes.
8. Sal de la página tras la descarga y vuelve: la selección debe quedar vacía. Comprueba que el PDF guardado sigue disponible en Archivos/Descargas.
9. Repite en el otro sistema si tienes acceso a un Android y a un iPhone. Indica el modelo, navegador y cualquier error observado.

Para cerrar la verificación, comparte la URL pública y confirma: «Lo abrí con Wi-Fi apagado, creé y guardé el PDF, y el orden/giro son correctos». Con la URL se podrá comprobar además el sitio publicado desde otro navegador. Hasta completar estos pasos, acceso por red móvil, Safari/iOS y descarga en teléfonos físicos permanecen pendientes.

## Referencias oficiales

- Crear un repositorio: https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository
- Subir archivos: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- Configuración estática: https://vercel.com/docs/builds/configure-a-build
- vercel.json: https://vercel.com/docs/project-configuration/vercel-json
- Integración Git: https://vercel.com/docs/git
