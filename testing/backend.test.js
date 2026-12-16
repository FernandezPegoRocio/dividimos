const prueba = require('node:test');
const assert = require('node:assert/strict');
const validaciones = require('../src/backend/servicios/Validaciones.js');
const lectores = require('../src/backend/servicios/LectorDeTickets.js');
const limitadores = require('../src/backend/servicios/Limitador.js');
const servidores = require('../src/backend/servidor.js');

const FOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';

function respuestaDeOpenAI(contenido)
{
    return {
        ok: true,
        status: 200,
        json: function ()
        {
            return Promise.resolve({ choices: [{ message: { content: JSON.stringify(contenido) } }] });
        }
    };
}

function crearLectorFalso(contenido)
{
    let registro = { pedidos: [] };
    registro.lector = new lectores.LectorDeTickets({
        clave: 'clave-de-prueba',
        pedirPorRed: function (direccion, opciones)
        {
            registro.pedidos.push({ direccion: direccion, opciones: opciones });
            return Promise.resolve(respuestaDeOpenAI(contenido));
        }
    });
    return registro;
}

function levantar(configuracion)
{
    let servidor = servidores.crearServidor(configuracion);
    return new Promise(function (resolver)
    {
        servidor.listen(0, '127.0.0.1', function ()
        {
            resolver({ servidor: servidor, base: 'http://127.0.0.1:' + servidor.address().port });
        });
    });
}

function pedir(base, ruta, cuerpo, cabeceras)
{
    let todas = Object.assign({ 'Content-Type': 'application/json' }, cabeceras || {});
    return fetch(base + ruta, { method: 'POST', headers: todas, body: JSON.stringify(cuerpo) })
        .then(function (respuesta)
        {
            return respuesta.json().then(function (datos)
            {
                return { codigo: respuesta.status, datos: datos, cabeceras: respuesta.headers };
            });
        });
}

