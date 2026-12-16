const CLAVE_ALMACEN = 'dividimos_v2';

function leerDelAlmacen()
{
    let texto = null;
    try
    {
        texto = localStorage.getItem(CLAVE_ALMACEN);
    }
    catch (error)
    {
        return null;
    }
    if (texto === null)
    {
        return null;
    }
    try
    {
        return JSON.parse(texto);
    }
    catch (error)
    {
        return null;
    }
}

function guardarEnAlmacen(datos)
{
    try
    {
        localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(datos));
        return true;
    }
    catch (error)
    {
        return false;
    }
}

function claveDeComprobante(indice)
{
    return CLAVE_ALMACEN + '_comprobante_' + indice;
}

function leerComprobante(indice)
{
    try
    {
        return localStorage.getItem(claveDeComprobante(indice)) || '';
    }
    catch (error)
    {
        return '';
    }
}

function guardarComprobante(indice, imagen)
{
    try
    {
        if (imagen)
        {
            localStorage.setItem(claveDeComprobante(indice), imagen);
        }
        else
        {
            localStorage.removeItem(claveDeComprobante(indice));
        }
        return true;
    }
    catch (error)
    {
        return false;
    }
}

class CuentaModelo extends EventTarget
{
    constructor()
    {
        super();
        this._pantalla = 'inicio';
        this._cuenta = null;
        this._quienJunta = { nombre: '', alias: '' };
        this._borrador = { items: [], totalTicket: 0, version: 0 };
        this._mensajeError = '';
        this._mensajeErrorClave = '';
        this._mensajeErrorParams = {};
        this._lectura = { enCurso: false, mensaje: '', mensajeClave: '', mensajeParams: {}, esError: false, puedeLeerEnCelular: false };
        this._comprobantes = [];
        const guardado = leerDelAlmacen();
        if (guardado !== null)
        {
            if (guardado.cuenta)
            {
                this._cuenta = guardado.cuenta;
                this._cargarComprobantes();
            }
            if (guardado.quienJunta)
            {
                this._quienJunta = guardado.quienJunta;
            }
        }
    }

    get estado()
    {
        const pagos = this._cuenta !== null ? calcularEstadoDePagos(this._cuenta.personas) : null;
        const estado = JSON.parse(JSON.stringify({
            pantalla: this._pantalla,
            cuenta: this._cuenta,
            pagos: pagos,
            quienJunta: this._quienJunta,
            borrador: this._borrador,
            lectura: this._lectura,
            mensajeError: this._mensajeError
        }));
        estado.comprobantes = this._comprobantes.slice();
        estado.idioma = obtenerIdioma();
        if (this._mensajeErrorClave !== '')
        {
            estado.mensajeError = traducir(this._mensajeErrorClave, this._mensajeErrorParams);
        }
        if (this._lectura.mensajeClave)
        {
            estado.lectura.mensaje = traducir(this._lectura.mensajeClave, this._lectura.mensajeParams || {});
        }
        return estado;
    }

    cambiarIdioma(idioma)
    {
        establecerIdioma(idioma);
        this.changed();
    }

    leerTicket(imagen)
    {
        this._empezarLectura(imagen, 'lectura.servidorInicio', leerTicketConServidor);
    }

    leerTicketEnCelular(imagen)
    {
        this._empezarLectura(imagen, 'lectura.celularInicio', leerTicketEnCelular);
    }

    _avisarAvance(mensaje)
    {
        if (!this._lectura.enCurso)
        {
            return;
        }
        this._lectura = { enCurso: true, mensaje: mensaje, mensajeClave: '', mensajeParams: {}, esError: false, puedeLeerEnCelular: false };
        this.changed();
    }

    _empezarLectura(imagen, claveMensaje, lector)
    {
        if (!imagen || this._lectura.enCurso)
        {
            return;
        }
        this._lectura = { enCurso: true, mensaje: '', mensajeClave: claveMensaje, mensajeParams: {}, esError: false, puedeLeerEnCelular: false };
        this.changed();
        lector(imagen, this._avisarAvance.bind(this))
            .then(this._alLeerTicket.bind(this))
            .catch(this._alFallarLectura.bind(this));
    }

