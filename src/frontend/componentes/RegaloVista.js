class RegaloVista extends HTMLElement
{
    constructor()
    {
        super();
        this._titulo = crearElemento('h2', null, 'Regalo entre varios');
        this._nombreCuenta = crearCampo('¿Para qué es?', 'texto', 'Regalo de la seño');
        this._tipoMonto = crearElemento('label', 'campo');
        this._tipoMonto.appendChild(crearElemento('span', 'campo-titulo', '¿Qué sabés?'));
        this._selectorTipo = document.createElement('select');
        this._selectorTipo.appendChild(this._crearOpcion('total', 'Cuánto sale el regalo'));
        this._selectorTipo.appendChild(this._crearOpcion('cuota', 'Cuánto pone cada uno'));
        this._tipoMonto.appendChild(this._selectorTipo);
        this._monto = crearCampo('Cuánto sale el regalo', 'numero', '120000.50');
        this._nombres = crearCampo('Los que ponen (uno por renglón)', 'textarea', 'Nati\nAna\nFlor');
        this._quienJunta = crearCamposQuienJunta();
        this._quienCompra = crearCampo('¿Quién compra el regalo? (si es otra persona)', 'texto', 'Laura');
        this._nota = crearElemento('p', 'nota', 'Si la cuenta no da redonda, se redondea para arriba a los $100 y lo que sobra queda a la vista.');
        this._botonera = crearBotonera('Volver', 'Calcular');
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

    mostrar(estado)
    {
        completarQuienJunta(this._quienJunta, estado.quienJunta);
    }

    _crearOpcion(valor, texto)
    {
        let opcion = crearElemento('option', null, texto);
        opcion.value = valor;
        return opcion;
    }

    _onCambiarTipo()
    {
        if (this._selectorTipo.value === 'cuota')
        {
            this._monto.titulo.innerText = 'Cuánto pone cada uno';
            this._monto.entrada.placeholder = '5000.50';
        }
        else
        {
            this._monto.titulo.innerText = 'Cuánto sale el regalo';
            this._monto.entrada.placeholder = '120000.50';
        }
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
