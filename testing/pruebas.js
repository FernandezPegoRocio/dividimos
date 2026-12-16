let resultados = [];

function comprobar(descripcion, obtenido, esperado)
{
    let textoObtenido = JSON.stringify(obtenido);
    let textoEsperado = JSON.stringify(esperado);
    resultados.push({ descripcion: descripcion, paso: textoObtenido === textoEsperado, obtenido: textoObtenido, esperado: textoEsperado });
}

function probarNumeros()
{
    comprobar('convertirNumero entiende puntos de miles', convertirNumero('120.000'), 120000);
    comprobar('convertirNumero entiende el signo $', convertirNumero('$ 4.500'), 4500);
    comprobar('convertirNumero devuelve 0 si no es número', convertirNumero('hola'), 0);
    comprobar('formatearPesos usa puntos', formatearPesos(120000), '$120.000');
    comprobar('convertirNumero entiende punto para centavos', convertirNumero('97000.37'), 97000.37);
    comprobar('convertirNumero entiende coma para centavos', convertirNumero('97.000,37'), 97000.37);
    comprobar('formatearPesos muestra los centavos', formatearPesos(97000.37), '$97.000,37');
    let conCentavos = calcularParejo({ total: 97000.37, cantidad: 4, nombres: [], porcentajePropina: 0 });
    comprobar('Parejo con centavos: cada uno', conCentavos.cuota, 24251);
    comprobar('Parejo con centavos: lo que sobra', conCentavos.sobrante, 3.63);
    comprobar('leerNombres limpia numeración y renglones vacíos', leerNombres('1. Ana\n\n- Flor\n  Nati  '), ['Ana', 'Flor', 'Nati']);
}

function probarRegalo()
{
    let exacto = calcularRegalo({ nombres: ['A', 'B', 'C', 'D', 'E'], usaCuotaFija: false, montoRegalo: 25000, cuotaPorPersona: 0 });
    comprobar('Regalo exacto: cuota', exacto.cuota, 5000);
    comprobar('Regalo exacto: sin sobrante', exacto.sobrante, 0);
    let redondeado = calcularRegalo({ nombres: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], usaCuotaFija: false, montoRegalo: 100000, cuotaPorPersona: 0 });
    comprobar('Regalo redondea para arriba a los $100', redondeado.cuota, 14300);
    comprobar('Regalo muestra lo que sobra', redondeado.sobrante, 100);
    let fija = calcularRegalo({ nombres: ['A', 'B', 'C'], usaCuotaFija: true, montoRegalo: 0, cuotaPorPersona: 5000 });
    comprobar('Regalo con cuota fija: total', fija.total, 15000);
}

function probarParejo()
{
    let asado = calcularParejo({ total: 96000, cantidad: 6, nombres: [], porcentajePropina: 0 });
    comprobar('Parejo: 96.000 entre 6', asado.cuota, 16000);
    comprobar('Parejo: nombres por defecto', asado.personas[5].nombre, 'Persona 6');
    let conPropina = calcularParejo({ total: 64000, cantidad: 4, nombres: [], porcentajePropina: 10 });
    comprobar('Parejo: 64.000 + 10% entre 4 = 17.600', conPropina.cuota, 17600);
    comprobar('Parejo: los nombres mandan sobre la cantidad', conPropina.personas.length, 4);
}

function probarCadaUno()
{
    let items = [
        { descripcion: 'Pinta', precio: 4500, personas: [0] },
        { descripcion: 'Pinta', precio: 4500, personas: [0] },
        { descripcion: 'Hamburguesa', precio: 12500, personas: [0] },
        { descripcion: 'Pizza', precio: 16000, personas: [0, 1] },
        { descripcion: 'Agua', precio: 2000, personas: [] }
    ];
    comprobar('Cada uno: encuentra lo sin dueño', buscarItemsSinDuenio(items), [4]);
    items[4].personas = [1];
    let cuenta = calcularCadaUno({ items: items, nombres: ['Agus', 'Gonza'], porcentajeServicio: 0 });
    comprobar('Cada uno: lo de Agus', cuenta.personas[0].monto, 29500);
    comprobar('Cada uno: lo de Gonza', cuenta.personas[1].monto, 10000);
    comprobar('Cada uno: el total da igual que el ticket', cuenta.total, cuenta.sumaItems);
    let conServicio = calcularCadaUno({ items: items, nombres: ['Agus', 'Gonza'], porcentajeServicio: 10 });
    comprobar('Cada uno: servicio proporcional', conServicio.personas[0].monto, 32450);
    let conAusente = calcularCadaUno({ items: items, nombres: ['Agus', 'Gonza', 'Sofi'], porcentajeServicio: 0 });
    comprobar('Cada uno: el que no consumió ya está al día', conAusente.personas[2].yaPuso, true);
}