    _alLeerTicket(resultado)
    {
        if (resultado.productos.length === 0)
        {
            this._lectura = { enCurso: false, mensaje: '', mensajeClave: 'lectura.sinProductos', mensajeParams: {}, esError: true, puedeLeerEnCelular: false };
            this.changed();
            return;
        }
        let claveMensaje = resultado.conIA ? 'lectura.encontreConIA' : 'lectura.encontreEnCelular';
        this._borrador = {
            items: convertirProductosEnItems(resultado.productos),
            totalTicket: resultado.total,
            version: this._borrador.version + 1
        };
        this._lectura = { enCurso: false, mensaje: '', mensajeClave: claveMensaje, mensajeParams: { n: resultado.productos.length }, esError: false, puedeLeerEnCelular: false };
        this.changed();
    }

    _alFallarLectura(error)
    {
        const puedeLeerEnCelular = error.puedeLeerEnCelular === true;
        let claveSufijo = puedeLeerEnCelular ? 'lectura.sufijoErrorCelular' : 'lectura.sufijoErrorManual';
        let mensaje = error.message + traducir(claveSufijo);
        this._lectura = { enCurso: false, mensaje: mensaje, mensajeClave: '', mensajeParams: {}, esError: true, puedeLeerEnCelular: puedeLeerEnCelular };
        this.changed();
    }

    changed()
    {
        this.dispatchEvent(new CustomEvent('changed'));
    }

    irA(pantalla)
    {
        if (pantalla === 'cadaUno')
        {
            despertarServidor();
        }
        if (this._pantalla !== pantalla || this._mensajeError !== '' || this._mensajeErrorClave !== '')
        {
            this._pantalla = pantalla;
            this._mensajeError = '';
            this._mensajeErrorClave = '';
            this._mensajeErrorParams = {};
            this.changed();
        }
    }

    limpiarError()
    {
        if (this._mensajeError !== '' || this._mensajeErrorClave !== '')
        {
            this._mensajeError = '';
            this._mensajeErrorClave = '';
            this._mensajeErrorParams = {};
            this.changed();
        }
    }

    seguirUltima()
    {
        if (this._cuenta !== null)
        {
            this.irA('resultado');
        }
    }

    repetirUltima()
    {
        if (this._cuenta === null)
        {
            return;
        }
        for (let i = 0; i < this._cuenta.personas.length; i++)
        {
            this._cuenta.personas[i].yaPuso = false;
        }
        this._borrarComprobantes();
        marcarAlQueJunta(this._cuenta.personas, this._cuenta.nombreQueJunta);
        this._cuenta.propinaCerrada = false;
        this._pantalla = 'resultado';
        this._mensajeError = '';
        this._guardar();
        this.changed();
    }

    alternarPago(indice)
    {
        if (this._cuenta === null || indice < 0 || indice >= this._cuenta.personas.length)
        {
            return;
        }
        const persona = this._cuenta.personas[indice];
        persona.yaPuso = !persona.yaPuso;
        this._guardar();
        this.changed();
    }

    adjuntarComprobante(indice, imagen)
    {
        if (this._cuenta === null || indice < 0 || indice >= this._cuenta.personas.length || !imagen)
        {
            return;
        }
        if (!guardarComprobante(indice, imagen))
        {
            this._mostrarErrorClave('error.comprobanteSinLugar');
            return;
        }
        this._comprobantes[indice] = imagen;
        this._cuenta.personas[indice].yaPuso = true;
        this._guardar();
        this._mensajeError = '';
        this._mensajeErrorClave = '';
        this._mensajeErrorParams = {};
        this.changed();
    }

    quitarComprobante(indice)
    {
        if (this._cuenta === null || indice < 0 || indice >= this._cuenta.personas.length)
        {
            return;
        }
        if (this._comprobantes[indice])
        {
            guardarComprobante(indice, '');
            this._comprobantes[indice] = '';
            this.changed();
        }
    }