prueba.describe('Validaciones', function ()
{
    prueba.it('entiende precios argentinos', function ()
    {
        assert.equal(validaciones.convertirPrecio('$4.500,50'), 4500.5);
        assert.equal(validaciones.convertirPrecio('12.500'), 12500);
        assert.equal(validaciones.convertirPrecio(3000), 3000);
        assert.ok(isNaN(validaciones.convertirPrecio('')));
    });

    prueba.it('rechaza lo que no es una foto', function ()
    {
        assert.throws(function () { validaciones.validarPedidoDeTicket({}); }, /Falta la foto/);
        assert.throws(function () { validaciones.validarPedidoDeTicket({ imagen: 'hola' }); }, /no parece una foto/);
        assert.throws(function () { validaciones.validarPedidoDeTicket([]); }, /objeto JSON/);
        assert.equal(validaciones.validarPedidoDeTicket({ imagen: FOTO }), FOTO);
    });

    prueba.it('rechaza una foto muy pesada con 413', function ()
    {
        let pesada = 'data:image/jpeg;base64,' + 'A'.repeat(validaciones.TAMANIO_MAXIMO_IMAGEN);
        assert.throws(function () { validaciones.validarPedidoDeTicket({ imagen: pesada }); }, function (error)
        {
            return error.codigo === 413;
        });
    });

    prueba.it('abre la cantidad en una unidad por renglón', function ()
    {
        let ticket = validaciones.normalizarTicket({
            productos: [{ nombre: 'Pinta IPA', cantidad: 3, precioUnitario: 4500 }, { nombre: 'Papas', cantidad: 1, precio: '6.000' }],
            total: '19.500'
        });
        assert.equal(ticket.productos.length, 4);
        assert.deepEqual(ticket.productos[2], { nombre: 'Pinta IPA', precio: 4500 });
        assert.deepEqual(ticket.productos[3], { nombre: 'Papas', precio: 6000 });
        assert.equal(ticket.total, 19500);
    });

    prueba.it('calcula el unitario cuando solo viene el importe del renglón', function ()
    {
        let ticket = validaciones.normalizarTicket({ productos: [{ nombre: 'Empanada', cantidad: 4, precio: 8000 }], total: 0 });
        assert.equal(ticket.productos.length, 4);
        assert.equal(ticket.productos[0].precio, 2000);
    });

    prueba.it('descarta renglones sin precio y nombres vacíos', function ()
    {
        let ticket = validaciones.normalizarTicket({ productos: [{ nombre: 'Gracias por su visita' }, { nombre: '', precioUnitario: 1500 }, null], total: 'nada' });
        assert.deepEqual(ticket.productos, [{ nombre: 'Producto', precio: 1500 }]);
        assert.equal(ticket.total, 0);
    });

    prueba.it('un producto por peso es un solo renglón', function ()
    {
        let ticket = validaciones.normalizarTicket({ productos: [{ nombre: 'Lechuga', cantidad: 0.624, precioUnitario: 2699 }, { nombre: 'Lechuga', cantidad: '0,674', precio: '1.819,13' }] });
        assert.deepEqual(ticket.productos, [{ nombre: 'Lechuga', precio: 1684.18 }, { nombre: 'Lechuga', precio: 1819.13 }]);
    });

    prueba.it('el ticket del supermercado suma lo que se pagó', function ()
    {
        let ticket = validaciones.normalizarTicket({
            productos: [
                { nombre: 'Chocolate Águila 70% 130 g', cantidad: 2, precioUnitario: 7074 },
                { nombre: 'Ñoquis de papa La Molisana 500 g', cantidad: 3, precioUnitario: 3893.5 },
                { nombre: 'Postre Mantecol 404 g', cantidad: 2, precioUnitario: 6753.5 },
                { nombre: 'Café en saquitos Cuisine & Co', cantidad: 2, precioUnitario: 3503.5 },
                { nombre: 'Lechuga capuchina', cantidad: 0.624, precioUnitario: 2699 },
                { nombre: 'Lechuga capuchina', cantidad: 1, precioUnitario: 1819.13 },
                { nombre: 'Lomo de atún Cuisine', cantidad: 4, precioUnitario: 2853.5 },
                { nombre: 'Sanitizante Fresia', cantidad: 1, precioUnitario: 1423.5 },
                { nombre: 'Arvejas Inalpa 300 g', cantidad: 4, precioUnitario: 481 },
                { nombre: 'Pringles queso 109 g', cantidad: 1, precioUnitario: 3095 },
                { nombre: 'Barra Integra avena', cantidad: 4, precioUnitario: 567 },
                { nombre: 'Barra proteica Integra', cantidad: 2, precioUnitario: 777 }
            ],
            total: '71.524,31'
        });
        let suma = 0;
        for (let i = 0; i < ticket.productos.length; i++)
        {
            suma = suma + ticket.productos[i].precio;
        }
        assert.equal(ticket.productos.length, 27);
        assert.equal(Math.round(suma * 100) / 100, 71524.31);
        assert.equal(ticket.total, 71524.31);
    });

    prueba.it('junta en un renglón las cantidades muy grandes', function ()
    {
        let ticket = validaciones.normalizarTicket({ productos: [{ nombre: 'Servilleta', cantidad: 50, precioUnitario: 10 }] });
        assert.deepEqual(ticket.productos, [{ nombre: 'Servilleta x 50', precio: 500 }]);
    });

    prueba.it('avisa si la IA no mandó la lista', function ()
    {
        assert.throws(function () { validaciones.normalizarTicket({ items: [] }); }, function (error)
        {
            return error.codigo === 502;
        });
    });
});