function probarPagosYMensajes()
{
    let cuenta = {
        modo: 'regalo',
        titulo: 'Regalo de la seño',
        nombreQueJunta: 'Carla',
        aliasQueJunta: 'carla.mp',
        cuota: 4800,
        personas: [
            { nombre: 'Nati', monto: 4800, yaPuso: true, detalle: [] },
            { nombre: 'Ana', monto: 4800, yaPuso: false, detalle: [] }
        ]
    };
    comprobar('Pagos: juntado y faltan', calcularEstadoDePagos(cuenta.personas), { juntado: 4800, faltan: 1, completo: false });
    let mensaje = armarMensajeGrupo(cuenta);
    comprobar('Mensaje al grupo: arranca con el nombre de la cuenta', mensaje.indexOf('Regalo de la seño') === 0, true);
    comprobar('Mensaje al grupo: lleva el alias', mensaje.indexOf('carla.mp') !== -1, true);
    comprobar('Mensaje al grupo: dice quién falta', mensaje.indexOf('Faltan poner: Ana.') !== -1, true);
    comprobar('Recordatorio: solo los que faltan', armarMensajeFaltantes(cuenta).indexOf('Nati') === -1, true);
    comprobar('Mensaje a una persona', armarMensajePersona(cuenta, 1).indexOf('Hola Ana!') === 0, true);
}

function probarRepartoSegunLoQueDijeron()
{
    let items = [
        { descripcion: 'Pinta IPA', precio: 4500 },
        { descripcion: 'Pinta IPA', precio: 4500 },
        { descripcion: 'Pinta IPA', precio: 4500 },
        { descripcion: 'Hamburguesa completa', precio: 12000 },
        { descripcion: 'Papas fritas', precio: 6000 }
    ];
    let personas = [
        { nombre: 'Ana', dijo: 'Dos pintas, la hamburguesa y compartimos las papas' },
        { nombre: 'Juan', dijo: 'una pinta y las papas a medias' }
    ];
    let asignaciones = repartirSegunLoQueDijeron(items, personas);
    comprobar('Reparto: dos pintas para Ana', [asignaciones[0], asignaciones[1]], [[0], [0]]);
    comprobar('Reparto: la tercera pinta para Juan', asignaciones[2], [1]);
    comprobar('Reparto: la hamburguesa para Ana', asignaciones[3], [0]);
    comprobar('Reparto: las papas compartidas', asignaciones[4], [0, 1]);
    let sinDecir = repartirSegunLoQueDijeron(items, [{ nombre: 'Sofi', dijo: 'un agua' }]);
    comprobar('Reparto: lo que nadie nombró queda sin dueño', buscarItemsSinDuenio([
        { personas: sinDecir[0] }, { personas: sinDecir[1] }, { personas: sinDecir[2] }, { personas: sinDecir[3] }, { personas: sinDecir[4] }
    ]).length, 5);
    let conAcentos = repartirSegunLoQueDijeron([{ descripcion: 'Limonada', precio: 3000 }], [{ nombre: 'Flor', dijo: 'yo me tomé la limonada' }]);
    comprobar('Reparto: entiende con mayúsculas y acentos', conAcentos[0], [0]);
}

function probarQuienJunta()
{
    let personas = [
        { nombre: 'Carla', monto: 5000, yaPuso: false },
        { nombre: 'Ana', monto: 5000, yaPuso: false }
    ];
    marcarAlQueJunta(personas, 'carla');
    comprobar('Quien junta ya está al día', personas[0].yaPuso, true);
    comprobar('Los demás siguen debiendo', personas[1].yaPuso, false);
}

