
const API_URL_RANDOM = 'https://api.thecatapi.com/v1/images/search?limit=2';
const API_URL_FAVORITES = 'https://api.thecatapi.com/v1/favourites';
const API_URL_DELETE = (id) => `https://api.thecatapi.com/v1/favourites/${id}`;
const API_URL_UPLOAD = 'https://api.thecatapi.com/v1/images/upload';

const spanError = document.getElementById('error')

async function loadRandomGatitos() {

  const res = await fetch(API_URL_RANDOM);
  const data = await res.json();
  console.log('Random');
  console.log(data);


  if (res.status !==200){
    spanError.innerHTML = "hubo un error" +res.status + data.message;
  }else{

   const img1 = document.getElementById('img1');
   const btn1 = document.getElementById('btn1');
   const img2 = document.getElementById('img2');
   const btn2 = document.getElementById('btn2');
 

  img1.src = data[0].url;
  img2.src = data[1].url;

  /*los botones de cada una de las imagenes aleatorias llamen
  a la funcion de guardar michi en favoritos con el id de la foto
   que queramos guardar*/

    btn1.onclick = () => savefavoritemichi(data[0].id);
    btn2.onclick = () => savefavoritemichi(data[1].id);

  }

}

async function loadfavoriteGatitos() {
  const res = await fetch(API_URL_FAVORITES,{
    method: 'GET',
    headers: {
      'X-API-KEY': 'live_sEVhtMmbqAvek7yYVtoTBKVuEroZYjVvcwiu0fbomv9uK4yaAGKaugeiGqRfp4d0'
    }
  });
  const data = await res.json();
  console.log('Favoritos')
  console.log(data)

  if (res.status !== 200) {
    spanError.innerHTML = "hubo un error" + res.status + data.message;

  }else{
    const section = document.getElementById('gatitos-favoritos')
    section.innerHTML = "";

    const h2 = document.createElement('h2');
    const h2Text = document.createTextNode('Gatitos favoritos');
    h2.appendChild(h2Text);
    section.appendChild(h2);

    data.forEach(michi => {
      const article = document.createElement('article');
      const img = document.createElement('img');
      const btn = document.createElement('button');
      const btnText = document.createTextNode('sacar gato de favoritos');
     
      img.src = michi.image.url;
     // img.width = 150;
      btn.appendChild(btnText);
      btn.onclick = () => deleteFavoriteMichi(michi.id);
     
    article.appendChild(img);
    article.appendChild(btn);
    section.appendChild(article);

    })
  }
   /*console.log(await res.text()); // mostramos el texto de error del servidor
    return; // detenemos aquí para no intentar hacer .json(*/

  console.log('favoritos')
  console.log(data)

}

async function savefavoritemichi(id) {
  const res = await fetch(API_URL_FAVORITES,{
    method:'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': 'live_sEVhtMmbqAvek7yYVtoTBKVuEroZYjVvcwiu0fbomv9uK4yaAGKaugeiGqRfp4d0'
    },

    body: JSON.stringify({
      image_id: id
    }),
  });
  const data = await res.json();

  console.log(res)

    if (res.status !== 200){
    spanError.innerHTML = "hubo un error" + res.status + data.message;
  }else{
    console.log('Michi guardado en favoritos')
    loadfavoriteGatitos();
  }
}

async function deleteFavoriteMichi(id) {
  const res = await fetch(API_URL_DELETE(id),{
    method:'DELETE', 
    headers: {
      'X-API-KEY': 'live_sEVhtMmbqAvek7yYVtoTBKVuEroZYjVvcwiu0fbomv9uK4yaAGKaugeiGqRfp4d0'
    }
  });
  const data = await res.json();


  if (res.status !== 200){
    spanError.innerHTML = "hubo un error" + res.status + data.message;
  }else{
    console.log('Michi eliminado de favoritos')
    loadfavoriteGatitos();
  }
}

async function uploadCatPhoto() {
  const form = document.getElementById('uploadingForm');
  const formData = new FormData(form);
  console.log(formData.get('file'));

  const res = await fetch(API_URL_UPLOAD, {
    method: 'POST',
    headers: {
      //'Content-Type': 'multipart/form-data',
      'X-API-KEY': 'live_sEVhtMmbqAvek7yYVtoTBKVuEroZYjVvcwiu0fbomv9uK4yaAGKaugeiGqRfp4d0',
    },
    body: formData,
  });
  const data = await res.json();

  if (res.status !== 201) {
        spanError.innerHTML = `Hubo un error al subir michi: ${res.status} ${data.message}`
    }
    else {
        console.log("Foto de michi cargada :)");
        console.log({ data });
        console.log(data.url);
        savefavoritemichi(data.id) //para agregar el michi cargado a favoritos.
    }
}

loadRandomGatitos();
loadfavoriteGatitos();

