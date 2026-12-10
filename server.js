const express = require('express');
const path = require('node:path');

const app = express();
const CAT_API_URL = 'https://api.thecatapi.com/v1';

// Permite recibir datos JSON, como el identificador de un gato.
app.use(express.json({ limit: '10kb' }));

// Publica únicamente los archivos de la carpeta public.
app.use(express.static(path.join(__dirname, 'public')));

// Envía peticiones a The Cat API usando la clave del servidor.
async function consultarCatAPI(
  res,
  ruta,
  opciones = {},
  mensajeError = 'No se pudo consultar The Cat API'
) {
  const apiKey = process.env.CAT_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      message: 'Falta configurar CAT_API_KEY'
    });
  }

  try {
    const respuesta = await fetch(`${CAT_API_URL}${ruta}`, {
      ...opciones,
      headers: {
        ...opciones.headers,
        'x-api-key': apiKey
      },
      signal: AbortSignal.timeout(opciones.timeoutMs || 15000)
    });

    // Algunas operaciones responden correctamente sin contenido.
    if (respuesta.status === 204) {
      return res.status(204).end();
    }

    const texto = await respuesta.text();

    res.status(respuesta.status);
    res.set(
      'Content-Type',
      respuesta.headers.get('content-type') || 'text/plain'
    );

    return res.send(texto);
  } catch (error) {
    return res.status(502).json({
      message: mensajeError
    });
  }
}

// Comprueba que nuestro servidor funciona.
app.get('/api/health', (req, res) => {
  res.json({ mensaje: 'El servidor funciona' });
});

// Obtiene imágenes aleatorias.
app.get('/api/cats', (req, res) => {
  return consultarCatAPI(res, '/images/search?limit=3');
});

// Consulta los favoritos de la cuenta.
app.get('/api/favourites', (req, res) => {
  return consultarCatAPI(res, '/favourites');
});

// Guarda un gato en favoritos.
app.post('/api/favourites', (req, res) => {
  const imageId = req.body?.image_id;

  if (typeof imageId !== 'string' || !imageId.trim()) {
    return res.status(400).json({
      message: 'Falta el identificador de la imagen'
    });
  }

  return consultarCatAPI(
    res,
    '/favourites',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_id: imageId.trim()
      })
    },
    'No pudimos confirmar el guardado. Actualiza los favoritos antes de intentarlo otra vez.'
  );
});

// Elimina un favorito usando el identificador del favorito.
app.delete('/api/favourites/:id', (req, res) => {
  const id = encodeURIComponent(req.params.id);

  return consultarCatAPI(
    res,
    `/favourites/${id}`,
    {
      method: 'DELETE'
    },
    'No pudimos confirmar la eliminación. Actualiza los favoritos para comprobarlo.'
  );
});

// Recibe la foto conservando el formato multipart del navegador.
app.post(
  '/api/upload',
  express.raw({
    type: 'multipart/form-data',
    limit: '10mb'
  }),
  (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({
        message: 'No se recibió el archivo correctamente'
      });
    }

    return consultarCatAPI(
      res,
      '/images/upload',
      {
        method: 'POST',
        headers: {
          'Content-Type': req.headers['content-type']
        },
        body: req.body,
        timeoutMs: 60000
      },
      'No pudimos confirmar la subida. No vuelvas a enviarla todavía: podría haberse recibido.'
    );
  }
);

// Consulta si la imagen terminó de procesarse.
app.get('/api/uploads/:id/status', (req, res) => {
  const id = encodeURIComponent(req.params.id);

  return consultarCatAPI(
    res,
    `/images/${id}/status`,
    {},
    'No se pudo consultar el estado de la imagen'
  );
});

// Maneja los errores al recibir datos.
app.use((error, req, res, next) => {
  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      message: 'Los datos enviados superan el tamaño permitido'
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Los datos enviados no tienen un formato JSON válido'
    });
  }

  return res.status(500).json({
    message: 'Ocurrió un error en el servidor'
  });
});

app.listen(3000, '127.0.0.1', () => {
  console.log('Servidor listo en http://127.0.0.1:3000');
});