function mostrarResultados()
{
    let aprobadas = 0;
    let lista = document.createElement('ul');
    for (let i = 0; i < resultados.length; i++)
    {
        let resultado = resultados[i];
        let renglon = document.createElement('li');
        if (resultado.paso)
        {
            aprobadas = aprobadas + 1;
            renglon.innerText = 'OK  ' + resultado.descripcion;
            renglon.classList.add('ok');
        }
        else
        {
            renglon.innerText = 'FALLA  ' + resultado.descripcion + ': dio ' + resultado.obtenido + ' y se esperaba ' + resultado.esperado;
            renglon.classList.add('falla');
        }
        lista.appendChild(renglon);
    }
    let titulo = document.createElement('h1');
    titulo.innerText = aprobadas + ' de ' + resultados.length + ' pruebas aprobadas';
    titulo.id = 'resumen';
    document.body.appendChild(titulo);
    document.body.appendChild(lista);
}

function probarComprobantes()
{
    localStorage.removeItem('dividimos_v2');
    let modelo = new CuentaModelo();
    modelo.crearParejo({ titulo: 'Asado', total: 30000, cantidad: 3, porcentajePropina: 0, nombres: ['Ana', 'Beto', 'Caro'], nombreQueJunta: 'Ana', aliasQueJunta: 'ana.mp' });
    modelo.adjuntarComprobante(1, 'data:image/jpeg;base64,COMPROBANTE');
    comprobar('Comprobante: se ve en el estado', modelo.estado.comprobantes[1], 'data:image/jpeg;base64,COMPROBANTE');
    comprobar('Comprobante: marca que ya puso', modelo.estado.cuenta.personas[1].yaPuso, true);
    comprobar('Comprobante: no se guarda junto con la cuenta', localStorage.getItem('dividimos_v2').indexOf('COMPROBANTE'), -1);
    comprobar('Comprobante: sigue ahí al volver a abrir la app', new CuentaModelo().estado.comprobantes[1], 'data:image/jpeg;base64,COMPROBANTE');
    modelo.alternarPago(2);
    comprobar('Comprobante: tildar otro pago no lo toca', modelo.estado.comprobantes[1], 'data:image/jpeg;base64,COMPROBANTE');
    modelo.quitarComprobante(1);
    comprobar('Comprobante: se puede quitar', new CuentaModelo().estado.comprobantes[1], '');
    modelo.adjuntarComprobante(2, 'data:image/jpeg;base64,OTRO');
    modelo.crearParejo({ titulo: 'Pizza', total: 9000, cantidad: 3, porcentajePropina: 0, nombres: ['Ana', 'Beto', 'Caro'], nombreQueJunta: 'Ana', aliasQueJunta: 'ana.mp' });
    comprobar('Comprobante: una cuenta nueva arranca sin comprobantes', localStorage.getItem('dividimos_v2_comprobante_2'), null);

    localStorage.setItem('dividimos_v2', JSON.stringify({ cuenta: { modo: 'parejo', personas: [{ nombre: 'Ana', monto: 0, yaPuso: true }, { nombre: 'Beto', monto: 100, yaPuso: true, comprobante: 'data:image/jpeg;base64,VIEJO' }] }, quienJunta: { nombre: 'Ana', alias: 'ana.mp' } }));
    let migrado = new CuentaModelo();
    comprobar('Comprobante: el de una versión anterior se pasa a su clave', [migrado.estado.comprobantes[1], localStorage.getItem('dividimos_v2').indexOf('VIEJO')], ['data:image/jpeg;base64,VIEJO', -1]);
    localStorage.removeItem('dividimos_v2');
    localStorage.removeItem('dividimos_v2_comprobante_1');
}

