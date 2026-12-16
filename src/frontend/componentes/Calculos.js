const MULTIPLO_REDONDEO = 100;

function redondearArriba(valor, multiplo)
{
    return Math.ceil(valor / multiplo) * multiplo;
}

function escribirNumero(valor)
{
    let redondeado = Math.round(Number(valor) * 100) / 100;
    if (!isFinite(redondeado))
    {
        return '0';
    }
    return String(redondeado).replace('.', ',');
}

function formatearPesos(valor)
{
    let centavos = Math.round(Number(valor) * 100);
    let pesos = centavos / 100;
    if (centavos % 100 === 0)
    {
        return '$' + pesos.toLocaleString('es-AR');
    }
    return '$' + pesos.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function convertirNumero(texto)
{
    let limpio = String(texto).trim().replace(/\$/g, '').replace(/\s/g, '');
    if (limpio.indexOf(',') >= 0)
    {
        limpio = limpio.replace(/\./g, '').replace(',', '.');
    }
    else if (!/^\d+\.\d{1,2}$/.test(limpio))
    {
        limpio = limpio.replace(/\./g, '');
    }
    let valor = Number(limpio);
    if (limpio === '' || isNaN(valor))
    {
        return 0;
    }
    return valor;
}

function leerNombres(texto)
{
    let nombres = [];
    let renglones = String(texto).split('\n');
    for (let i = 0; i < renglones.length; i++)
    {
        let nombre = renglones[i].replace(/^[\s\-\*\d\.\)]+/, '').trim();
        if (nombre !== '')
        {
            nombres.push(nombre);
        }
    }
    return nombres;
}

function crearPersona(nombre, monto, detalle)
{
    return { nombre: nombre, monto: monto, yaPuso: monto <= 0, detalle: detalle };
}

function calcularRegalo(datos)
{
    let cantidad = datos.nombres.length;
    let cuota = 0;
    let sobrante = 0;
    if (datos.usaCuotaFija)
    {
        cuota = Math.round(datos.cuotaPorPersona);
    }
    else
    {
        cuota = redondearArriba(datos.montoRegalo / cantidad, MULTIPLO_REDONDEO);
        sobrante = cuota * cantidad - datos.montoRegalo;
    }
    let personas = [];
    for (let i = 0; i < cantidad; i++)
    {
        personas.push(crearPersona(datos.nombres[i], cuota, []));
    }
    return { personas: personas, cuota: cuota, total: cuota * cantidad, sobrante: sobrante };
}

function calcularParejo(datos)
{
    let nombres = datos.nombres.slice();
    let cantidad = nombres.length > 0 ? nombres.length : datos.cantidad;
    for (let i = nombres.length; i < cantidad; i++)
    {
        nombres.push(traducir('comun.personaGenerica', { n: i + 1 }));
    }
    let totalConPropina = Math.round(datos.total * (1 + datos.porcentajePropina / 100) * 100) / 100;
    let cuota = Math.ceil(totalConPropina / cantidad);
    let personas = [];
    for (let i = 0; i < cantidad; i++)
    {
        personas.push(crearPersona(nombres[i], cuota, []));
    }
    return {
        personas: personas,
        cuota: cuota,
        total: cuota * cantidad,
        totalConPropina: totalConPropina,
        sobrante: Math.round((cuota * cantidad - totalConPropina) * 100) / 100
    };
}

function sumarItems(items)
{
    let suma = 0;
    for (let i = 0; i < items.length; i++)
    {
        suma = suma + items[i].precio;
    }
    return suma;
}

function buscarItemsSinDuenio(items)
{
    let indices = [];
    for (let i = 0; i < items.length; i++)
    {
        if (items[i].personas.length === 0)
        {
            indices.push(i);
        }
    }
    return indices;
}

