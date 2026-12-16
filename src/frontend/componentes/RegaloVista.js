class RegaloVista extends HTMLElement
{
    constructor()
    {
        super();
        this._titulo = crearElemento('h2', null, traducir('regalo.titulo'));
        this._nombreCuenta = crearCampo(traducir('regalo.paraQue'), 'texto', traducir('regalo.paraQueEjemplo'));
        this._tipoMonto = crearElemento('label', 'campo');
        this._tipoMontoTitulo = crearElemento('span', 'campo-titulo', traducir('regalo.queSabes'));
        this._tipoMonto.appendChild(this._tipoMontoTitulo);
        this._selectorTipo = document.createElement('select');
        this._opcionTotal = this._crearOpcion('total', 'regalo.opcionTotal');
        this._opcionCuota = this._crearOpcion('cuota', 'regalo.opcionCuota');
        this._selectorTipo.appendChild(this._opcionTotal);
        this._selectorTipo.appendChild(this._opcionCuota);
        this._tipoMonto.appendChild(this._selectorTipo);
        this._monto = crearCampo(traducir('regalo.opcionTotal'), 'numero', traducir('regalo.montoEjemploTotal'));
        this._nombres = crearCampo(traducir('regalo.nombres'), 'textarea', traducir('regalo.nombresEjemplo'));
        this._quienJunta = crearCamposQuienJunta();
        this._quienCompra = crearCampo(traducir('regalo.quienCompra'), 'texto', traducir('regalo.quienCompraEjemplo'));
        this._nota = crearElemento('p', 'nota', traducir('regalo.nota'));
        this._botonera = crearBotonera(traducir('comun.volver'), traducir('comun.calcular'));
        this.appendChild(this._titulo);
        this.appendChild(this._nombreCuenta.contenedor);
        this.appendChild(this._tipoMonto);
        this.appendChild(this._monto.contenedor);
        this.appendChild(this._nombres.contenedor);
        this.appendChild(this._quienJunta.contenedor);
        this.appendChild(this._quienCompra.contenedor);
        this.appendChild(this._nota);
        this.appendChild(this._botonera.contenedor);
    }

    connectedCallback()
    {
        this._selectorTipo.onchange = this._onCambiarTipo.bind(this);
        this._botonera.volver.onclick = this._onVolver.bind(this);
        this._botonera.seguir.onclick = this._onCalcular.bind(this);
    }

    disconnectedCallback()
    {
        this._selectorTipo.onchange = null;
        this._botonera.volver.onclick = null;
        this._botonera.seguir.onclick = null;
    }

    get valor()
    {
        const usaCuotaFija = this._selectorTipo.value === 'cuota';
        const monto = convertirNumero(this._monto.entrada.value);
        return {
            titulo: this._nombreCuenta.entrada.value.trim(),
            usaCuotaFija: usaCuotaFija,
            montoRegalo: usaCuotaFija ? 0 : monto,
            cuotaPorPersona: usaCuotaFija ? monto : 0,
            nombres: leerNombres(this._nombres.entrada.value),
            nombreQueJunta: this._quienJunta.nombre.value.trim(),
            aliasQueJunta: this._quienJunta.alias.value.trim(),
            nombreQueCompra: this._quienCompra.entrada.value.trim()
        };
    }

    aplicarTextos()
    {
        this._titulo.innerText = traducir('regalo.titulo');
        this._nombreCuenta.titulo.innerText = traducir('regalo.paraQue');
        this._nombreCuenta.entrada.placeholder = traducir('regalo.paraQueEjemplo');
        this._tipoMontoTitulo.innerText = traducir('regalo.queSabes');
        this._opcionTotal.innerText = traducir('regalo.opcionTotal');
        this._opcionCuota.innerText = traducir('regalo.opcionCuota');
        this._nombres.titulo.innerText = traducir('regalo.nombres');
        this._nombres.entrada.placeholder = traducir('regalo.nombresEjemplo');
        this._quienCompra.titulo.innerText = traducir('regalo.quienCompra');
        this._quienCompra.entrada.placeholder = traducir('regalo.quienCompraEjemplo');
        this._nota.innerText = traducir('regalo.nota');
        this._botonera.volver.innerText = traducir('comun.volver');
        this._botonera.seguir.innerText = traducir('comun.calcular');
        aplicarTextosQuienJunta(this._quienJunta);
        this._actualizarEtiquetaMonto();
    }

    mostrar(estado)
    {
        completarQuienJunta(this._quienJunta, estado.quienJunta);
    }

    _crearOpcion(valor, claveTexto)
    {
        let opcion = crearElemento('option', null, traducir(claveTexto));
        opcion.value = valor;
        return opcion;
    }

    _actualizarEtiquetaMonto()
    {
        if (this._selectorTipo.value === 'cuota')
        {
            this._monto.titulo.innerText = traducir('regalo.opcionCuota');
            this._monto.entrada.placeholder = traducir('regalo.montoEjemploCuota');
        }
        else
        {
            this._monto.titulo.innerText = traducir('regalo.opcionTotal');
            this._monto.entrada.placeholder = traducir('regalo.montoEjemploTotal');
        }
    }

    _onCambiarTipo()
    {
        this._actualizarEtiquetaMonto();
    }

    _onVolver()
    {
        this.dispatchEvent(new CustomEvent('request', { detail: 'irAInicio', bubbles: true }));
    }

    _onCalcular()
    {
        this.dispatchEvent(new CustomEvent('request', { detail: 'calcularRegalo', bubbles: true }));
    }
}

customElements.define('divisor-regalo', RegaloVista);
