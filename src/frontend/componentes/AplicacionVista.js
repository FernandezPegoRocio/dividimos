class AplicacionVista extends HTMLElement
{
    constructor()
    {
        super();
        this._pantallaActual = '';
        this._encabezado = crearElemento('header', 'encabezado');
        this._encabezado.appendChild(crearElemento('h1', null, 'Divisor de Gastos'));
        this._encabezado.appendChild(crearElemento('p', null, 'Cuentas claras, alias a la vista.'));
        this._zonaError = crearElemento('div', 'zona-error');
        this._textoError = crearElemento('p', null, '');
        this._botonEntendido = crearBoton('Entendido', 'boton-chico');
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
    }

    disconnectedCallback()
    {
        this._botonEntendido.onclick = null;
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
