const validaciones = require('./Validaciones.js');

const PROVEEDORES = {
    openai: {
        nombre: 'OpenAI',
        direccion: 'https://api.openai.com/v1/chat/completions',
        modelo: 'gpt-4o-mini',
        pideJson: true
    },
    nvidia: {
        nombre: 'NVIDIA',
        direccion: 'https://integrate.api.nvidia.com/v1/chat/completions',
        modelo: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        pideJson: false
    }
};
const PROVEEDOR_POR_DEFECTO = 'openai';
const ESPERA_MAXIMA_MS = 35000;

const INSTRUCCIONES = [
    'Sos un asistente que lee tickets de Argentina: bares, restaurantes y supermercados.',
    'Devolvé solo un objeto JSON con esta forma:',
    '{"productos": [{"nombre": "Pinta IPA", "cantidad": 2, "precioUnitario": 4500}], "total": 9000}',
    'Reglas:',
    '- En los precios, el punto separa los miles y la coma los decimales: "$4.500,00" es 4500.',
    '- precioUnitario es el precio de una unidad. Si el ticket solo muestra el importe del renglón, dividilo por la cantidad.',
    '- En los supermercados la cantidad suele ir en el renglón de abajo ("2x11.790,00 / 7790580124397"); el número largo es el código de barras, no un precio.',
    '- Si un producto tiene un descuento en el renglón de abajo (por ejemplo "35% CONSERVAS -6.146,00"), restáselo a ese producto: precioUnitario es lo que se pagó de verdad por unidad.',
    '- Los productos por peso ("0,624x2.699,00") van con cantidad 1 y precioUnitario igual al importe del renglón.',
    '- No incluyas como productos el subtotal, el total, el IVA, los descuentos, la propina, el servicio de mesa ni los datos del comercio.',
    '- Usá el nombre del producto como figura en el ticket, sin la marca de IVA entre paréntesis como "(21,00)".',
    '- total es el total final del ticket. Si no se lee, poné 0.',
    '- Si la foto no es un ticket o no se puede leer, devolvé {"productos": [], "total": 0}.'
].join('\n');

class ErrorDelAsistente extends Error
{
    constructor(mensaje, codigoTexto, datos)
    {
        super(mensaje);
        this.codigo = 502;
        this.codigoTexto = codigoTexto || 'IA_ERROR';
        this.datos = datos || {};
    }
}

function elegirProveedor(nombre)
{
    let clave = String(nombre || PROVEEDOR_POR_DEFECTO).trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(PROVEEDORES, clave))
    {
        throw new Error('El proveedor de IA tiene que ser "openai" o "nvidia".');
    }
    return PROVEEDORES[clave];
}

function armarPedido(proveedor, modelo, imagen)
{
    let imagenEnElPedido = { url: imagen };
    if (proveedor.pideJson)
    {
        imagenEnElPedido.detail = 'high';
    }
    let pedido = {
        model: modelo,
        temperature: 0,
        messages: [
            { role: 'system', content: INSTRUCCIONES },
            {
                role: 'user',
                content: [
                    { type: 'text', text: 'Leé este ticket.' },
                    { type: 'image_url', image_url: imagenEnElPedido }
                ]
            }
        ]
    };
    if (proveedor.pideJson)
    {
        pedido.response_format = { type: 'json_object' };
    }
    return pedido;
}

function extraerJson(texto)
{
    let contenido = String(texto || '');
    try
    {
        return JSON.parse(contenido);
    }
    catch (error)
    {
        let inicio = contenido.indexOf('{');
        let fin = contenido.lastIndexOf('}');
        if (inicio === -1 || fin <= inicio)
        {
            throw error;
        }
        return JSON.parse(contenido.slice(inicio, fin + 1));
    }
}

function leerContenido(datos)
{
    if (!datos || !Array.isArray(datos.choices) || datos.choices.length === 0 || !datos.choices[0].message)
    {
        throw new ErrorDelAsistente('La IA devolvió una respuesta vacía.', 'IA_RESPUESTA_VACIA');
    }
    try
    {
        return extraerJson(datos.choices[0].message.content);
    }
    catch (error)
    {
        throw new ErrorDelAsistente('La IA no devolvió un JSON válido.', 'IA_JSON_INVALIDO');
    }
}

class LectorDeTickets
{
    constructor(opciones)
    {
        this._proveedor = elegirProveedor(opciones.proveedor);
        this._clave = opciones.clave || '';
        this._modelo = opciones.modelo || this._proveedor.modelo;
        this._pedirPorRed = opciones.pedirPorRed || fetch;
    }

    leer(imagen)
    {
        if (this._clave === '')
        {
            let sinClave = new ErrorDelAsistente('El servidor no tiene configurada la clave de ' + this._proveedor.nombre + '.', 'IA_SIN_CLAVE', { proveedor: this._proveedor.nombre });
            sinClave.faltaClave = true;
            return Promise.reject(sinClave);
        }
        let opciones = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + this._clave },
            body: JSON.stringify(armarPedido(this._proveedor, this._modelo, imagen)),
            signal: AbortSignal.timeout(ESPERA_MAXIMA_MS)
        };
        return this._pedirPorRed(this._proveedor.direccion, opciones)
            .catch(function ()
            {
                throw new ErrorDelAsistente('No me pude conectar con la IA. Probá de nuevo en un rato.', 'IA_SIN_CONEXION');
            })
            .then(function (respuesta)
            {
                if (!respuesta.ok)
                {
                    throw new ErrorDelAsistente('La IA respondió con un error (' + respuesta.status + ').', 'IA_ERROR_RESPUESTA', { estado: respuesta.status });
                }
                return respuesta.json();
            })
            .then(function (datos)
            {
                return validaciones.normalizarTicket(leerContenido(datos));
            });
    }
}

class LectorConRespaldo
{
    constructor(principal, respaldo)
    {
        this._principal = principal;
        this._respaldo = respaldo;
    }

    leer(imagen)
    {
        let respaldo = this._respaldo;
        return this._principal.leer(imagen)
            .catch(function (errorDeLaPrincipal)
            {
                return respaldo.leer(imagen)
                    .catch(function (errorDelRespaldo)
                    {
                        if (errorDelRespaldo.faltaClave)
                        {
                            throw errorDeLaPrincipal;
                        }
                        throw errorDelRespaldo;
                    });
            });
    }
}

module.exports = {
    LectorDeTickets: LectorDeTickets,
    LectorConRespaldo: LectorConRespaldo,
    ErrorDelAsistente: ErrorDelAsistente,
    INSTRUCCIONES: INSTRUCCIONES,
    PROVEEDORES: PROVEEDORES
};
