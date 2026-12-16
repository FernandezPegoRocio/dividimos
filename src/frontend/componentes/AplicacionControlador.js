class AplicacionControlador
{
    constructor(vista, modelo)
    {
        this._vista = vista;
        this._modelo = modelo;
        this._onModelChanged = this.onModelChanged.bind(this);
        this._onViewRequest = this.onViewRequest.bind(this);
    }

    enable()
    {
        this._modelo.addEventListener('changed', this._onModelChanged);
        this._vista.addEventListener('request', this._onViewRequest);
        this.onModelChanged();
    }

    disable()
    {
        this._modelo.removeEventListener('changed', this._onModelChanged);
        this._vista.removeEventListener('request', this._onViewRequest);
    }

    onModelChanged()
    {
        this._vista.mostrar(this._modelo.estado);
    }

    onViewRequest(evento)
    {
        let pedido = evento.detail;
        if (pedido !== null && typeof pedido === 'object' && pedido.accion === 'cambiarIdioma')
        {
            this._modelo.cambiarIdioma(pedido.idioma);
            return;
        }
        if (pedido === 'irAInicio')
        {
            this._modelo.irA('inicio');
        }
        else if (pedido === 'irARegalo')
        {
            this._modelo.irA('regalo');
        }
        else if (pedido === 'irAParejo')
        {
            this._modelo.irA('parejo');
        }
        else if (pedido === 'irACadaUno')
        {
            this._modelo.irA('cadaUno');
        }
        else if (pedido === 'seguirUltima')
        {
            this._modelo.seguirUltima();
        }
        else if (pedido === 'repetirUltima')
        {
            this._modelo.repetirUltima();
        }
        else if (pedido === 'calcularRegalo')
        {
            this._modelo.crearRegalo(this._vista.datosRegalo);
        }
        else if (pedido === 'calcularParejo')
        {
            this._modelo.crearParejo(this._vista.datosParejo);
        }
        else if (pedido === 'calcularCadaUno')
        {
            this._modelo.crearCadaUno(this._vista.datosCadaUno);
        }
        else if (pedido === 'leerTicket')
        {
            this._modelo.leerTicket(this._vista.imagenTicket);
        }
        else if (pedido === 'leerTicketEnCelular')
        {
            this._modelo.leerTicketEnCelular(this._vista.imagenTicket);
        }
        else if (pedido === 'repartirSegunLoQueDijeron')
        {
            this._modelo.repartirSegunLoQueDijeron(this._vista.datosCadaUno);
        }
        else if (pedido === 'alternarPago')
        {
            this._modelo.alternarPago(this._vista.indiceSeleccionado);
        }
        else if (pedido === 'adjuntarComprobante')
        {
            this._modelo.adjuntarComprobante(this._vista.indiceSeleccionado, this._vista.comprobanteSeleccionado);
        }
        else if (pedido === 'quitarComprobante')
        {
            this._modelo.quitarComprobante(this._vista.indiceSeleccionado);
        }
        else if (pedido === 'cerrarPropina')
        {
            this._modelo.cerrarPropina();
        }
        else if (pedido === 'limpiarError')
        {
            this._modelo.limpiarError();
        }
    }
}
