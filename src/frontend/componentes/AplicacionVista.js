class AplicacionVista extends HTMLElement
{
    constructor()
    {
        super();
        this._pantallaActual = '';
        this._encabezado = crearElemento('header', 'encabezado');
        this._textosEncabezado = crearElemento('div', 'encabezado-textos');
        this._tituloApp = crearElemento('h1', null, traducir('app.marca'));
        this._esloganApp = crearElemento('p', null, traducir('app.eslogan'));
        this._textosEncabezado.appendChild(this._tituloApp);
        this._textosEncabezado.appendChild(this._esloganApp);
        this._marcaEncabezado = crearElemento('div', 'encabezado-marca');
        this._logoApp = crearElemento('img', 'logo-app');
        this._logoApp.src = 'imagenes/logo.png';
        this._logoApp.alt = '';
        this._marcaEncabezado.appendChild(this._logoApp);
        this._marcaEncabezado.appendChild(this._textosEncabezado);
        this._botonIdioma = crearBoton('', 'boton-idioma');
        this._encabezado.appendChild(this._marcaEncabezado);
        this._encabezado.appendChild(this._botonIdioma);
        this._zonaError = crearElemento('div', 'zona-error');
        this._textoError = crearElemento('p', null, '');
        this._botonEntendido = crearBoton(traducir('comun.entendido'), 'boton-chico');
        this.aplicarTextos();
        this._zonaError.appendChild(this._textoError);
        this._zonaError.appendChild(this._botonEntendido);
        this._contenido = crearElemento('main', 'contenido');
        this._inicio = new InicioVista();
        this._regalo = new RegaloVista();
        this._parejo = new ParejoVista();
        this._cadaUno = new CadaUnoVista();
        this._resultado = new ResultadoVista();
        this._pantallas = {
            inicio: this._inicio,
            regalo: this._regalo,
            parejo: this._parejo,
            cadaUno: this._cadaUno,
            resultado: this._resultado
        };
        this._contenido.appendChild(this._zonaError);
        this._contenido.appendChild(this._inicio);
        this._contenido.appendChild(this._regalo);
        this._contenido.appendChild(this._parejo);
        this._contenido.appendChild(this._cadaUno);
        this._contenido.appendChild(this._resultado);
        this.appendChild(this._encabezado);
        this.appendChild(this._contenido);
    }

    connectedCallback()
    {
        this._botonEntendido.onclick = this._onEntendido.bind(this);
        this._botonIdioma.onclick = this._onIdioma.bind(this);
    }

    disconnectedCallback()
    {
        this._botonEntendido.onclick = null;
        this._botonIdioma.onclick = null;
    }

    aplicarTextos()
    {
        this._tituloApp.innerText = traducir('app.marca');
        this._esloganApp.innerText = traducir('app.eslogan');
        this._botonEntendido.innerText = traducir('comun.entendido');
        document.title = traducir('app.titulo');
        document.documentElement.lang = obtenerIdioma() === 'en' ? 'en' : 'es-AR';
        this._botonIdioma.innerText = obtenerIdioma() === 'en' ? 'Español' : 'English';
        this._botonIdioma.setAttribute('aria-label', traducir('app.cambiarIdioma'));
        this._botonIdioma.title = traducir('app.cambiarIdioma');
    }

    _onIdioma()
    {
        let destino = obtenerIdioma() === 'en' ? 'es' : 'en';
        this.dispatchEvent(new CustomEvent('request', { detail: { accion: 'cambiarIdioma', idioma: destino }, bubbles: true }));
    }

    get datosRegalo()
    {
        return this._regalo.valor;
    }

    get datosParejo()
    {
        return this._parejo.valor;
    }

    get datosCadaUno()
    {
        return this._cadaUno.valor;
    }

    get imagenTicket()
    {
        return this._cadaUno.imagenTicket;
    }

    get indiceSeleccionado()
    {
        return this._resultado.indiceSeleccionado;
    }

    get comprobanteSeleccionado()
    {
        return this._resultado.comprobanteSeleccionado;
    }

    mostrar(estado)
    {
        this.aplicarTextos();
        this._inicio.aplicarTextos();
        this._regalo.aplicarTextos();
        this._parejo.aplicarTextos();
        this._cadaUno.aplicarTextos();
        this._resultado.aplicarTextos();
        let nombres = Object.keys(this._pantallas);
        for (let i = 0; i < nombres.length; i++)
        {
            mostrarNodo(this._pantallas[nombres[i]], nombres[i] === estado.pantalla);
        }
        this._inicio.mostrar(estado);
        this._regalo.mostrar(estado);
        this._parejo.mostrar(estado);
        this._cadaUno.mostrar(estado);
        this._resultado.mostrar(estado);
        this._textoError.innerText = estado.mensajeError;
        mostrarNodo(this._zonaError, estado.mensajeError !== '');
        if (estado.pantalla !== this._pantallaActual)
        {
            this._pantallaActual = estado.pantalla;
            window.scrollTo(0, 0);
        }
        else if (estado.mensajeError !== '')
        {
            this._zonaError.scrollIntoView({ block: 'center' });
        }
    }

    _onEntendido()
    {
        this.dispatchEvent(new CustomEvent('request', { detail: 'limpiarError', bubbles: true }));
    }
}

customElements.define('divisor-aplicacion', AplicacionVista);
