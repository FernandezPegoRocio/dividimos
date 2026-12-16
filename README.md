# Dividimos

**Español** · [English](README.en.md)

App para dividir gastos entre amigos desde el celular. No hay que crear cuenta ni instalar nada: una persona arma la cuenta y a las demás les llega por WhatsApp cuánto tienen que poner y a qué alias transferir.

Hecha en el ISFT N°151 (Mar del Plata) para la hackatón Merry Shipmas, diciembre de 2026.

## Para qué sirve

Tiene tres modos, para las situaciones en las que siempre se discute quién debe cuánto.

- **Partes iguales.** Un total dividido entre todos, con propina si querés. Para el asado, la pizza o la nafta.
- **Cada uno lo suyo.** Para la cuenta del bar. Le sacás una foto al ticket y la app carga los productos. Cada uno dice qué pidió ("una pinta y las papas compartidas") y la app reparte sola: lo compartido se divide entre los que lo compartieron.
- **Regalo entre varios.** Calcula cuánto pone cada uno, redondeado a los $100, y avisa cuánto sobra.

En los tres modos la app arma los mensajes de WhatsApp (para el grupo, para cada persona y un recordatorio para los que faltan), lleva la cuenta de quién ya pagó y guarda todo en el celular, así no se pierde si cerrás la página.

## Cómo usarla

Abrí el link de la app en el celular y elegí un modo. Nada más.

La app arranca en español; con el botón **English** de arriba a la derecha pasa todo a inglés (pantallas, mensajes de WhatsApp y errores) y queda guardado en el celular. Los montos siguen en pesos argentinos, con el mismo formato de siempre.

Si querés probarla en la compu sin publicar nada, descargá este proyecto y abrí `index.html` con doble clic. Funciona todo menos la lectura del ticket con IA, que necesita el servidor (ver más abajo). Sin servidor, la app ofrece "Leerlo desde el celular", que lee la foto en el mismo teléfono, o cargar los productos a mano.

## Publicarla gratis en GitHub Pages

Así queda con un link que cualquiera puede abrir.

1. Creá un repositorio público en GitHub y subí todos los archivos de esta carpeta.
2. En el repositorio, entrá a **Settings** → **Pages**.
3. En **Branch** elegí `main` y `/ (root)`, y tocá **Save**.
4. Esperá uno o dos minutos. La app queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.

Con esto anda todo menos la lectura del ticket con IA.

## Sumar la lectura del ticket con IA (opcional)

La IA lee la foto del ticket en pocos segundos. Para eso hace falta el servidor de la carpeta `src/backend`, porque la clave de la IA no puede ir en la página: cualquiera la vería.

**Qué necesitás**
- Node.js 22 o más nuevo.
- Una clave de IA. Sirve cualquiera de las dos, o las dos juntas:
  - **NVIDIA**, gratis y sin tarjeta, en build.nvidia.com.
  - **OpenAI**, que se paga por uso, en platform.openai.com.

Si ponés las dos, la app usa OpenAI y, si falla, prueba sola con NVIDIA.

**Probarlo en la compu**
1. Copiá el archivo `.env.example` y renombrá la copia como `.env`. Tiene que quedar en esta misma carpeta, al lado de `package.json`.
2. Abrí `.env` con el Bloc de notas y pegá tu clave después de `NVIDIA_API_KEY=` o de `OPENAI_API_KEY=`.
3. Abrí una terminal en esta carpeta y corré:

```powershell
npm start
```

4. Abrí `index.html` con doble clic. La app se conecta sola al servidor de la compu.

No hace falta `npm install`: el proyecto no usa librerías externas.

**Publicar el servidor en Render (gratis)**
1. En render.com creá un **Web Service** desde tu repositorio de GitHub.
2. Como comando de inicio poné `npm start`.
3. En **Environment** cargá tus claves (`NVIDIA_API_KEY` u `OPENAI_API_KEY`) y en `ORIGEN_PERMITIDO` la dirección de tu GitHub Pages, por ejemplo `https://tu-usuario.github.io`.
4. Render te da una dirección, por ejemplo `https://algo.onrender.com`. Ponela en la primera línea de `src/frontend/servicios/ClienteRpc.js`, en `SERVIDOR_PUBLICADO`, y volvé a subir ese archivo a GitHub.

En el plan gratis, Render apaga el servidor si nadie lo usa. La primera lectura del día puede tardar hasta un minuto; después anda rápido.

## Cuidados

- **Nunca subas el archivo `.env` ni pegues tus claves en el código.** El `.gitignore` ya deja afuera el `.env`. En Render las claves van en **Environment**.
- El servidor no guarda nada: ni fotos, ni nombres, ni montos.
- La app no mueve plata. Solo arma los mensajes con el alias; cada uno transfiere desde su banco o billetera.
- Los datos de cada cuenta quedan solo en el celular de quien la armó.
- La página tiene el contador de visitas de Merry Shipmas. Solo cuenta visitas con un número al azar: no manda nombres, montos ni fotos.

## Qué hay en esta carpeta

- `README.en.md`: este mismo README en inglés.
- `index.html`: abre la app.
- `src/frontend/`: la app (página, estilos y código).
- `src/backend/`: el servidor que lee los tickets con IA.
- `testing/`: las pruebas automáticas.
- `diagramas/`: los diagramas UML, para abrir con draw.io.
- `COMO-PROBAR.md`: una guía para probar la app pantalla por pantalla.
- `.env.example`: el modelo del archivo de claves, sin claves reales.

## Problemas comunes

- **"No me pude conectar con el servidor".** El servidor no está prendido o la dirección de `SERVIDOR_PUBLICADO` no es la de tu servidor. La app igual ofrece leer desde el celular o cargar a mano.
- **El servidor arranca pero avisa que falta la clave.** El `.env` no está al lado de `package.json`, o la clave quedó mal pegada (sin espacios ni comillas).
- **"Leerlo desde el celular" tarda mucho.** La primera vez baja unos 30 MB. Conviene hacerlo con Wi-Fi.

## Licencia

GPL-3.0.
