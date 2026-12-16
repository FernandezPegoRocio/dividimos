const http = require('http');
const rpc = require('./rutas/rpc.js');
const lectores = require('./servicios/LectorDeTickets.js');
const limitadores = require('./servicios/Limitador.js');

const UN_MINUTO_MS = 60000;

function leerOrigenes(texto)
{
    let origenes = String(texto || '*').split(',').map(function (origen)
    {
        return origen.trim();
    });
    return origenes.filter(function (origen)
    {
        return origen !== '';
    });
}

function leerConfiguracionDeIA(entorno)
{
    return {
        openai: { clave: entorno.OPENAI_API_KEY || '', modelo: entorno.OPENAI_MODELO || '' },
        nvidia: { clave: entorno.NVIDIA_API_KEY || '', modelo: entorno.NVIDIA_MODELO || '' }
    };
}

function crearLectorDeIA(ia)
{
    let openai = ia.openai || {};
    let nvidia = ia.nvidia || {};
    return new lectores.LectorConRespaldo(
        new lectores.LectorDeTickets({ proveedor: 'openai', clave: openai.clave, modelo: openai.modelo }),
        new lectores.LectorDeTickets({ proveedor: 'nvidia', clave: nvidia.clave, modelo: nvidia.modelo })
    );
}

function crearServidor(configuracion)
{
    let ia = configuracion.ia || { openai: { clave: configuracion.clave, modelo: configuracion.modelo } };
    let manejador = rpc.crearManejador({
        lector: configuracion.lector || crearLectorDeIA(ia),
        limitador: new limitadores.LimitadorDePedidos(configuracion.pedidosPorMinuto, UN_MINUTO_MS),
        origenesPermitidos: leerOrigenes(configuracion.origenes)
    });
    return http.createServer(manejador);
}

function iniciar()
{
    let puerto = Number(process.env.PORT) || 3000;
    let ia = leerConfiguracionDeIA(process.env);
    let servidor = crearServidor({
        ia: ia,
        pedidosPorMinuto: Number(process.env.PEDIDOS_POR_MINUTO) || 10,
        origenes: process.env.ORIGEN_PERMITIDO
    });
    servidor.listen(puerto, function ()
    {
        console.log('Servidor de Dividimos escuchando en el puerto ' + puerto + '.');
        if (ia.openai.clave === '')
        {
            console.log('Aviso: falta OPENAI_API_KEY. Los tickets se van a leer solo con NVIDIA, si tiene clave.');
        }
        if (ia.nvidia.clave === '')
        {
            console.log('Aviso: falta NVIDIA_API_KEY. Si OpenAI falla, no hay respaldo.');
        }
        if (ia.openai.clave === '' && ia.nvidia.clave === '')
        {
            console.log('Aviso: sin ninguna clave la app funciona, pero no puede leer tickets.');
        }
    });
}

if (require.main === module)
{
    iniciar();
}

module.exports = { crearServidor: crearServidor, leerOrigenes: leerOrigenes, leerConfiguracionDeIA: leerConfiguracionDeIA, crearLectorDeIA: crearLectorDeIA };
