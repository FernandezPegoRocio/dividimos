const DIRECCIONES_EN_INTERNET = {
    onnx: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/',
    paddle: 'https://cdn.jsdelivr.net/npm/esearch-ocr@8.5.2/+esm',
    modelos: 'https://cdn.jsdelivr.net/npm/@gutenye/ocr-models@1.4.2/assets/'
};
const CARPETA_PROPIA_DEL_LECTOR = 'lector/';
const MODELO_DE_DETECCION = 'ch_PP-OCRv4_det_infer.onnx';
const MODELO_DE_RECONOCIMIENTO = 'ch_PP-OCRv4_rec_infer.onnx';
const ESPERA_MAXIMA_DE_LECTURA_MS = 150000;
const BYTES_POR_MB = 1024 * 1024;

let promesaDelLector = null;

function noAvisar()
{
}

function elegirDireccionesDelLector()
{
    let carpeta = new URL(CARPETA_PROPIA_DEL_LECTOR, window.location.href).href;
    return fetch(carpeta + 'ppocr_keys_v1.txt', { method: 'HEAD' })
        .then(function (respuesta)
        {
            if (!respuesta.ok)
            {
                return DIRECCIONES_EN_INTERNET;
            }
            return { onnx: carpeta, paddle: carpeta + 'esearch-ocr.js', modelos: carpeta, modelosEnTexto: true };
        })
        .catch(function ()
        {
            return DIRECCIONES_EN_INTERNET;
        });
}

function errorDeDescarga()
{
    return new Error('No se pudo bajar el lector del celular. Revisá la conexión.');
}

function juntarPedazos(pedazos, total)
{
    let bytes = new Uint8Array(total);
    let posicion = 0;
    for (let i = 0; i < pedazos.length; i++)
    {
        bytes.set(pedazos[i], posicion);
        posicion += pedazos[i].length;
    }
    return bytes;
}

function bajarConAvance(direccion, alAvanzar)
{
    return fetch(direccion)
        .then(function (respuesta)
        {
            if (!respuesta.ok)
            {
                throw errorDeDescarga();
            }
            if (!respuesta.body)
            {
                return respuesta.arrayBuffer().then(function (contenido)
                {
                    return new Uint8Array(contenido);
                });
            }
            let lector = respuesta.body.getReader();
            let pedazos = [];
            let recibidos = 0;
            let ultimoAviso = 0;
            function leerPedazo()
            {
                return lector.read().then(function (parte)
                {
                    if (parte.done)
                    {
                        return juntarPedazos(pedazos, recibidos);
                    }
                    pedazos.push(parte.value);
                    recibidos += parte.value.length;
                    if (recibidos - ultimoAviso >= BYTES_POR_MB / 2)
                    {
                        ultimoAviso = recibidos;
                        alAvanzar(recibidos);
                    }
                    return leerPedazo();
                });
            }
            return leerPedazo();
        })
        .catch(function (error)
        {
            if (error.message === errorDeDescarga().message)
            {
                throw error;
            }
            throw errorDeDescarga();
        });
}

function textoABytes(bytesDelTexto)
{
    let binario = atob(new TextDecoder().decode(bytesDelTexto).trim());
    let bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i++)
    {
        bytes[i] = binario.charCodeAt(i);
    }
    return bytes;
}

function cargarModelo(direcciones, nombre, alAvanzar)
{
    if (!direcciones.modelosEnTexto)
    {
        return bajarConAvance(direcciones.modelos + nombre, alAvanzar)
            .then(function (bytes)
            {
                return bytes.buffer;
            });
    }
    return bajarConAvance(direcciones.modelos + nombre + '.txt', alAvanzar)
        .then(function (bytesDelTexto)
        {
            return textoABytes(bytesDelTexto).buffer;
        });
}