function probarDireccionDelServidor()
{
    comprobar('Servidor: con doble clic usa la compu', elegirDireccionDelServidor({ protocol: 'file:', hostname: '' }), 'http://localhost:3000');
    comprobar('Servidor: desde localhost usa la compu', elegirDireccionDelServidor({ protocol: 'http:', hostname: 'localhost' }), 'http://localhost:3000');
    comprobar('Servidor: desde el celu en la misma red usa la IP de la compu', elegirDireccionDelServidor({ protocol: 'http:', hostname: '192.168.0.15' }), 'http://192.168.0.15:3000');
    comprobar('Servidor: también con redes 10.x y 172.16.x', [elegirDireccionDelServidor({ protocol: 'http:', hostname: '10.0.0.7' }), elegirDireccionDelServidor({ protocol: 'http:', hostname: '172.20.1.2' })], ['http://10.0.0.7:3000', 'http://172.20.1.2:3000']);
    comprobar('Servidor: publicado usa Render', elegirDireccionDelServidor({ protocol: 'https:', hostname: 'usuario.github.io' }), SERVIDOR_PUBLICADO);
    comprobar('Servidor: una IP pública no se toma como la compu', elegirDireccionDelServidor({ protocol: 'http:', hostname: '172.40.1.2' }), SERVIDOR_PUBLICADO);
}

function probarModeloConTicket(alTerminar)
{
    let lectorOriginal = window.leerTicketConServidor;
    let lectorEnCelularOriginal = window.leerTicketEnCelular;
    window.leerTicketConServidor = function ()
    {
        return Promise.resolve({ productos: [{ nombre: 'Pinta', precio: 4500 }, { nombre: 'Papas', precio: 6000 }], total: 10500, conIA: true });
    };
    let modelo = new CuentaModelo();
    let versionInicial = modelo.estado.borrador.version;
    modelo.leerTicket('data:image/jpeg;base64,AAAA');
    comprobar('Modelo: avisa que está leyendo', modelo.estado.lectura.enCurso, true);
    modelo.leerTicket('data:image/jpeg;base64,AAAA');
    setTimeout(function ()
    {
        comprobar('Modelo: reemplaza los productos (no los duplica)', modelo.estado.borrador.items.length, 2);
        comprobar('Modelo: carga el total del ticket', modelo.estado.borrador.totalTicket, 10500);
        comprobar('Modelo: sube la versión una sola vez', modelo.estado.borrador.version, versionInicial + 1);
        comprobar('Modelo: termina de leer', modelo.estado.lectura.enCurso, false);
        window.leerTicketConServidor = function ()
        {
            let error = new Error('No me pude conectar con el servidor.');
            error.puedeLeerEnCelular = true;
            return Promise.reject(error);
        };
        let llamadasAlCelular = 0;
        window.leerTicketEnCelular = function ()
        {
            llamadasAlCelular = llamadasAlCelular + 1;
            return Promise.resolve({ productos: [{ nombre: 'Agua', precio: 2000 }], total: 2000, conIA: false });
        };
        modelo.leerTicket('data:image/jpeg;base64,AAAA');
        setTimeout(function ()
        {
            comprobar('Modelo: si falla, deja los productos que había', modelo.estado.borrador.items.length, 2);
            comprobar('Modelo: si falla, explica el error', modelo.estado.lectura.esError, true);
            comprobar('Modelo: no baja el lector del celular sin preguntar', llamadasAlCelular, 0);
            comprobar('Modelo: ofrece leer desde el celular', modelo.estado.lectura.puedeLeerEnCelular, true);
            modelo.leerTicketEnCelular('data:image/jpeg;base64,AAAA');
            setTimeout(function ()
            {
                comprobar('Modelo: lee desde el celular cuando se lo piden', [llamadasAlCelular, modelo.estado.borrador.items.length], [1, 1]);
                comprobar('Modelo: avisa que leyó desde el celular', modelo.estado.lectura.mensaje.indexOf('desde el celular') > 0, true);
                window.leerTicketConServidor = lectorOriginal;
                window.leerTicketEnCelular = lectorEnCelularOriginal;
                localStorage.removeItem('dividimos_v2');
                alTerminar();
            }, 0);
        }, 0);
    }, 0);
}

