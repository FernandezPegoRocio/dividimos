class ParejoVista extends HTMLElement
{
    constructor()
    {
        super();
        this._titulo = crearElemento('h2', null, traducir('parejo.titulo'));
        this._nombreCuenta = crearCampo(traducir('parejo.queFue'), 'texto', traducir('parejo.queFueEjemplo'));
        this._total = crearCampo(traducir('parejo.total'), 'numero', traducir('parejo.totalEjemplo'));
        this._cantidad = crearCampo(traducir('parejo.cantidad'), 'numero', traducir('parejo.cantidadEjemplo'));
         this._nombres = crearCampo(traducir('parejo.nombres'), 'textarea', traducir('parejo.nombresEjemplo'));
        this._propina = crearCampo(traducir('parejo.propina'), 'numero', traducir('parejo.propinaEjemplo'));
        this._quienJunta = crearCamposQuienJunta();
        this._botonera = crearBotonera(traducir('comun.volver'), traducir('comun.calcular'));
        this._masOpciones = crearDesplegable(traducir('parejo.masOpciones'));
        this._masOpciones.contenido.appendChild(this._nombreCuenta.contenedor);
        this._masOpciones.contenido.appendChild(this._propina.contenedor);
        this.appendChild(this._titulo);
        this.appendChild(this._total.contenedor);
        this.appendChild(this._cantidad.contenedor);
        this.appendChild(this._nombres.contenedor);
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

    aplicarTextos()
    {
        this._titulo.innerText = traducir('parejo.titulo');
        this._nombreCuenta.titulo.innerText = traducir('parejo.queFue');
        this._nombreCuenta.entrada.placeholder = traducir('parejo.queFueEjemplo');
        this._total.titulo.innerText = traducir('parejo.total');
        this._total.entrada.placeholder = traducir('parejo.totalEjemplo');
        this._cantidad.titulo.innerText = traducir('parejo.cantidad');
        this._cantidad.entrada.placeholder = traducir('parejo.cantidadEjemplo');
        this._nombres.titulo.innerText = traducir('parejo.nombres');
        this._nombres.entrada.placeholder = traducir('parejo.nombresEjemplo');
        this._propina.titulo.innerText = traducir('parejo.propina');
        this._propina.entrada.placeholder = traducir('parejo.propinaEjemplo');
        this._masOpciones.resumen.innerText = traducir('parejo.masOpciones');
        this._botonera.volver.innerText = traducir('comun.volver');
        this._botonera.seguir.innerText = traducir('comun.calcular');
        aplicarTextosQuienJunta(this._quienJunta);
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
