const validaciones = require('../servicios/Validaciones.js');

const TAMANIO_MAXIMO_CUERPO = validaciones.TAMANIO_MAXIMO_IMAGEN + 1024 * 1024;

function responder(respuesta, codigo, objeto)
{
    respuesta.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' });
    respuesta.end(JSON.stringify(objeto));
}

function origenPermitido(origen, origenesPermitidos)
{
    if (origenesPermitidos.indexOf('*') !== -1)
    {
        return '*';
    }
    if (origen && origenesPermitidos.indexOf(origen) !== -1)
    {
        return origen;
    }
    return '';
}

function ponerCabecerasDeOrigen(respuesta, permitido)
{
    if (permitido === '')
    {
        return;
    }
    respuesta.setHeader('Access-Control-Allow-Origin', permitido);
    respuesta.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    respuesta.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    respuesta.setHeader('Vary', 'Origin');
}

function direccionDelCliente(solicitud)
{
    let reenviada = solicitud.headers['x-forwarded-for'];
    if (typeof reenviada === 'string' && reenviada !== '')
    {
        return reenviada.split(',')[0].trim();
    }
    return solicitud.socket.remoteAddress || 'desconocida';
}

function recibirJson(solicitud)
{
    return new Promise(function (resolver, rechazar)
    {
        let partes = [];
        let recibido = 0;
        let cortado = false;
        solicitud.on('data', function (fragmento)
        {
            recibido = recibido + fragmento.length;
            if (recibido > TAMANIO_MAXIMO_CUERPO && !cortado)
            {
                cortado = true;
                rechazar(new validaciones.ErrorDeValidacion('La foto es muy pesada. Probá con una más chica.', 413, 'FOTO_MUY_PESADA'));
                return;
            }
            partes.push(fragmento);
        });
        solicitud.on('end', function ()
        {
            if (cortado)
            {
                return;
            }
            try
            {
                resolver(JSON.parse(Buffer.concat(partes).toString('utf8') || '{}'));
            }
            catch (error)
            {
                rechazar(new validaciones.ErrorDeValidacion('El pedido no es un JSON válido.', 400, 'JSON_INVALIDO'));
            }
        });
        solicitud.on('error', function ()
        {
            rechazar(new validaciones.ErrorDeValidacion('Se cortó la conexión mientras llegaba el pedido.', 400, 'CONEXION_CORTADA'));
        });
    });
}

function responderError(respuesta, error)
{
    let codigo = error && error.codigo ? error.codigo : 500;
    let mensaje = codigo === 500 ? 'Algo falló en el servidor. Probá de nuevo.' : error.message;
    let codigoTexto = (error && error.codigoTexto) || (codigo === 500 ? 'ERROR_SERVIDOR' : 'ERROR');
    responder(respuesta, codigo, { error: mensaje, codigo: codigoTexto, datos: (error && error.datos) || {} });
}

function crearManejador(dependencias)
{
    let funciones = {
        '/api/estado': function ()
        {
            return Promise.resolve({ estado: 'ok', servicio: 'dividimos' });
        },
        '/api/leerTicket': function (datos)
        {
            return dependencias.lector.leer(validaciones.validarPedidoDeTicket(datos));
        }
    };

    function atender(solicitud, respuesta)
    {
        let ruta = solicitud.url.split('?')[0];
        let origen = solicitud.headers.origin;
        let permitido = origenPermitido(origen, dependencias.origenesPermitidos);
        ponerCabecerasDeOrigen(respuesta, permitido);
        if (origen && permitido === '')
        {
            responder(respuesta, 403, { error: 'Este servidor solo atiende a la app Dividimos.', codigo: 'ORIGEN_NO_PERMITIDO', datos: {} });
            return;
        }
        if (solicitud.method === 'OPTIONS')
        {
            respuesta.writeHead(204);
            respuesta.end();
            return;
        }
        if (solicitud.method !== 'POST')
        {
            responder(respuesta, 405, { error: 'Solo se aceptan pedidos POST.', codigo: 'SOLO_POST', datos: {} });
            return;
        }
        let funcion = funciones[ruta];
        if (!funcion)
        {
            responder(respuesta, 404, { error: 'No existe la función ' + ruta + '.', codigo: 'FUNCION_INEXISTENTE', datos: { funcion: ruta } });
            return;
        }
        if (ruta === '/api/leerTicket' && !dependencias.limitador.permitir(direccionDelCliente(solicitud)))
        {
            responder(respuesta, 429, { error: 'Se leyeron muchos tickets seguidos. Esperá un minuto y probá de nuevo.', codigo: 'DEMASIADOS_TICKETS', datos: {} });
            return;
        }
        recibirJson(solicitud)
            .then(funcion)
            .then(function (resultado)
            {
                responder(respuesta, 200, resultado);
            })
            .catch(function (error)
            {
                responderError(respuesta, error);
            });
    }

    return atender;
}

module.exports = { crearManejador: crearManejador };
