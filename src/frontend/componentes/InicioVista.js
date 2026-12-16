function crearOpcionDeModo(tituloClave, descripcionClave)
{
    let boton = crearBoton(undefined, 'opcion-modo');
    boton.tituloEl = crearElemento('span', 'opcion-titulo', traducir(tituloClave));
    boton.descripcionEl = crearElemento('span', 'opcion-descripcion', traducir(descripcionClave));
    boton.tituloClave = tituloClave;
    boton.descripcionClave = descripcionClave;
    boton.appendChild(boton.tituloEl);
    boton.appendChild(boton.descripcionEl);
    return boton;
}

class InicioVista extends HTMLElement
{
    constructor()
    {
        super();
        this._titulo = crearElemento('h2', null, traducir('inicio.titulo'));
        this._bajada = crearElemento('p', 'bajada', traducir('inicio.bajada'));
        this._botonRegalo = crearOpcionDeModo('inicio.regaloTitulo', 'inicio.regaloDescripcion');
        this._botonParejo = crearOpcionDeModo('inicio.parejoTitulo', 'inicio.parejoDescripcion');
        this._botonCadaUno = crearOpcionDeModo('inicio.cadaUnoTitulo', 'inicio.cadaUnoDescripcion');
        this._zonaUltima = crearElemento('div', 'zona-ultima');
        this._textoUltima = crearElemento('p', null, '');
        this._botonSeguir = crearBoton(traducir('inicio.seguirUltima'), 'boton-principal');
        this._botonRepetir = crearBoton(traducir('inicio.repetirUltima'), 'boton-secundario');
        this._zonaUltima.appendChild(this._textoUltima);
        this._zonaUltima.appendChild(this._botonSeguir);
        this._zonaUltima.appendChild(this._botonRepetir);
        this.appendChild(this._titulo);
        this.appendChild(this._bajada);
        this.appendChild(this._zonaUltima);
        this.appendChild(this._botonParejo);
        this.appendChild(this._botonCadaUno);
        this.appendChild(this._botonRegalo);
    }

    connectedCallback()
    {
        this._botonRegalo.onclick = this._onRegalo.bind(this);
        this._botonParejo.onclick = this._onParejo.bind(this);
        this._botonCadaUno.onclick = this._onCadaUno.bind(this);
        this._botonSeguir.onclick = this._onSeguir.bind(this);
        this._botonRepetir.onclick = this._onRepetir.bind(this);
    }

    disconnectedCallback()
    {
        this._botonRegalo.onclick = null;
        this._botonParejo.onclick = null;
        this._botonCadaUno.onclick = null;
        this._botonSeguir.onclick = null;
        this._botonRepetir.onclick = null;
    }

    aplicarTextos()
    {
        this._titulo.innerText = traducir('inicio.titulo');
        this._bajada.innerText = traducir('inicio.bajada');
        this._botonSeguir.innerText = traducir('inicio.seguirUltima');
        this._botonRepetir.innerText = traducir('inicio.repetirUltima');
        let opciones = [this._botonRegalo, this._botonParejo, this._botonCadaUno];
        for (let i = 0; i < opciones.length; i++)
        {
            opciones[i].tituloEl.innerText = traducir(opciones[i].tituloClave);
            opciones[i].descripcionEl.innerText = traducir(opciones[i].descripcionClave);
        }
    }

    mostrar(estado)
    {
        mostrarNodo(this._zonaUltima, estado.cuenta !== null);
        if (estado.cuenta !== null)
        {
            this._textoUltima.innerText = traducir('inicio.tenesUnaAbierta', { titulo: tituloVisibleDeCuenta(estado.cuenta) });
        }
    }

    _pedir(pedido)
    {
        this.dispatchEvent(new CustomEvent('request', { detail: pedido, bubbles: true }));
    }

    _onRegalo()
    {
        this._pedir('irARegalo');
    }

    _onParejo()
    {
        this._pedir('irAParejo');
    }

    _onCadaUno()
    {
        this._pedir('irACadaUno');
    }

    _onSeguir()
    {
        this._pedir('seguirUltima');
    }

    _onRepetir()
    {
        this._pedir('repetirUltima');
    }
}

customElements.define('divisor-inicio', InicioVista);
