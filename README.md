# 🐱 Gatitos App

Aplicación web para explorar imágenes de gatos, guardar favoritos y enviar fotografías a The Cat API.

Proyecto de práctica de JavaScript y consumo de APIs, con un servidor Express que gestiona las peticiones autenticadas sin exponer la clave en el código del navegador.

## Funcionalidades

- Consultar imágenes aleatorias de gatos.
- Guardar favoritos y actualizar la lista sin recargar la página.
- Consultar y eliminar favoritos.
- Enviar fotografías y consultar su estado de procesamiento.
- Mostrar mensajes de éxito y error.

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML y CSS | Estructura y estilos de la interfaz |
| JavaScript | Interacción con la página y actualización de contenido |
| Fetch API y async/await | Peticiones asíncronas |
| Node.js y Express | Servidor y rutas de la aplicación |
| The Cat API | Imágenes, favoritos y procesamiento de fotografías |
| Git y GitHub | Control de versiones |

## Cómo funciona

El navegador solicita los datos al servidor Express mediante rutas `/api`.

El servidor consulta The Cat API utilizando una clave almacenada en una variable de entorno y devuelve la respuesta al navegador.

Los archivos públicos se encuentran en `public`. El archivo `.env` permanece fuera de esa carpeta y está excluido de Git.

## Ejecutar localmente

Requisito: Node.js 22.17.0, versión utilizada durante el desarrollo.

1. Clona el repositorio y entra en la carpeta:

   ```bash
   git clone https://github.com/INGEMILY/GatitosAPI.git
   cd GatitosAPI
   ```

2. Instala las dependencias:

   ```bash
   npm ci
   ```

3. Crea un archivo `.env` en la raíz del proyecto con tu propia clave de The Cat API:

   ```env
   CAT_API_KEY=tu_clave_aqui
   ```

   No publiques este archivo ni incluyas la clave en los archivos de `public`.

4. Inicia el servidor:

   ```bash
   node --env-file=.env server.js
   ```

5. Abre en el navegador:

   http://127.0.0.1:3000

Mantén la terminal abierta mientras utilizas la aplicación. Para detener el servidor, presiona Ctrl + C.

## Estructura

```text
public/
  index.html
  main.js
  styles/
  michiMP.jpg
server.js
package.json
package-lock.json
.gitignore
README.md
```

## Comprobaciones realizadas

Verificación manual en el entorno local:

- Consulta de favoritos mediante `/api/favourites`.
- Guardado de un favorito y actualización de la interfaz sin recargar.
- Comprobación de que `.env` está ignorado y no está registrado en Git.

El proyecto todavía no incluye pruebas automatizadas.

## Limitaciones actuales

- Los favoritos pertenecen a la cuenta de The Cat API configurada en el servidor. La aplicación todavía no separa favoritos por usuario.
- La subida de fotografías depende de la cuota y la revisión del proveedor.
- Durante las pruebas se alcanzó la cuota mensual de subidas. La validación completa de ese flujo queda pendiente.
- La publicación de esta versión con Express está pendiente de configurar y verificar.

## Autora

Emily Moreno — [GitHub](https://github.com/INGEMILY)