function cargarScript(direccion)
{
    return new Promise(function (resolver, rechazar)
    {
        let script = document.createElement('script');
        script.src = direccion;
        script.onload = function ()
        {
            resolver();
        };
        script.onerror = function ()
        {
            rechazar(errorDeDescarga());
        };
        document.head.appendChild(script);
    });
}

function mensajeDeDescarga(paso, bytes)
{
    return 'Bajando el lector (' + paso + ' de 2): ' + (bytes / BYTES_POR_MB).toFixed(1) + ' MB…';
}

function prepararLector(avisar)
{
    let direcciones = null;
    let paddle = null;
    let diccionario = '';
    let deteccion = null;
    avisar('Bajando el lector…');
    return elegirDireccionesDelLector()
        .then(function (elegidas)
        {
            direcciones = elegidas;
            return cargarScript(direcciones.onnx + 'ort.min.js');
        })
        .then(function ()
        {
            ort.env.wasm.wasmPaths = direcciones.onnx;
            ort.env.wasm.numThreads = 1;
            return import(direcciones.paddle);
        })
        .then(function (modulo)
        {
            paddle = modulo;
            return fetch(direcciones.modelos + 'ppocr_keys_v1.txt');
        })
        .then(function (respuesta)
        {
            if (!respuesta.ok)
            {
                throw errorDeDescarga();
            }
            return respuesta.text();
        })
        .then(function (texto)
        {
            diccionario = texto;
            return cargarModelo(direcciones, MODELO_DE_DETECCION, function (bytes)
            {
                avisar(mensajeDeDescarga(1, bytes));
            });
        })
        .then(function (modelo)
        {
            deteccion = modelo;
            return cargarModelo(direcciones, MODELO_DE_RECONOCIMIENTO, function (bytes)
            {
                avisar(mensajeDeDescarga(2, bytes));
            });
        })
        .then(function (reconocimiento)
        {
            avisar('Preparando el lector… (baja unos 11 MB más la primera vez)');
            return paddle.init({
                det: { input: deteccion },
                rec: { input: reconocimiento, decodeDic: diccionario },
                ort: ort
            });
        });
}

function cargarLector(avisar)
{
    if (promesaDelLector === null)
    {
        promesaDelLector = prepararLector(avisar)
            .catch(function (error)
            {
                promesaDelLector = null;
                throw error;
            });
    }
    return promesaDelLector;
}

function cargarImagen(direccion)
{
    return new Promise(function (resolver, rechazar)
    {
        let imagen = new Image();
        imagen.onload = function ()
        {
            resolver(imagen);
        };
        imagen.onerror = function ()
        {
            rechazar(new Error('No se pudo abrir la foto.'));
        };
        imagen.src = direccion;
    });
}

function conEsperaMaxima(promesa, milisegundos, mensaje)
{
    return new Promise(function (resolver, rechazar)
    {
        let reloj = setTimeout(function ()
        {
            rechazar(new Error(mensaje));
        }, milisegundos);
        promesa.then(function (valor)
        {
            clearTimeout(reloj);
            resolver(valor);
        }, function (error)
        {
            clearTimeout(reloj);
            rechazar(error);
        });
    });
}

function leerEnElCelular(imagen, avisar)
{
    let avisarAvance = avisar || noAvisar;
    let lector = null;
    return cargarLector(avisarAvance)
        .then(function (lectorListo)
        {
            lector = lectorListo;
            avisarAvance('Leyendo la foto… puede tardar hasta un minuto.');
            return cargarImagen(imagen);
        })
        .then(function (foto)
        {
            return conEsperaMaxima(lector.ocr(foto), ESPERA_MAXIMA_DE_LECTURA_MS,
                'El celular tardó demasiado en leer la foto.');
        })
        .then(function (resultado)
        {
            let cajas = [];
            for (let i = 0; i < resultado.src.length; i++)
            {
                cajas.push({ texto: resultado.src[i].text, esquinas: resultado.src[i].box });
            }
            return leerTextoDeTicket(unirCajasEnRenglones(cajas));
        });
}