function calcularCadaUno(datos)
{
    let subtotales = [];
    let detalles = [];
    for (let i = 0; i < datos.nombres.length; i++)
    {
        subtotales.push(0);
        detalles.push([]);
    }
    for (let i = 0; i < datos.items.length; i++)
    {
        let item = datos.items[i];
        let cantidadQueComparte = item.personas.length;
        if (cantidadQueComparte === 0)
        {
            continue;
        }
        let parte = item.precio / cantidadQueComparte;
        for (let j = 0; j < cantidadQueComparte; j++)
        {
            let indicePersona = item.personas[j];
            subtotales[indicePersona] = subtotales[indicePersona] + parte;
            detalles[indicePersona].push({ descripcion: item.descripcion, monto: parte, compartidoEntre: cantidadQueComparte > 1 ? cantidadQueComparte : 0 });
        }
    }
    let personas = [];
    let total = 0;
    for (let i = 0; i < datos.nombres.length; i++)
    {
        let servicio = subtotales[i] * datos.porcentajeServicio / 100;
        if (servicio !== 0)
        {
            detalles[i].push({ descripcion: '', monto: servicio, porcentajeServicio: datos.porcentajeServicio });
        }
        let monto = Math.round(subtotales[i] + servicio);
        total = total + monto;
        personas.push(crearPersona(datos.nombres[i], monto, detalles[i]));
    }
    return { personas: personas, total: total, sumaItems: sumarItems(datos.items) };
}

function calcularEstadoDePagos(personas)
{
    let juntado = 0;
    let faltan = 0;
    for (let i = 0; i < personas.length; i++)
    {
        if (personas[i].yaPuso)
        {
            juntado = juntado + personas[i].monto;
        }
        else
        {
            faltan = faltan + 1;
        }
    }
    return { juntado: juntado, faltan: faltan, completo: faltan === 0 };
}

function tituloVisibleDeCuenta(cuenta)
{
    if (cuenta.titulo && String(cuenta.titulo).trim() !== '')
    {
        return cuenta.titulo;
    }
    if (cuenta.modo === 'regalo')
    {
        return traducir('inicio.regaloTitulo');
    }
    if (cuenta.modo === 'parejo')
    {
        return traducir('inicio.parejoTitulo');
    }
    return traducir('inicio.cadaUnoTitulo');
}

function textoDetalle(detalle)
{
    if (detalle.porcentajeServicio !== undefined && detalle.porcentajeServicio !== null && (detalle.descripcion === '' || detalle.descripcion === undefined))
    {
        return traducir('detalle.servicio', { porcentaje: detalle.porcentajeServicio });
    }
    let texto = detalle.descripcion || traducir('comun.producto');
    if (detalle.compartidoEntre > 1)
    {
        texto = texto + ' ' + traducir('detalle.compartidoEntre', { n: detalle.compartidoEntre });
    }
    return texto;
}

function armarRenglonAlias(cuenta)
{
    return traducir('wa.alias', { alias: cuenta.aliasQueJunta, nombre: cuenta.nombreQueJunta });
}

function armarMensajeGrupo(cuenta)
{
    let renglones = [tituloVisibleDeCuenta(cuenta)];
    let yaPusieron = [];
    let faltanPoner = [];
    if (cuenta.modo === 'cadaUno')
    {
        renglones.push(traducir('wa.cadaUnoEncabezado'));
        for (let i = 0; i < cuenta.personas.length; i++)
        {
            let persona = cuenta.personas[i];
            if (persona.monto <= 0)
            {
                continue;
            }
            let renglon = '- ' + persona.nombre + ': ' + formatearPesos(persona.monto);
            if (persona.esQuienJunta)
            {
                renglon = renglon + traducir('wa.juntaLaPlata');
            }
            else if (persona.yaPuso)
            {
                renglon = renglon + traducir('wa.yaPuso');
            }
            renglones.push(renglon);
        }
        renglones.push(armarRenglonAlias(cuenta));
        return renglones.join('\n');
    }
    renglones.push(traducir('wa.poneCadaUno', { cuota: formatearPesos(cuenta.cuota) }));
    renglones.push(armarRenglonAlias(cuenta));
    for (let i = 0; i < cuenta.personas.length; i++)
    {
        if (cuenta.personas[i].esQuienJunta)
        {
            continue;
        }
        if (cuenta.personas[i].yaPuso)
        {
            yaPusieron.push(cuenta.personas[i].nombre);
        }
        else
        {
            faltanPoner.push(cuenta.personas[i].nombre);
        }
    }
    if (yaPusieron.length > 0)
    {
        renglones.push(traducir('wa.yaPusieron', { nombres: yaPusieron.join(', ') }));
    }
    if (faltanPoner.length > 0)
    {
        renglones.push(traducir('wa.faltanPoner', { nombres: faltanPoner.join(', ') }));
    }
    return renglones.join('\n');
}

