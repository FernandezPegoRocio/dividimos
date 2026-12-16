const TAMANIO_MAXIMO_IMAGEN = 8 * 1024 * 1024;
const MAXIMO_PRODUCTOS = 120;
const MAXIMO_UNIDADES_POR_RENGLON = 30;
const LARGO_MAXIMO_NOMBRE = 60;
const PREFIJO_IMAGEN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

class ErrorDeValidacion extends Error
{
    constructor(mensaje, codigo, codigoTexto)
    {
        super(mensaje);
        this.codigo = codigo || 400;
        this.codigoTexto = codigoTexto || '';
    }
}

function validarPedidoDeTicket(datos)
{
    if (datos === null || typeof datos !== 'object' || Array.isArray(datos))
    {
        throw new ErrorDeValidacion('El pedido tiene que ser un objeto JSON.', 400, 'PEDIDO_INVALIDO');
    }
    if (typeof datos.imagen !== 'string' || datos.imagen === '')
    {
        throw new ErrorDeValidacion('Falta la foto del ticket.', 400, 'FALTA_FOTO');
    }
    if (datos.imagen.length > TAMANIO_MAXIMO_IMAGEN)
    {
        throw new ErrorDeValidacion('La foto es muy pesada. Probá con una más chica.', 413, 'FOTO_MUY_PESADA');
    }
    if (!PREFIJO_IMAGEN.test(datos.imagen))
    {
        throw new ErrorDeValidacion('El archivo no parece una foto (se aceptan JPG, PNG o WEBP).', 400, 'NO_ES_FOTO');
    }
    return datos.imagen;
}

function convertirPrecio(valor)
{
    if (typeof valor === 'number')
    {
        return valor;
    }
    if (typeof valor !== 'string')
    {
        return NaN;
    }
    let limpio = valor.replace(/[$\s]/g, '').replace(/\./g, '').replace(',', '.');
    if (limpio === '')
    {
        return NaN;
    }
    return Number(limpio);
}

function convertirCantidad(valor)
{
    let cantidad = Math.round(Number(valor));
    if (!isFinite(cantidad) || cantidad < 1)
    {
        return 1;
    }
    return cantidad;
}

function limpiarNombre(valor)
{
    let nombre = String(valor === undefined || valor === null ? '' : valor).replace(/\s+/g, ' ').trim();
    if (nombre === '')
    {
        nombre = 'Producto';
    }
    return nombre.substring(0, LARGO_MAXIMO_NOMBRE);
}

function calcularPrecioUnitario(renglon, cantidad)
{
    let unitario = convertirPrecio(renglon.precioUnitario);
    if (isFinite(unitario) && unitario > 0)
    {
        return unitario;
    }
    let total = convertirPrecio(renglon.precio);
    if (isFinite(total) && total > 0)
    {
        return total / cantidad;
    }
    return 0;
}

function esCantidadPorPeso(valor)
{
    let cantidad = Number(String(valor).replace(',', '.'));
    return isFinite(cantidad) && cantidad > 0 && cantidad !== Math.round(cantidad);
}

function agregarRenglon(productos, renglon)
{
    let cantidad = convertirCantidad(renglon.cantidad);
    let precio = Math.round(calcularPrecioUnitario(renglon, cantidad) * 100) / 100;
    if (esCantidadPorPeso(renglon.cantidad))
    {
        let peso = Number(String(renglon.cantidad).replace(',', '.'));
        let unitario = convertirPrecio(renglon.precioUnitario);
        precio = isFinite(unitario) && unitario > 0 ? Math.round(unitario * peso * 100) / 100 : Math.round(convertirPrecio(renglon.precio) * 100) / 100;
        cantidad = 1;
    }
    let nombre = limpiarNombre(renglon.nombre);
    if (precio <= 0)
    {
        return;
    }
    if (cantidad > MAXIMO_UNIDADES_POR_RENGLON)
    {
        productos.push({ nombre: nombre + ' x ' + cantidad, precio: Math.round(precio * cantidad * 100) / 100 });
        return;
    }
    for (let i = 0; i < cantidad && productos.length < MAXIMO_PRODUCTOS; i++)
    {
        productos.push({ nombre: nombre, precio: precio });
    }
}

function normalizarTicket(respuesta)
{
    if (respuesta === null || typeof respuesta !== 'object' || !Array.isArray(respuesta.productos))
    {
        throw new ErrorDeValidacion('La IA no devolvió la lista de productos.', 502, 'IA_SIN_PRODUCTOS');
    }
    let productos = [];
    for (let i = 0; i < respuesta.productos.length && productos.length < MAXIMO_PRODUCTOS; i++)
    {
        let renglon = respuesta.productos[i];
        if (renglon !== null && typeof renglon === 'object')
        {
            agregarRenglon(productos, renglon);
        }
    }
    let total = convertirPrecio(respuesta.total);
    if (!isFinite(total) || total < 0)
    {
        total = 0;
    }
    return { productos: productos, total: total };
}

module.exports = {
    ErrorDeValidacion: ErrorDeValidacion,
    validarPedidoDeTicket: validarPedidoDeTicket,
    convertirPrecio: convertirPrecio,
    normalizarTicket: normalizarTicket,
    TAMANIO_MAXIMO_IMAGEN: TAMANIO_MAXIMO_IMAGEN
};
