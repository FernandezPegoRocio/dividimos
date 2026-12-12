class ParejoVista extends HTMLElement
{
    constructor()
    {
        super();
        this._titulo = crearElemento('h2', null, 'Partes iguales');
        this._nombreCuenta = crearCampo('¿Qué fue?', 'texto', 'Asado del sábado');
        this._total = crearCampo('¿Cuánto salió todo?', 'numero', '96.000');
        this._cantidad = crearCampo('¿Cuántos son?', 'numero', '6');
        this._nombres = crearCampo('Nombres (opcional, uno por renglón)', 'textarea', 'Si los ponés, se cuentan los nombres');
        this._propina = crearCampo('Propina para el mozo (%)', 'numero', '0');
        this._quienJunta = crearCamposQuienJunta();
        this._botonera = crearBotonera('Volver', 'Calcular');
        this._masOpciones = crearDesplegable('Más opciones: nombre, quiénes son y propina');
        this._masOpciones.contenido.appendChild(this._nombreCuenta.contenedor);
        this._masOpciones.contenido.appendChild(this._nombres.contenedor);
        this._masOpciones.contenido.appendChild(this._propina.contenedor);
        this.appendChild(this._titulo);
        this.appendChild(this._total.contenedor);
        this.appendChild(this._cantidad.contenedor);
        this.appendChild(this._quienJunta.contenedor);
        this.appendChild(this._masOpciones.contenedor);
        this.appendChild(this._botonera.contenedor);
    }

    connectedCallback()
    {
        this._botonera.volver.onclick = this._onVolver.bind(this);
        this._botonera.seguir.onclick = this._onCalcular.bind(this);
    }

    disconnectedCallback()
    {
        this._botonera.volver.onclick = null;
        this._botonera.seguir.onclick = null;
    }

    get valor()
    {
        return {
            titulo: this._nombreCuenta.entrada.value.trim(),
            total: convertirNumero(this._total.entrada.value),
            cantidad: Math.floor(convertirNumero(this._cantidad.entrada.value)),
            nombres: leerNombres(this._nombres.entrada.value),
            porcentajePropina: convertirNumero(this._propina.entrada.value),
            nombreQueJunta: this._quienJunta.nombre.value.trim(),
            aliasQueJunta: this._quienJunta.alias.value.trim()
        };
    }

    mostrar(estado)
    {
        completarQuienJunta(this._quienJunta, estado.quienJunta);
    }

    _onVolver()
    {
        this.dispatchEvent(new CustomEvent('request', { detail: 'irAInicio', bubbles: true }));
    }

    _onCalcular()
    {
        this.dispatchEvent(new CustomEvent('request', { detail: 'calcularParejo', bubbles: true }));
    }
}

customElements.define('divisor-parejo', ParejoVista);