function armarMensajeFaltantes(cuenta)
{
    let renglones = [traducir('wa.recordatorio', { titulo: tituloVisibleDeCuenta(cuenta) })];
    for (let i = 0; i < cuenta.personas.length; i++)
    {
        let persona = cuenta.personas[i];
        if (!persona.yaPuso)
        {
            renglones.push('- ' + persona.nombre + ': ' + formatearPesos(persona.monto));
        }
    }
    renglones.push(armarRenglonAlias(cuenta));
    renglones.push(traducir('wa.gracias'));
    return renglones.join('\n');
}

function armarMensajePersona(cuenta, indice)
{
    let persona = cuenta.personas[indice];
    let renglones = [traducir('wa.holaPersona', { nombre: persona.nombre, titulo: tituloVisibleDeCuenta(cuenta), monto: formatearPesos(persona.monto) })];
    if (cuenta.modo === 'cadaUno')
    {
        for (let i = 0; i < persona.detalle.length; i++)
        {
            renglones.push('- ' + textoDetalle(persona.detalle[i]) + ': ' + formatearPesos(persona.detalle[i].monto));
        }
    }
    renglones.push(armarRenglonAlias(cuenta));
    return renglones.join('\n');
}

const PALABRAS_VACIAS = ['yo', 'me', 'mi', 'nos', 'el', 'la', 'los', 'las', 'lo', 'de', 'del', 'al', 'a', 'con', 'que', 'pedí', 'pedimos', 'pidió', 'tomé', 'comí', 'para', 'por', 'otra', 'otro', 'otras', 'otros', 'también', 'más', 'medio', 'nada', 'solo', 'i', 'you', 'he', 'she', 'we', 'they', 'my', 'your', 'his', 'her', 'our', 'their', 'the', 'an', 'and', 'also', 'with', 'for', 'of', 'to', 'in', 'on', 'at', 'was', 'were', 'had', 'have', 'has', 'ordered', 'order', 'ate', 'drank', 'took', 'only', 'just'];
const PALABRAS_DE_COMPARTIR = ['compart', 'medias', 'entre', 'shar', 'half', 'halves', 'between', 'among', 'split'];
const NUMEROS_EN_PALABRAS = { un: 1, una: 1, uno: 1, unos: 1, unas: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };

function normalizarTexto(texto)
{
    return String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9,;]+/g, ' ').trim();
}

function raizDePalabra(palabra)
{
    if (palabra.length > 3 && palabra.charAt(palabra.length - 1) === 's')
    {
        return palabra.substring(0, palabra.length - 1);
    }
    return palabra;
}

function palabrasClave(texto)
{
    let palabras = normalizarTexto(texto).replace(/[,;]/g, ' ').split(' ');
    let claves = [];
    for (let i = 0; i < palabras.length; i++)
    {
        let palabra = palabras[i];
        let esNumero = NUMEROS_EN_PALABRAS[palabra] !== undefined || /^\d+$/.test(palabra);
        if (palabra.length > 1 && !esNumero && PALABRAS_VACIAS.indexOf(palabra) === -1)
        {
            claves.push(raizDePalabra(palabra));
        }
    }
    return claves;
}

function sonParecidas(una, otra)
{
    if (una === otra)
    {
        return true;
    }
    if (una.length < 4 || otra.length < 4)
    {
        return false;
    }
    return una.indexOf(otra) === 0 || otra.indexOf(una) === 0;
}

