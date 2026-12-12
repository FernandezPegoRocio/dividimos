function crearOpcionDeModo(titulo, descripcion)
{
    let boton = crearBoton(undefined, 'opcion-modo');
    boton.appendChild(crearElemento('span', 'opcion-titulo', titulo));
    boton.appendChild(crearElemento('span', 'opcion-descripcion', descripcion));
    return boton;
}

class InicioVista extends HTMLElement
{
    constructor()
    {
        super();
        this._titulo = crearElemento('h2', null, 'Cuentas claras, sin vueltas');
        this._bajada = crearElemento('p', 'bajada', 'Lo armás vos solo y a los demás les llega por WhatsApp.');
        this._botonRegalo = crearOpcionDeModo('Regalo entre varios', 'Juntar plata entre varios: el regalo de la seño, un cumple, una despedida.');
        this._botonParejo = crearOpcionDeModo('Partes iguales', 'Lo más rápido: el total, cuántos son y listo. El asado, la pizza, la nafta.');
        this._botonCadaUno = crearOpcionDeModo('Cada uno lo suyo', 'La cuenta del bar: foto del ticket y cada uno dice qué pidió.');
        this._zonaUltima = crearElemento('div', 'zona-ultima');
        this._textoUltima = crearElemento('p', null, '');
        this._botonSeguir = crearBoton('Seguir con la última', 'boton-principal');
        this._botonRepetir = crearBoton('Repetir la última', 'boton-secundario');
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

    mostrar(estado)
    {
        mostrarNodo(this._zonaUltima, estado.cuenta !== null);
        if (estado.cuenta !== null)
        {
            this._textoUltima.innerText = 'Tenés una abierta: ' + estado.cuenta.titulo + '.';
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
