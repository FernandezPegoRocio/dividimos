const MONTO = '(?:\\d{1,3}(?:[.,]\\d{3})+|\\d+)(?:[.,]\\d{1,2})?';
const PRECIO_AL_FINAL = new RegExp('([-—–])?\\s*\\$?\\s*(' + MONTO + ')(?:\\s?[A-H*]|\\s?€|\\s+(?:EUR|CHF|PLN|USD|ARS))?\\s*$');
const CANTIDAD_POR_PRECIO = new RegExp('(\\d{1,3}(?:[.,]\\d{1,4})?)\\s*(?:kg|k|un|u|ud)?\\.?\\s*(?:NET\\s*)?[xX×*@€]\\s*(?:[A-Z]\\s+|€\\s*)?\\$?\\s*(' + MONTO + ')');
const CANTIDAD_AL_PRINCIPIO = /^(\d{1,2})(?:\s*(?:x|u|un|unid)\.?\s*|\s+)/i;
const MARCA_DE_IVA = /\(\s*\d{1,2}[.,]?\d{2}\s*\)/g;
const PORCENTAJE_DE_IVA_AL_FINAL = /\s\d{1,2}[.,]\d{2}\s*%\s*$/;
const DESCUENTO_DE_SUPERMERCADO = /\d{1,2}\s?%\s*[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9 '._]*$/;
const PALABRAS_DE_DESCUENTO = ['descuento', 'dto', 'bonif', 'bonificacion', 'promo', 'rabat', 'offer', 'discount'];
const PALABRAS_DE_CIERRE = ['total', 'subtotal', 'sub total', 'totale', 'totaal', 'suma', 'summe', 'zwischensumme', 'a pagar', 'saldo'];
const PALABRAS_QUE_NO_SON_PRODUCTOS = ['iva', 'propina', 'servicio', 'efectivo', 'vuelto', 'cambio', 'tarjeta', 'debito', 'credito', 'pago', 'cuit', 'fecha', 'hora', 'mesa', 'mozo', 'factura', 'ticket', 'cubiertos', 'nro', 'dom', 'inicio', 'caja', 'cajero', 'impuestos', 'contenido', 'ley', 'tel', 'telefono', 'tbl', 'chk', 'gst', 'tax', 'cuil', 'nif', 'nip', 'cond', 'contado', 'venta', 'tisch', 'table'];
const PALABRAS_DE_MEDIDA = ['kg', 'kgs', 'gr', 'net', 'un', 'ud', 'und', 'unid', 'lt', 'ml', 'stk', 'pk', 'eur', 'chf', 'usd', 'ars', 'pln'];
const FECHA_U_HORA = /\b\d{1,2}:\d{2}|\b\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\b/;
const MAXIMO_UNIDADES_POR_RENGLON = 30;
const DIFERENCIA_ACEPTADA_RECORTANDO = 0.01;
const MAXIMO_RENGLONES_RECORTADOS = 3;
const TOLERANCIA_CANTIDAD = 0.02;
const DIFERENCIA_ACEPTADA_SIN_IA = 0.05;

function leerImporte(texto)
{
    let limpio = String(texto).replace(/[^\d.,]/g, '');
    let ultimoPunto = limpio.lastIndexOf('.');
    let ultimaComa = limpio.lastIndexOf(',');
    let decimal = '';
    if (ultimoPunto !== -1 && ultimaComa !== -1)
    {
        decimal = ultimoPunto > ultimaComa ? '.' : ',';
    }
    else if (/[.,]\d{1,2}$/.test(limpio))
    {
        decimal = ultimoPunto !== -1 ? '.' : ',';
    }
    let entero = limpio;
    let fraccion = '';
    if (decimal !== '')
    {
        entero = limpio.substring(0, limpio.lastIndexOf(decimal));
        fraccion = limpio.substring(limpio.lastIndexOf(decimal) + 1);
    }
    let valor = Number(entero.replace(/[.,]/g, '') + (fraccion !== '' ? '.' + fraccion : ''));
    return isFinite(valor) ? valor : 0;
}

function contienePalabra(normalizado, palabras)
{
    let conEspacios = ' ' + normalizado + ' ';
    for (let i = 0; i < palabras.length; i++)
    {
        if (conEspacios.indexOf(' ' + palabras[i] + ' ') !== -1)
        {
            return true;
        }
    }
    return false;
}

function tienePalabrasReales(texto)
{
    let palabras = String(texto).match(/[A-Za-zÁÉÍÓÚÑáéíóúñ]{3,}/g) || [];
    for (let i = 0; i < palabras.length; i++)
    {
        if (PALABRAS_DE_MEDIDA.indexOf(palabras[i].toLowerCase()) === -1)
        {
            return true;
        }
    }
    return false;
}

function esCodigoDeBarras(textoDelPrecio)
{
    return /^\d{7,}$/.test(textoDelPrecio);
}

function seParece(valor, esperado)
{
    return esperado > 0 && Math.abs(valor - esperado) <= esperado * TOLERANCIA_CANTIDAD;
}

function arreglarNumeros(linea)
{
    return linea.replace(/，/g, ',').replace(/(\d):(\d{3}[.,]\d{2})\b/g, '$1.$2')
        .replace(/(\d)\s+([.,]\d{3})/g, '$1$2').replace(/(\d)([.,])\s+(\d{2})(\s*[A-H*]?\s*)$/, '$1$2$3$4');
}

function analizarLinea(lineaOriginal)
{
    let linea = arreglarNumeros(lineaOriginal.replace(/\s+/g, ' ').trim());
    let precio = linea.match(PRECIO_AL_FINAL);
    if (precio !== null && esCodigoDeBarras(precio[2]))
    {
        precio = null;
    }
    let antesDelPrecio = precio === null ? linea : linea.substring(0, precio.index);
    let cantidad = antesDelPrecio.match(CANTIDAD_POR_PRECIO);
    if (cantidad === null)
    {
        cantidad = linea.match(CANTIDAD_POR_PRECIO);
    }
    return {
        texto: linea,
        normalizado: normalizarTexto(linea),
        esFechaUHora: FECHA_U_HORA.test(linea),
        precio: precio === null ? null : { importe: leerImporte(precio[2]), negativo: precio[1] !== undefined, indice: precio.index },
        cantidad: cantidad === null ? null : { valor: leerImporte(cantidad[1]), unitario: leerImporte(cantidad[2]), indice: cantidad.index, fin: cantidad.index + cantidad[0].length },
        nombre: antesDelPrecio,
        conNombre: tienePalabrasReales(antesDelPrecio)
    };
}

function esCierre(analisis)
{
    return analisis.precio !== null && (contienePalabra(analisis.normalizado, PALABRAS_DE_CIERRE) || /total|summe|totaal/.test(analisis.normalizado));
}

function esTotalDeImpuestos(normalizado)
{
    return /\b(iva|ptu|tax|mwst|vat|impuestos?)\b|descuento/.test(normalizado);
}

function esDescuento(analisis)
{
    let nombre = analisis.nombre.replace(MARCA_DE_IVA, ' ').trim();
    return analisis.precio.negativo || DESCUENTO_DE_SUPERMERCADO.test(nombre) || contienePalabra(analisis.normalizado, PALABRAS_DE_DESCUENTO);
}

function limpiarNombre(nombre, cantidad, importe)
{
    let limpio = nombre.replace(MARCA_DE_IVA, ' ').replace(PORCENTAJE_DE_IVA_AL_FINAL, ' ').replace(/\s+/g, ' ').trim();
    limpio = limpio.replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9]+/, '').replace(/^\d{4,}\s+/, '');
    limpio = limpio.replace(/\s+(?:EUR|CHF|PLN|USD|ARS)$/i, '');
    let columnaUnitario = limpio.match(new RegExp('\\s(?:a\\s|à\\s|@\\s?)?\\$?(' + MONTO + ')\\s*$'));
    if (columnaUnitario !== null && seParece(leerImporte(columnaUnitario[1]) * cantidad, importe))
    {
        limpio = limpio.substring(0, columnaUnitario.index);
    }
    return limpio.replace(/\s[\[(]?[A-H]$/, '').replace(/[\s.\-—–:$=(]+$/, '').trim();
}

function cantidadEnUnidades(valor)
{
    return valor === Math.round(valor) && valor >= 1 ? valor : 1;
}

function crearProducto(nombre, analisis, cantidadPendiente)
{
    let importe = analisis.precio.importe;
    let cantidad = 1;
    let nombreSinCantidad = nombre;
    if (analisis.cantidad !== null && seParece(analisis.cantidad.valor * analisis.cantidad.unitario, importe))
    {
        cantidad = cantidadEnUnidades(analisis.cantidad.valor);
        if (analisis.conNombre)
        {
            nombreSinCantidad = nombre.substring(0, analisis.cantidad.indice);
        }
    }
    else if (cantidadPendiente !== null && seParece(cantidadPendiente.valor * cantidadPendiente.unitario, importe))
    {
        cantidad = cantidadEnUnidades(cantidadPendiente.valor);
    }
    else
    {
        let alPrincipio = nombre.match(CANTIDAD_AL_PRINCIPIO);
        if (alPrincipio !== null && tienePalabrasReales(nombre.substring(alPrincipio[0].length)))
        {
            cantidad = Number(alPrincipio[1]);
            nombreSinCantidad = nombre.substring(alPrincipio[0].length);
        }
    }
    let nombreFinal = limpiarNombre(nombreSinCantidad, cantidad, importe);
    if (!tienePalabrasReales(nombreFinal) || importe <= 0 || cantidad < 1)
    {
        return null;
    }
    return { nombre: nombreFinal, cantidad: cantidad, importe: importe, conCantidadDeAbajo: false };
}

function leerRenglones(texto)
{
    let lineas = String(texto).split('\n');
    let renglones = [];
    let montosDeCierre = [];
    let totalDelTicket = 0;
    let ultimo = null;
    let nombrePendiente = null;
    let cantidadPendiente = null;
    let cerrado = false;
    for (let i = 0; i < lineas.length; i++)
    {
        let analisis = analizarLinea(lineas[i]);
        if (analisis.texto === '')
        {
            continue;
        }
        if (esCierre(analisis))
        {
            cerrado = true;
            if (esTotalDeImpuestos(analisis.normalizado))
            {
                continue;
            }
            montosDeCierre.push(analisis.precio.importe);
            if (totalDelTicket === 0 && !/sub/.test(analisis.normalizado))
            {
                totalDelTicket = analisis.precio.importe;
            }
            continue;
        }
        if (cerrado || analisis.esFechaUHora || contienePalabra(analisis.normalizado, PALABRAS_QUE_NO_SON_PRODUCTOS))
        {
            continue;
        }
        if (analisis.precio !== null && esDescuento(analisis))
        {
            if (ultimo !== null && analisis.precio.importe < ultimo.importe)
            {
                ultimo.importe = Math.round((ultimo.importe - analisis.precio.importe) * 100) / 100;
            }
            continue;
        }
        if (!analisis.conNombre && analisis.cantidad !== null)
        {
            if (ultimo !== null && !ultimo.conCantidadDeAbajo && seParece(analisis.cantidad.valor * analisis.cantidad.unitario, ultimo.importe))
            {
                ultimo.cantidad = cantidadEnUnidades(analisis.cantidad.valor);
                ultimo.conCantidadDeAbajo = true;
                continue;
            }
            let importePropio = analisis.precio !== null && analisis.precio.indice >= analisis.cantidad.fin;
            if (!importePropio || nombrePendiente === null)
            {
                cantidadPendiente = analisis.cantidad;
                continue;
            }
        }
        if (analisis.precio === null)
        {
            if (analisis.conNombre)
            {
                nombrePendiente = analisis.texto;
            }
            continue;
        }
        let nombre = analisis.conNombre ? analisis.nombre : nombrePendiente;
        let producto = nombre === null ? null : crearProducto(nombre, analisis, cantidadPendiente);
        nombrePendiente = null;
        cantidadPendiente = null;
        if (producto !== null)
        {
            renglones.push(producto);
            ultimo = producto;
        }
    }
    return { renglones: renglones, montosDeCierre: montosDeCierre, total: totalDelTicket };
}

function sumarImportes(renglones, desde, hasta)
{
    let suma = 0;
    for (let i = desde; i < hasta; i++)
    {
        suma = suma + renglones[i].importe;
    }
    return Math.round(suma * 100) / 100;
}

function diferenciaRelativa(suma, montos)
{
    let mejor = Infinity;
    for (let i = 0; i < montos.length; i++)
    {
        if (montos[i] > 0)
        {
            mejor = Math.min(mejor, Math.abs(suma - montos[i]) / montos[i]);
        }
    }
    return mejor;
}

function sePuedeRecortar(largoDelTramo, largoTotal, diferencia, recortaElFinal)
{
    let sacados = largoTotal - largoDelTramo;
    if (largoDelTramo < 2 || largoDelTramo * 2 < largoTotal)
    {
        return false;
    }
    if (diferencia <= DIFERENCIA_ACEPTADA_RECORTANDO)
    {
        return true;
    }
    return !recortaElFinal && sacados <= MAXIMO_RENGLONES_RECORTADOS && diferencia <= DIFERENCIA_ACEPTADA_SIN_IA;
}

function descartarSobrantes(renglones, montos)
{
    let diferenciaCompleta = diferenciaRelativa(sumarImportes(renglones, 0, renglones.length), montos);
    let mejor = { renglones: renglones, diferencia: diferenciaCompleta };
    if (diferenciaCompleta <= DIFERENCIA_ACEPTADA_SIN_IA)
    {
        return mejor;
    }
    for (let desde = 0; desde < renglones.length; desde++)
    {
        for (let hasta = renglones.length; hasta > desde; hasta--)
        {
            let largo = hasta - desde;
            let diferencia = diferenciaRelativa(sumarImportes(renglones, desde, hasta), montos);
            let esMejor = mejor.diferencia > DIFERENCIA_ACEPTADA_SIN_IA || largo > mejor.renglones.length || (largo === mejor.renglones.length && diferencia < mejor.diferencia);
            if (sePuedeRecortar(largo, renglones.length, diferencia, hasta < renglones.length) && esMejor)
            {
                mejor = { renglones: renglones.slice(desde, hasta), diferencia: diferencia };
            }
        }
    }
    return mejor;
}

function expandirEnUnidades(renglones)
{
    let productos = [];
    for (let i = 0; i < renglones.length; i++)
    {
        let unidades = renglones[i].cantidad;
        if (unidades > MAXIMO_UNIDADES_POR_RENGLON)
        {
            productos.push({ nombre: renglones[i].nombre + ' x ' + unidades, precio: renglones[i].importe });
            continue;
        }
        let precio = Math.round(renglones[i].importe / unidades * 100) / 100;
        for (let j = 0; j < unidades; j++)
        {
            productos.push({ nombre: renglones[i].nombre, precio: precio });
        }
    }
    return productos;
}

function describirCaja(caja)
{
    let e = caja.esquinas;
    return {
        texto: caja.texto.replace(/（/g, '(').replace(/）/g, ')').replace(/：/g, ':').replace(/×/g, 'x'),
        izquierda: Math.min(e[0][0], e[3][0]),
        derecha: Math.max(e[1][0], e[2][0]),
        alturaIzquierda: (e[0][1] + e[3][1]) / 2,
        alturaDerecha: (e[1][1] + e[2][1]) / 2,
        alto: Math.abs(e[3][1] - e[0][1])
    };
}

function compararPorIzquierda(a, b)
{
    return a.izquierda - b.izquierda;
}

function compararPorAltura(a, b)
{
    return a[0].alturaIzquierda - b[0].alturaIzquierda;
}

function distanciaAlRenglon(renglon, caja)
{
    let ultima = renglon[renglon.length - 1];
    if (caja.izquierda < ultima.derecha - 10)
    {
        return Infinity;
    }
    let pendiente = (ultima.alturaDerecha - ultima.alturaIzquierda) / Math.max(1, ultima.derecha - ultima.izquierda);
    let alturaEsperada = ultima.alturaDerecha + pendiente * (caja.izquierda - ultima.derecha);
    let distancia = Math.abs(caja.alturaIzquierda - alturaEsperada);
    return distancia < Math.max(caja.alto, ultima.alto) * 0.7 ? distancia : Infinity;
}

function unirCajasEnRenglones(cajasDelLector)
{
    let cajas = [];
    for (let i = 0; i < cajasDelLector.length; i++)
    {
        if (cajasDelLector[i].texto.trim() !== '')
        {
            cajas.push(describirCaja(cajasDelLector[i]));
        }
    }
    cajas.sort(compararPorIzquierda);
    let renglones = [];
    for (let i = 0; i < cajas.length; i++)
    {
        let mejor = null;
        let menorDistancia = Infinity;
        for (let j = 0; j < renglones.length; j++)
        {
            let distancia = distanciaAlRenglon(renglones[j], cajas[i]);
            if (distancia < menorDistancia)
            {
                menorDistancia = distancia;
                mejor = renglones[j];
            }
        }
        if (mejor !== null)
        {
            mejor.push(cajas[i]);
        }
        else
        {
            renglones.push([cajas[i]]);
        }
    }
    renglones.sort(compararPorAltura);
    let lineas = [];
    for (let i = 0; i < renglones.length; i++)
    {
        let textos = [];
        for (let j = 0; j < renglones[i].length; j++)
        {
            textos.push(renglones[i][j].texto);
        }
        lineas.push(textos.join(' '));
    }
    return lineas.join('\n');
}

function leerTextoDeTicket(texto)
{
    let lectura = leerRenglones(texto);
    let elegidos = descartarSobrantes(lectura.renglones, lectura.montosDeCierre);
    let total = lectura.total > 0 ? lectura.total : (lectura.montosDeCierre.length > 0 ? lectura.montosDeCierre[0] : 0);
    return {
        productos: expandirEnUnidades(elegidos.renglones),
        total: total,
        confiable: elegidos.renglones.length > 0 && elegidos.diferencia <= DIFERENCIA_ACEPTADA_SIN_IA
    };
}