function puntuarCoincidencia(clavesPedido, clavesProducto)
{
    let puntos = 0;
    for (let i = 0; i < clavesProducto.length; i++)
    {
        for (let j = 0; j < clavesPedido.length; j++)
        {
            if (sonParecidas(clavesProducto[i], clavesPedido[j]))
            {
                puntos = puntos + 1;
                break;
            }
        }
    }
    return puntos;
}

function leerCantidad(texto)
{
    let palabras = normalizarTexto(texto).split(' ');
    for (let i = 0; i < palabras.length; i++)
    {
        if (/^\d+$/.test(palabras[i]) && Number(palabras[i]) > 0 && Number(palabras[i]) < 50)
        {
            return Number(palabras[i]);
        }
        if (NUMEROS_EN_PALABRAS[palabras[i]] !== undefined)
        {
            return NUMEROS_EN_PALABRAS[palabras[i]];
        }
    }
    return 1;
}

function esCompartido(texto)
{
    let normalizado = normalizarTexto(texto);
    for (let i = 0; i < PALABRAS_DE_COMPARTIR.length; i++)
    {
        if (normalizado.indexOf(PALABRAS_DE_COMPARTIR[i]) !== -1)
        {
            return true;
        }
    }
    return false;
}

function partirPedidos(dijo)
{
    let partes = normalizarTexto(dijo).split(/,|;|\by\b|\be\b|\bmas\b|\btambien\b|\band\b|\balso\b|\bplus\b/);
    let pedidos = [];
    for (let i = 0; i < partes.length; i++)
    {
        if (partes[i].trim() !== '')
        {
            pedidos.push(partes[i].trim());
        }
    }
    return pedidos;
}

function buscarProductoMasParecido(pedido, items)
{
    let clavesPedido = palabrasClave(pedido);
    let mejorIndice = -1;
    let mejoresPuntos = 0;
    for (let i = 0; i < items.length; i++)
    {
        let puntos = puntuarCoincidencia(clavesPedido, palabrasClave(items[i].descripcion));
        if (puntos > mejoresPuntos)
        {
            mejoresPuntos = puntos;
            mejorIndice = i;
        }
    }
    if (mejorIndice === -1)
    {
        return '';
    }
    return normalizarTexto(items[mejorIndice].descripcion);
}

function repartirSegunLoQueDijeron(items, personas)
{
    let asignaciones = [];
    for (let i = 0; i < items.length; i++)
    {
        asignaciones.push([]);
    }
    for (let p = 0; p < personas.length; p++)
    {
        let pedidos = partirPedidos(personas[p].dijo);
        for (let k = 0; k < pedidos.length; k++)
        {
            let producto = buscarProductoMasParecido(pedidos[k], items);
            if (producto === '')
            {
                continue;
            }
            let compartido = esCompartido(pedidos[k]);
            let faltanAsignar = leerCantidad(pedidos[k]);
            for (let i = 0; i < items.length && faltanAsignar > 0; i++)
            {
                if (normalizarTexto(items[i].descripcion) !== producto || asignaciones[i].indexOf(p) !== -1)
                {
                    continue;
                }
                if (compartido || asignaciones[i].length === 0)
                {
                    asignaciones[i].push(p);
                    faltanAsignar = faltanAsignar - 1;
                }
            }
        }
    }
    return asignaciones;
}

function convertirProductosEnItems(productos)
{
    let items = [];
    for (let i = 0; i < productos.length; i++)
    {
        items.push({ descripcion: productos[i].nombre || traducir('comun.producto'), precio: Number(productos[i].precio) || 0, personas: [] });
    }
    return items;
}

function marcarAlQueJunta(personas, nombreQueJunta)
{
    let nombre = normalizarTexto(nombreQueJunta);
    for (let i = 0; i < personas.length; i++)
    {
        personas[i].esQuienJunta = normalizarTexto(personas[i].nombre) === nombre;
        if (personas[i].esQuienJunta || personas[i].monto <= 0)
        {
            personas[i].yaPuso = true;
        }
    }
    return personas;
}
