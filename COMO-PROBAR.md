# Cómo probar la app

La idea es probarla como se usaría de verdad, en el celular, y anotar lo que no cierra.

## Abrirla

Lo más fácil es abrir `src/frontend/index.html` con doble clic. Se abre en el navegador y funciona todo menos la lectura del ticket con IA, que necesita el servidor.

Para probar también la IA, hace falta Node.js 22 o más nuevo. En la carpeta del proyecto, copiá `.env.example` como `.env`, pegá la clave de OpenAI y, si querés probar el respaldo, la de NVIDIA, que se saca gratis en build.nvidia.com (las claves no se suben a GitHub), y corré:

```powershell
npm start
```

Con el servidor andando, abrí `src/frontend/index.html` como antes. Si el servidor no está prendido, aparece el botón "Leerlo desde el celular", que lee la foto con PaddleOCR: tarda más y la primera vez baja unos 30 MB.

El `.env` va en la carpeta principal del proyecto, al lado de `package.json`. Si está en otro lado, por ejemplo en `src/backend`, `npm start` no lo lee y el servidor arranca sin claves. Al arrancar avisa qué clave le falta.

## Probarla en el celu antes de publicarla

Mientras el servidor no esté en Render, el celu tiene que hablar con el servidor que corre en la compu. En el celu, "localhost" es el propio celu, así que hay que entrar con la IP de la compu.

1. La compu y el celu tienen que estar conectados al mismo Wi-Fi.
2. En la compu, buscá su IP con `ipconfig` (la que empieza con 192.168, 10. o 172.).
3. Levantá el servidor con `npm start`. La primera vez Windows puede preguntar si Node puede usar la red: aceptá para redes privadas.
4. Serví la página para la red. Con Live Server de VS Code ya sale así; con Python, desde `src/frontend`:

```powershell
python -m http.server 5500 --bind 0.0.0.0
```

5. En el celu, abrí `http://IP-DE-LA-COMPU:5500` (por ejemplo `http://192.168.0.15:5500`).

La app se da cuenta de que la abriste desde una IP de la red y busca el servidor en esa misma IP, en el puerto 3000. Si igual dice "No me pude conectar con el servidor", casi siempre es el firewall de Windows: revisá que Node tenga permiso en redes privadas.

Una vez publicada en GitHub Pages y Render, nada de esto hace falta: el celu se conecta solo.

## Partes iguales

Cargá el total, cuántos son, quién junta y su alias, y tocá Calcular. Probá este caso: $64.000 más 10% de propina entre 4 tiene que dar $17.600 por persona. Probá también poniendo los nombres en vez de la cantidad.

## Cada uno lo suyo

Sacale foto a un ticket real y fijate si los productos y los precios salen bien. Si un producto vino dos veces (dos pintas), tienen que aparecer como dos renglones separados.

Después cargá a las personas y escribí lo que pidió cada una, como se diría en la mesa: "una pinta y las papas compartidas". Tocá "Repartir según lo que dijeron" y revisá que los tildes queden bien. Si algo queda sin dueño, se puede tildar a mano o usar "Lo sin dueño, entre todos".

Al calcular, la suma de lo que paga cada persona tiene que dar el total del ticket, más el servicio si se puso.

## Regalo entre varios

Cargá el nombre del regalo, el monto y los que ponen. Con $100.000 entre 7 tiene que dar $14.300 cada uno y avisar que sobran $100. Probá también con "Cuánto pone cada uno" y con otra persona para comprar el regalo.

## Pagos y WhatsApp

En el resultado, tocá "Falta poner" para marcar que alguien ya pagó: el monto juntado y la barra se tienen que actualizar. Probá adjuntar un comprobante.

Los botones de WhatsApp abren el mensaje armado: el del grupo, el de cada persona y el recordatorio, que va solo a los que faltan. Fijate que el mensaje arranque con el nombre de la cuenta y que tenga el alias.

Si recargás la página, la cuenta tiene que seguir ahí.

## Pruebas automáticas

Abrí `testing/pruebas.html`: tiene que decir "115 de 115 pruebas aprobadas". Las del servidor se corren con `npm test` y son 35.

## Idioma (English)

Tocá **English** arriba a la derecha: tiene que pasar todo a inglés (inicio, los tres modos, el resultado y el botón de error), y el botón pasa a decir **Español**. Recargá la página: tiene que seguir en inglés.

Probá: a mitad de "Cada uno lo suyo" cambiá el idioma (el borrador no se tiene que perder); creá una cuenta en un idioma y cambialo en el resultado (los links de WhatsApp tienen que regenerarse en el nuevo idioma); con un inglés, probá "Repartir según lo que dijeron" escribiendo "two beers and the shared fries". Los montos se siguen viendo en pesos, igual que en español.

## Si algo falla

Anotá qué celular usás, en qué pantalla pasó, qué hiciste y qué esperabas. Si podés, sacá una captura.