    _cargarComprobantes()
    {
        let habiaAdentro = false;
        this._comprobantes = [];
        for (let i = 0; i < this._cuenta.personas.length; i++)
        {
            const persona = this._cuenta.personas[i];
            if (persona.comprobante)
            {
                guardarComprobante(i, persona.comprobante);
                habiaAdentro = true;
            }
            delete persona.comprobante;
            this._comprobantes.push(leerComprobante(i));
        }
        if (habiaAdentro)
        {
            this._guardar();
        }
    }

    _borrarComprobantes()
    {
        for (let i = 0; i < this._comprobantes.length; i++)
        {
            guardarComprobante(i, '');
        }
        this._comprobantes = [];
    }

    cerrarPropina()
    {
        if (this._cuenta !== null && !this._cuenta.propinaCerrada)
        {
            this._cuenta.propinaCerrada = true;
            this._guardar();
            this.changed();
        }
    }

    crearRegalo(datos)
    {
        let error = this._validarQuienJunta(datos);
        if (error === '' && datos.nombres.length === 0)
        {
            error = 'error.regaloNombres';
        }
        if (error === '' && datos.usaCuotaFija && datos.cuotaPorPersona <= 0)
        {
            error = 'error.regaloCuota';
        }
        if (error === '' && !datos.usaCuotaFija && datos.montoRegalo <= 0)
        {
            error = 'error.regaloMonto';
        }
        if (error !== '')
        {
            this._mostrarErrorClave(error);
            return;
        }
        const calculo = calcularRegalo(datos);
        this._abrirCuenta({
            modo: 'regalo',
            titulo: datos.titulo || '',
            nombreQueJunta: datos.nombreQueJunta,
            aliasQueJunta: datos.aliasQueJunta,
            nombreQueCompra: datos.nombreQueCompra,
            montoRegalo: datos.usaCuotaFija ? calculo.total : datos.montoRegalo,
            cuota: calculo.cuota,
            total: calculo.total,
            sobrante: calculo.sobrante,
            nota: '',
            notaClave: '',
            notaParams: {},
            personas: calculo.personas,
            propinaCerrada: false
        });
    }

    crearParejo(datos)
    {
        let error = this._validarQuienJunta(datos);
        if (error === '' && datos.total <= 0)
        {
            error = 'error.parejoTotal';
        }
        if (error === '' && datos.nombres.length === 0 && datos.cantidad < 1)
        {
            error = 'error.parejoCantidad';
        }
        if (error === '' && datos.porcentajePropina < 0)
        {
            error = 'error.parejoPropina';
        }
        if (error !== '')
        {
            this._mostrarErrorClave(error);
            return;
        }
        if (datos.nombres.length === 0)
        {
            datos.nombres = [datos.nombreQueJunta];
            for (let i = 1; i < datos.cantidad; i++)
            {
                datos.nombres.push(traducir('comun.personaGenerica', { n: i + 1 }));
            }
        }
        const calculo = calcularParejo(datos);
        let notaClave = '';
        let notaParams = {};
        if (datos.porcentajePropina > 0)
        {
            notaClave = 'nota.parejoPropina';
            notaParams = { total: formatearPesos(datos.total), porcentaje: datos.porcentajePropina };
        }
        this._abrirCuenta({
            modo: 'parejo',
            titulo: datos.titulo || '',
            nombreQueJunta: datos.nombreQueJunta,
            aliasQueJunta: datos.aliasQueJunta,
            nombreQueCompra: '',
            montoRegalo: 0,
            cuota: calculo.cuota,
            total: calculo.total,
            sobrante: calculo.sobrante,
            nota: '',
            notaClave: notaClave,
            notaParams: notaParams,
            personas: calculo.personas,
            propinaCerrada: false
        });
    }

