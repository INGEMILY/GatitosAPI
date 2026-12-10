const spanError = document.getElementById('error');
const guardadosEnProceso = new Set();

// Lee respuestas JSON, texto o respuestas sin contenido.
async function consultarServidor(ruta, opciones = {}) {
  const respuesta = await fetch(ruta, opciones);
  const texto = await respuesta.text();

  let datos = null;

  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = { message: texto };
    }
  }

  if (!respuesta.ok) {
    const mensaje =
      datos?.message ||
      datos?.mensaje ||
      `Error ${respuesta.status}`;

    if (mensaje.includes('DUPLICATE_FAVOURITE')) {
      throw new Error('Este gato ya está en favoritos.');
    }

    throw new Error(mensaje);
  }

  return datos;
}

// Muestra dos gatos aleatorios.
async function loadRandomGatitos() {
  try {
    const gatos = await consultarServidor('/api/cats');

    if (!Array.isArray(gatos) || gatos.length < 2) {
      throw new Error('No se recibieron suficientes imágenes.');
    }

    gatos.slice(0, 2).forEach((gato, indice) => {
      const img = document.getElementById(`img${indice + 1}`);
      const btn = document.getElementById(`btn${indice + 1}`);

      img.src = gato.url;
      img.alt = 'Gato aleatorio';

      btn.type = 'button';
      btn.onclick = () => savefavoritemichi(gato.id);
    });
  } catch (error) {
    spanError.textContent =
      `No se pudieron cargar los gatos: ${error.message}`;
  }
}

// Consulta y dibuja los favoritos.
async function loadfavoriteGatitos() {
  try {
    const favoritos = await consultarServidor('/api/favourites');

    if (!Array.isArray(favoritos)) {
      throw new Error('La respuesta de favoritos no es válida.');
    }

    const section = document.getElementById('gatitos-favoritos');
    section.replaceChildren();

    const titulo = document.createElement('h2');
    titulo.textContent = 'Gatitos favoritos';
    section.appendChild(titulo);

    if (favoritos.length === 0) {
      const mensaje = document.createElement('p');
      mensaje.textContent = 'Todavía no tienes gatos favoritos.';
      section.appendChild(mensaje);
    }

    favoritos.forEach(favorito => {
      const article = document.createElement('article');
      const img = document.createElement('img');
      const btn = document.createElement('button');

      if (favorito.image?.url) {
        img.src = favorito.image.url;
      }

      img.alt = 'Gato guardado en favoritos';

      btn.type = 'button';
      btn.textContent = 'Sacar gato de favoritos';
      btn.onclick = async () => {
        btn.disabled = true;

        try {
          await deleteFavoriteMichi(favorito.id);
        } finally {
          btn.disabled = false;
        }
      };

      article.append(img, btn);
      section.appendChild(article);
    });

    return true;
  } catch (error) {
    spanError.textContent =
      `No se pudieron actualizar los favoritos: ${error.message}`;

    return false;
  }
}

// Guarda un gato y actualiza la lista sin recargar la página.
async function savefavoritemichi(id) {
  if (guardadosEnProceso.has(id)) return false;

  guardadosEnProceso.add(id);
  spanError.textContent = '';

  try {
    await consultarServidor('/api/favourites', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_id: id
      })
    });

    const actualizado = await loadfavoriteGatitos();

    spanError.textContent = actualizado
      ? 'Gato guardado en favoritos.'
      : 'El gato se guardó, pero no pudimos actualizar la lista. Recarga la página.';

    return true;
  } catch (error) {
    spanError.textContent =
      `No se pudo guardar: ${error.message}`;

    return false;
  } finally {
    guardadosEnProceso.delete(id);
  }
}

// Elimina un favorito y actualiza la lista.
async function deleteFavoriteMichi(id) {
  spanError.textContent = '';

  try {
    await consultarServidor(
      `/api/favourites/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );

    const actualizado = await loadfavoriteGatitos();

    spanError.textContent = actualizado
      ? 'Gato eliminado de favoritos.'
      : 'El gato se eliminó, pero no pudimos actualizar la lista. Recarga la página.';
  } catch (error) {
    spanError.textContent =
      `No se pudo eliminar: ${error.message}`;
  }
}

// Envía la foto al servidor y consulta su procesamiento.
async function uploadCatPhoto() {
  if (uploadCatPhoto.enProceso) return;

  const form = document.getElementById('uploadingForm');
  const formData = new FormData(form);
  const archivo = formData.get('file');

  if (!(archivo instanceof File) || archivo.size === 0) {
    spanError.textContent = 'Primero selecciona una foto.';
    return;
  }

  uploadCatPhoto.enProceso = true;
  let imagenRecibida = false;

  try {
    spanError.textContent = 'Subiendo foto…';

    const datos = await consultarServidor('/api/upload', {
      method: 'POST',
      body: formData
    });

    imagenRecibida = true;

    if (!datos?.id) {
      spanError.textContent =
        'La API aceptó la foto, pero no devolvió su identificador. ' +
        'No vuelvas a subirla todavía.';
      return;
    }

    // Evita reenviar por accidente el mismo archivo ya recibido.
    form.reset();

    spanError.textContent =
      'Foto recibida. Esperando a que termine de procesarse…';

    for (let intento = 0; intento < 30; intento++) {
      await new Promise(resolve => setTimeout(resolve, 2000));

      const datosEstado = await consultarServidor(
        `/api/uploads/${encodeURIComponent(datos.id)}/status`
      );

      const estado = datosEstado?.status;

      if (estado === 'clean' || estado === 'labelled') {
        const guardado = await savefavoritemichi(datos.id);

        if (!guardado) {
          spanError.textContent =
            'La foto se procesó, pero no se añadió a favoritos. ' +
            spanError.textContent;
        }

        return;
      }

      if (estado === 'unsafe') {
        spanError.textContent =
          'La API rechazó la imagen durante su revisión.';
        return;
      }

      if (estado === 'flagged') {
        spanError.textContent =
          'La foto requiere revisión manual de The Cat API. ' +
          'No hace falta volver a subirla.';
        return;
      }

      if (estado !== 'to_be_reviewed') {
        spanError.textContent =
          `La foto fue recibida con un estado inesperado: ${estado || 'sin estado'}. ` +
          'No vuelvas a subirla todavía.';
        return;
      }
    }

    spanError.textContent =
      'La foto sigue procesándose. No vuelvas a subirla todavía.';
  } catch (error) {
    spanError.textContent = imagenRecibida
      ? `La foto fue recibida, pero no pudimos comprobar su procesamiento: ${error.message}`
      : `No se pudo completar la subida: ${error.message}`;
  } finally {
    uploadCatPhoto.enProceso = false;
  }
}

// Evita que el formulario recargue la página al enviarse.
const formulario = document.getElementById('uploadingForm');

if (formulario) {
  formulario.addEventListener('submit', event => {
    event.preventDefault();
    uploadCatPhoto();
  });
}

loadRandomGatitos();
loadfavoriteGatitos();