function probarIdioma()
{
    establecerIdioma('en');
    comprobar('Idioma: se puede pasar a inglés', obtenerIdioma(), 'en');
    comprobar('Idioma EN: los pesos siguen en formato AR', formatearPesos(120000), '$120.000');
    comprobar('Idioma EN: Persona genérica', traducir('comun.personaGenerica', { n: 3 }), 'Person 3');
    let cuentaEn = {
        modo: 'regalo',
        titulo: 'Teacher gift',
        nombreQueJunta: 'Carla',
        aliasQueJunta: 'carla.mp',
        cuota: 4800,
        personas: [
            { nombre: 'Nati', monto: 4800, yaPuso: true, detalle: [] },
            { nombre: 'Ana', monto: 4800, yaPuso: false, detalle: [] }
        ]
    };
    let mensajeEn = armarMensajeGrupo(cuentaEn);
    comprobar('Idioma EN: el mensaje al grupo conserva el alias', mensajeEn.indexOf('carla.mp') !== -1, true);
    comprobar('Idioma EN: el mensaje al grupo dice quién falta', mensajeEn.indexOf('Still to pay: Ana.') !== -1, true);
    comprobar('Idioma EN: mensaje a una persona', armarMensajePersona(cuentaEn, 1).indexOf('Hi Ana!') === 0, true);
    let itemsEn = [
        { descripcion: 'Beer', precio: 4500 },
        { descripcion: 'Beer', precio: 4500 },
        { descripcion: 'French fries', precio: 6000 }
    ];
    let asignacionesEn = repartirSegunLoQueDijeron(itemsEn, [
        { nombre: 'Ana', dijo: 'two beers and the shared fries' },
        { nombre: 'Juan', dijo: 'the fries between us' }
    ]);
    comprobar('Idioma EN: reparte dos cervezas en inglés', [asignacionesEn[0], asignacionesEn[1]], [[0], [0]]);
    comprobar('Idioma EN: las compartidas quedan para los dos', asignacionesEn[2], [0, 1]);
    let cadaUnoEn = calcularCadaUno({
        items: [{ descripcion: 'Pizza', precio: 16000, personas: [0, 1] }],
        nombres: ['Ana', 'Juan'],
        porcentajeServicio: 10
    });
    comprobar('Idioma EN: detalle compartido', textoDetalle(cadaUnoEn.personas[0].detalle[0]), 'Pizza (shared by 2)');
    comprobar('Idioma EN: detalle de servicio', textoDetalle(cadaUnoEn.personas[0].detalle[1]), 'Service 10%');
    let modeloEn = new CuentaModelo();
    modeloEn.crearParejo({ titulo: '', total: 30000, cantidad: 3, porcentajePropina: 0, nombres: [], nombreQueJunta: 'Ana', aliasQueJunta: 'ana.mp' });
    comprobar('Idioma EN: título por defecto traducido al crear', tituloVisibleDeCuenta(modeloEn.estado.cuenta), 'Split evenly');
    modeloEn.crearParejo({ titulo: '', total: 0, cantidad: 3, porcentajePropina: 0, nombres: [], nombreQueJunta: 'Ana', aliasQueJunta: '' });
    comprobar('Idioma EN: error de validación traducido', modeloEn.estado.mensajeError.indexOf('alias') !== -1, true);
    establecerIdioma('es');
    comprobar('Idioma: vuelve a español', obtenerIdioma(), 'es');
    comprobar('Idioma ES: el título por defecto se retraduce', tituloVisibleDeCuenta(modeloEn.estado.cuenta), 'Partes iguales');
    comprobar('Idioma ES: detalle compartido', textoDetalle(cadaUnoEn.personas[0].detalle[0]), 'Pizza (entre 2)');
    localStorage.removeItem('dividimos_v2');
    localStorage.removeItem('dividimos_idioma');
}

function main()
{
    probarIdioma();
    probarNumeros();
    probarRegalo();
    probarParejo();
    probarCadaUno();
    probarPagosYMensajes();
    probarRepartoSegunLoQueDijeron();
    probarQuienJunta();
    probarLecturaDeTickets();
    probarComprobantes();
    probarDireccionDelServidor();
    probarModeloConTicket(mostrarResultados);
}

window.onload = main;