    crearCadaUno(datos)
    {
        let error = this._validarQuienJunta(datos);
        let errorParams = {};
        const sinDuenio = buscarItemsSinDuenio(datos.items);
        if (error === '' && datos.items.length === 0)
        {
            error = 'error.cadaUnoSinItems';
        }
        if (error === '' && datos.personas.length === 0)
        {
            error = 'error.cadaUnoSinPersonas';
        }
        if (error === '' && sinDuenio.length > 0)
        {
            error = 'error.cadaUnoSinDuenio';
            errorParams = { n: sinDuenio.length };
        }
        if (error !== '')
        {
            this._mostrarErrorClave(error, errorParams);
            return;
        }
        const nombres = [];
        for (let i = 0; i < datos.personas.length; i++)
        {
            nombres.push(datos.personas[i].nombre.trim() || traducir('comun.personaGenerica', { n: i + 1 }));
        }
        const calculo = calcularCadaUno({
            items: datos.items,
            nombres: nombres,
            porcentajeServicio: datos.porcentajeServicio
        });
        let notaClave = '';
        let notaParams = {};
        if (datos.totalTicket > 0 && Math.abs(calculo.sumaItems - datos.totalTicket) >= 1)
        {
            notaClave = 'nota.ticketNoCuadra';
            notaParams = { suma: formatearPesos(calculo.sumaItems), total: formatearPesos(datos.totalTicket) };
        }
        this._abrirCuenta({
            modo: 'cadaUno',
            titulo: datos.titulo || '',
            nombreQueJunta: datos.nombreQueJunta,
            aliasQueJunta: datos.aliasQueJunta,
            nombreQueCompra: '',
            montoRegalo: 0,
            cuota: 0,
            total: calculo.total,
            sobrante: 0,
            nota: '',
            notaClave: notaClave,
            notaParams: notaParams,
            personas: calculo.personas,
            propinaCerrada: false
        });
    }

    repartirSegunLoQueDijeron(datos)
    {
        let personasQueDijeron = 0;
        for (let i = 0; i < datos.personas.length; i++)
        {
            if (datos.personas[i].dijo.trim() !== '')
            {
                personasQueDijeron = personasQueDijeron + 1;
            }
        }
        if (datos.items.length === 0)
        {
            this._mostrarErrorClave('error.repartirSinItems');
            return;
        }
        if (personasQueDijeron === 0)
        {
            this._mostrarErrorClave('error.repartirSinDecir');
            return;
        }
        const asignaciones = repartirSegunLoQueDijeron(datos.items, datos.personas);
        let sinReconocer = 0;
        for (let i = 0; i < datos.items.length; i++)
        {
            datos.items[i].personas = asignaciones[i];
            if (asignaciones[i].length === 0)
            {
                sinReconocer = sinReconocer + 1;
            }
        }
        this._borrador = {
            items: datos.items,
            totalTicket: datos.totalTicket,
            version: this._borrador.version + 1
        };
        this._mensajeError = '';
        this._mensajeErrorClave = '';
        this._mensajeErrorParams = {};
        if (sinReconocer > 0)
        {
            this._mensajeErrorClave = 'error.repartirQuedaron';
            this._mensajeErrorParams = { n: sinReconocer };
        }
        this.changed();
    }

    _validarQuienJunta(datos)
    {
        if (datos.nombreQueJunta.trim() === '')
        {
            return 'error.nombreQuienJunta';
        }
        if (datos.aliasQueJunta.trim() === '')
        {
            return 'error.aliasQuienJunta';
        }
        return '';
    }

    _abrirCuenta(cuenta)
    {
        marcarAlQueJunta(cuenta.personas, cuenta.nombreQueJunta);
        this._borrarComprobantes();
        this._cuenta = cuenta;
        this._quienJunta = { nombre: cuenta.nombreQueJunta, alias: cuenta.aliasQueJunta };
        this._pantalla = 'resultado';
        this._mensajeError = '';
        this._mensajeErrorClave = '';
        this._mensajeErrorParams = {};
        this._guardar();
        this.changed();
    }

    _mostrarError(texto)
    {
        this._mensajeError = texto;
        this._mensajeErrorClave = '';
        this._mensajeErrorParams = {};
        this.changed();
    }

    _mostrarErrorClave(clave, parametros)
    {
        this._mensajeErrorClave = clave;
        this._mensajeErrorParams = parametros || {};
        this._mensajeError = '';
        this.changed();
    }

    _guardar()
    {
        return guardarEnAlmacen({ cuenta: this._cuenta, quienJunta: this._quienJunta });
    }
}
