const SERVIDOR_PUBLICADO = 'https://dividimos.onrender.com';
const SERVIDOR_LOCAL = 'http://localhost:3000';
const PUERTO_DEL_SERVIDOR_LOCAL = '3000';
const ESPERA_MAXIMA_SERVIDOR_MS = 75000;
const IP_DE_RED_LOCAL = /^(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})$/;

function elegirDireccionDelServidor(ubicacion)
{
    let donde = ubicacion || window.location;
    let host = donde.hostname;
    if (donde.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1')
    {
        return SERVIDOR_LOCAL;
    }
    if (IP_DE_RED_LOCAL.test(host))
    {
        return 'http://' + host + ':' + PUERTO_DEL_SERVIDOR_LOCAL;
    }
    return SERVIDOR_PUBLICADO;
}

function crearErrorDeServidor(mensaje, codigo)
{
    let error = new Error(mensaje);
    error.codigo = codigo;
    return error;
}

function leerRespuesta(respuesta)
{
    return respuesta.json()
        .catch(function ()
        {
            return {};
        })
        .then(function (datos)
        {
            if (!respuesta.ok)
            {
                throw crearErrorDeServidor(datos.error || 'El servidor respondió con un error (' + respuesta.status + ').', respuesta.status);
            }
            return datos;
        });
}

let servidorDespertado = false;

function despertarServidor()
{
    if (servidorDespertado)
    {
        return;
    }
    servidorDespertado = true;
    llamarFuncionRemota('estado', {})
        .catch(function ()
        {
            servidorDespertado = false;
        });
}

function llamarFuncionRemota(nombreFuncion, cuerpo)
{
    let opciones = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpo),
        signal: AbortSignal.timeout(ESPERA_MAXIMA_SERVIDOR_MS)
    };
    return fetch(elegirDireccionDelServidor() + '/api/' + nombreFuncion, opciones)
        .catch(function ()
        {
            throw crearErrorDeServidor('No me pude conectar con el servidor.', 0);
        })
        .then(leerRespuesta);
}