prueba.describe('LectorDeTickets', function ()
{
    prueba.it('manda el pedido con los nombres de la API de OpenAI', function ()
    {
        let falso = crearLectorFalso({ productos: [{ nombre: 'Flan', cantidad: 1, precioUnitario: 3500 }], total: 3500 });
        return falso.lector.leer(FOTO).then(function (ticket)
        {
            let pedido = falso.pedidos[0];
            let cuerpo = JSON.parse(pedido.opciones.body);
            assert.equal(pedido.direccion, 'https://api.openai.com/v1/chat/completions');
            assert.equal(pedido.opciones.method, 'POST');
            assert.equal(pedido.opciones.headers.Authorization, 'Bearer clave-de-prueba');
            assert.equal(cuerpo.model, 'gpt-4o-mini');
            assert.deepEqual(cuerpo.response_format, { type: 'json_object' });
            assert.equal(cuerpo.messages[1].content[1].image_url.url, FOTO);
            assert.deepEqual(ticket, { productos: [{ nombre: 'Flan', precio: 3500 }], total: 3500 });
        });
    });

    prueba.it('con NVIDIA usa su dirección y su modelo, sin response_format', function ()
    {
        let pedidos = [];
        let lector = new lectores.LectorDeTickets({
            proveedor: 'nvidia',
            clave: 'clave-nvidia',
            pedirPorRed: function (direccion, opciones)
            {
                pedidos.push({ direccion: direccion, opciones: opciones });
                return Promise.resolve(respuestaDeOpenAI({ productos: [{ nombre: 'Café', cantidad: 2, precioUnitario: 2000 }], total: 4000 }));
            }
        });
        return lector.leer(FOTO).then(function (ticket)
        {
            let cuerpo = JSON.parse(pedidos[0].opciones.body);
            assert.equal(pedidos[0].direccion, 'https://integrate.api.nvidia.com/v1/chat/completions');
            assert.equal(pedidos[0].opciones.headers.Authorization, 'Bearer clave-nvidia');
            assert.equal(cuerpo.model, 'nvidia/nemotron-3.5-super-vl-120b-a12b');
            assert.equal(cuerpo.response_format, undefined);
            assert.equal(cuerpo.messages[1].content[1].image_url.url, FOTO);
            assert.equal(ticket.productos.length, 2);
        });
    });

    prueba.it('entiende el JSON aunque venga dentro de un bloque de texto', function ()
    {
        let lector = new lectores.LectorDeTickets({
            proveedor: 'nvidia',
            clave: 'x',
            pedirPorRed: function ()
            {
                return Promise.resolve({
                    ok: true,
                    json: function ()
                    {
                        return Promise.resolve({ choices: [{ message: { content: 'Acá está:\n```json\n{"productos": [{"nombre": "Flan", "cantidad": 1, "precioUnitario": 3500}], "total": 3500}\n```' } }] });
                    }
                });
            }
        });
        return lector.leer(FOTO).then(function (ticket)
        {
            assert.deepEqual(ticket, { productos: [{ nombre: 'Flan', precio: 3500 }], total: 3500 });
        });
    });

    prueba.it('avisa si el proveedor no existe', function ()
    {
        assert.throws(function ()
        {
            return new lectores.LectorDeTickets({ proveedor: 'otra', clave: 'x' });
        }, /proveedor de IA/);
    });

    prueba.it('sin clave de NVIDIA lo dice', function ()
    {
        let lector = new lectores.LectorDeTickets({ proveedor: 'nvidia', clave: '' });
        return assert.rejects(lector.leer(FOTO), /clave de NVIDIA/);
    });

    prueba.it('lee la configuración de las dos IA desde el entorno', function ()
    {
        assert.deepEqual(servidores.leerConfiguracionDeIA({ OPENAI_API_KEY: 'o', OPENAI_MODELO: 'gpt-4o', NVIDIA_API_KEY: 'n' }), {
            openai: { clave: 'o', modelo: 'gpt-4o' },
            nvidia: { clave: 'n', modelo: '' }
        });
    });

    prueba.it('falla con 502 si no hay clave', function ()
    {
        let lector = new lectores.LectorDeTickets({ clave: '' });
        return assert.rejects(lector.leer(FOTO), function (error)
        {
            return error.codigo === 502 && /clave/.test(error.message);
        });
    });

    prueba.it('falla con 502 si OpenAI responde con error', function ()
    {
        let lector = new lectores.LectorDeTickets({
            clave: 'x',
            pedirPorRed: function ()
            {
                return Promise.resolve({ ok: false, status: 401 });
            }
        });
        return assert.rejects(lector.leer(FOTO), /401/);
    });

    prueba.it('falla con 502 si no hay conexión', function ()
    {
        let lector = new lectores.LectorDeTickets({
            clave: 'x',
            pedirPorRed: function ()
            {
                return Promise.reject(new Error('sin red'));
            }
        });
        return assert.rejects(lector.leer(FOTO), /No me pude conectar/);
    });

    prueba.it('falla con 502 si la IA no devuelve JSON', function ()
    {
        let lector = new lectores.LectorDeTickets({
            clave: 'x',
            pedirPorRed: function ()
            {
                return Promise.resolve({
                    ok: true,
                    json: function ()
                    {
                        return Promise.resolve({ choices: [{ message: { content: 'no sé leer' } }] });
                    }
                });
            }
        });
        return assert.rejects(lector.leer(FOTO), /JSON válido/);
    });
});

prueba.describe('LimitadorDePedidos', function ()
{
    prueba.it('corta al pasar el máximo y libera al minuto', function ()
    {
        let ahora = 0;
        let limitador = new limitadores.LimitadorDePedidos(2, 60000, function ()
        {
            return ahora;
        });
        assert.equal(limitador.permitir('a'), true);
        assert.equal(limitador.permitir('a'), true);
        assert.equal(limitador.permitir('a'), false);
        assert.equal(limitador.permitir('b'), true);
        ahora = 60001;
        assert.equal(limitador.permitir('a'), true);
    });
});

prueba.describe('Servidor RPC', function ()
{
    prueba.it('lee los orígenes permitidos', function ()
    {
        assert.deepEqual(servidores.leerOrigenes(' https://a.github.io , http://localhost:5500 '), ['https://a.github.io', 'http://localhost:5500']);
        assert.deepEqual(servidores.leerOrigenes(undefined), ['*']);
    });

    prueba.it('responde el estado', function ()
    {
        return levantar({ lector: crearLectorFalso({}).lector, pedidosPorMinuto: 5 }).then(function (arranque)
        {
            return pedir(arranque.base, '/api/estado', {}).then(function (resultado)
            {
                arranque.servidor.close();
                assert.equal(resultado.codigo, 200);
                assert.equal(resultado.datos.estado, 'ok');
            });
        });
    });

    prueba.it('lee un ticket de punta a punta', function ()
    {
        let falso = crearLectorFalso({ productos: [{ nombre: 'Pinta', cantidad: 2, precioUnitario: 4500 }], total: 9000 });
        return levantar({ lector: falso.lector, pedidosPorMinuto: 5 }).then(function (arranque)
        {
            return pedir(arranque.base, '/api/leerTicket', { imagen: FOTO }).then(function (resultado)
            {
                arranque.servidor.close();
                assert.equal(resultado.codigo, 200);
                assert.equal(resultado.datos.productos.length, 2);
                assert.equal(resultado.datos.total, 9000);
            });
        });
    });

    prueba.it('devuelve 400 con un mensaje si falta la foto', function ()
    {
        return levantar({ lector: crearLectorFalso({}).lector, pedidosPorMinuto: 5 }).then(function (arranque)
        {
            return pedir(arranque.base, '/api/leerTicket', {}).then(function (resultado)
            {
                arranque.servidor.close();
                assert.equal(resultado.codigo, 400);
                assert.equal(resultado.datos.error, 'Falta la foto del ticket.');
                assert.equal(resultado.datos.codigo, 'FALTA_FOTO');
            });
        });
    });

    prueba.it('devuelve 502 si falta la clave', function ()
    {
        return levantar({ clave: '', pedidosPorMinuto: 5 }).then(function (arranque)
        {
            return pedir(arranque.base, '/api/leerTicket', { imagen: FOTO }).then(function (resultado)
            {
                arranque.servidor.close();
                assert.equal(resultado.codigo, 502);
                assert.match(resultado.datos.error, /clave de OpenAI/);
                assert.equal(resultado.datos.codigo, 'IA_SIN_CLAVE');
                assert.equal(resultado.datos.datos.proveedor, 'OpenAI');
            });
        });
    });

    prueba.it('devuelve 429 al pasar el límite de pedidos', function ()
    {
        let falso = crearLectorFalso({ productos: [], total: 0 });
        return levantar({ lector: falso.lector, pedidosPorMinuto: 1 }).then(function (arranque)
        {
            return pedir(arranque.base, '/api/leerTicket', { imagen: FOTO })
                .then(function ()
                {
                    return pedir(arranque.base, '/api/leerTicket', { imagen: FOTO });
                })
                .then(function (resultado)
                {
                    arranque.servidor.close();
                    assert.equal(resultado.codigo, 429);
                    assert.equal(falso.pedidos.length, 1);
                });
        });
    });

    prueba.it('solo atiende al origen permitido', function ()
    {
        let configuracion = { lector: crearLectorFalso({}).lector, pedidosPorMinuto: 5, origenes: 'https://equipo.github.io' };
        return levantar(configuracion).then(function (arranque)
        {
            return pedir(arranque.base, '/api/estado', {}, { Origin: 'https://equipo.github.io' })
                .then(function (permitido)
                {
                    assert.equal(permitido.codigo, 200);
                    assert.equal(permitido.cabeceras.get('access-control-allow-origin'), 'https://equipo.github.io');
                    return pedir(arranque.base, '/api/estado', {}, { Origin: 'https://otro-sitio.com' });
                })
                .then(function (rechazado)
                {
                    arranque.servidor.close();
                    assert.equal(rechazado.codigo, 403);
                });
        });
    });

    prueba.it('devuelve 404 si la función no existe y 400 si el JSON está roto', function ()
    {
        return levantar({ lector: crearLectorFalso({}).lector, pedidosPorMinuto: 5 }).then(function (arranque)
        {
            return pedir(arranque.base, '/api/borrarTodo', {})
                .then(function (inexistente)
                {
                    assert.equal(inexistente.codigo, 404);
                    return fetch(arranque.base + '/api/leerTicket', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{roto' });
                })
                .then(function (respuesta)
                {
                    arranque.servidor.close();
                    assert.equal(respuesta.status, 400);
                });
        });
    });
});

function lectorQueResponde(nombre, registro, resultado)
{
    return {
        leer: function ()
        {
            registro.push(nombre);
            return resultado();
        }
    };
}

function errorSinClave(nombre)
{
    let error = new lectores.ErrorDelAsistente('El servidor no tiene configurada la clave de ' + nombre + '.');
    error.faltaClave = true;
    return error;
}

prueba.describe('LectorConRespaldo', function ()
{
    let ticket = { productos: [{ nombre: 'Flan', precio: 3500 }], total: 3500 };

    prueba.it('si OpenAI lee bien, no usa NVIDIA', function ()
    {
        let llamadas = [];
        let lector = new lectores.LectorConRespaldo(
            lectorQueResponde('openai', llamadas, function () { return Promise.resolve(ticket); }),
            lectorQueResponde('nvidia', llamadas, function () { return Promise.resolve(ticket); })
        );
        return lector.leer(FOTO).then(function ()
        {
            assert.deepEqual(llamadas, ['openai']);
        });
    });

    prueba.it('si OpenAI falla, lee con NVIDIA', function ()
    {
        let llamadas = [];
        let lector = new lectores.LectorConRespaldo(
            lectorQueResponde('openai', llamadas, function () { return Promise.reject(new lectores.ErrorDelAsistente('La IA respondió con un error (429).')); }),
            lectorQueResponde('nvidia', llamadas, function () { return Promise.resolve(ticket); })
        );
        return lector.leer(FOTO).then(function (leido)
        {
            assert.deepEqual(llamadas, ['openai', 'nvidia']);
            assert.deepEqual(leido, ticket);
        });
    });

    prueba.it('si OpenAI no tiene clave, lee con NVIDIA', function ()
    {
        let llamadas = [];
        let lector = new lectores.LectorConRespaldo(
            lectorQueResponde('openai', llamadas, function () { return Promise.reject(errorSinClave('OpenAI')); }),
            lectorQueResponde('nvidia', llamadas, function () { return Promise.resolve(ticket); })
        );
        return lector.leer(FOTO).then(function (leido)
        {
            assert.deepEqual(leido, ticket);
        });
    });

    prueba.it('si fallan las dos, avisa el error de NVIDIA', function ()
    {
        let lector = new lectores.LectorConRespaldo(
            lectorQueResponde('openai', [], function () { return Promise.reject(new lectores.ErrorDelAsistente('La IA respondió con un error (429).')); }),
            lectorQueResponde('nvidia', [], function () { return Promise.reject(new lectores.ErrorDelAsistente('La IA respondió con un error (503).')); })
        );
        return assert.rejects(lector.leer(FOTO), /503/);
    });

    prueba.it('si NVIDIA no tiene clave, avisa el error de OpenAI', function ()
    {
        let lector = new lectores.LectorConRespaldo(
            lectorQueResponde('openai', [], function () { return Promise.reject(new lectores.ErrorDelAsistente('La IA respondió con un error (429).')); }),
            lectorQueResponde('nvidia', [], function () { return Promise.reject(errorSinClave('NVIDIA')); })
        );
        return assert.rejects(lector.leer(FOTO), /429/);
    });

    prueba.it('el servidor arma OpenAI primero y NVIDIA de respaldo', function ()
    {
        let lector = servidores.crearLectorDeIA({ openai: { clave: '' }, nvidia: { clave: '' } });
        return assert.rejects(lector.leer(FOTO), /clave de OpenAI/);
    });
});
