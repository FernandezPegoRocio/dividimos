const ALIAS_PROPINA = 'divisor.app.mdq';

function crearEnlace(texto, clase)
{
    let enlace = crearElemento('a', clase, texto);
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    return enlace;
}

function nombreDelModo(modo)
{
    if (modo === 'regalo')
    {
        return traducir('resultado.modoRegalo');
    }
    if (modo === 'parejo')
    {
        return traducir('resultado.modoParejo');
    }
    return traducir('resultado.modoCadaUno');
}

class ResultadoVista extends HTMLElement
{
    constructor()
    {
        super();
        this._indiceSeleccionado = -1;
        this._mensajeGrupo = '';
        this._comprobanteSeleccionado = '';
        this._comprobanteAbierto = -1;
        this._cuenta = null;
        this._entradaComprobante = document.createElement('input');
        this._entradaComprobante.type = 'file';
        this._entradaComprobante.accept = 'image/*';
        this._entradaComprobante.classList.add('oculto');
        this._avisoComprobante = crearElemento('p', 'nota', '');
        this._avisoComprobante.classList.add('alerta');
        this._avisoComprobante.classList.add('oculto');
        this._titulo = crearElemento('h2', null, '');
        this._modo = crearElemento('p', 'bajada', '');
        this._resumen = crearElemento('div', 'resumen');
        this._juntado = crearElemento('p', 'juntado', '');
        this._barra = crearElemento('div', 'barra');
        this._relleno = crearElemento('div', 'relleno');
        this._faltan = crearElemento('p', null, '');
        this._barra.appendChild(this._relleno);
        this._resumen.appendChild(this._juntado);
        this._resumen.appendChild(this._barra);
        this._resumen.appendChild(this._faltan);
        this._avisoCompra = crearElemento('p', 'aviso', '');
        this._notas = crearElemento('p', 'nota', '');
        this._lista = crearElemento('div', 'lista');
        this._acciones = crearElemento('div', 'acciones');
        this._enlaceGrupo = crearEnlace(traducir('resultado.enlaceGrupo'), 'boton-principal');
        this._enlaceFaltantes = crearEnlace(traducir('resultado.enlaceFaltantes'), 'boton-secundario');
        this._botonCopiarMensaje = crearBoton(traducir('resultado.copiarMensaje'), 'boton-secundario');
        this._botonVolver = crearBoton(traducir('resultado.volverInicio'), 'boton-secundario');
        this._acciones.appendChild(this._enlaceGrupo);
        this._acciones.appendChild(this._enlaceFaltantes);
        this._acciones.appendChild(this._botonCopiarMensaje);
        this._acciones.appendChild(this._botonVolver);
        this._pie = crearElemento('p', 'nota', traducir('resultado.pie'));
        this._propina = crearElemento('div', 'propina');
        this._textoPropina = crearElemento('p', null, traducir('resultado.propinaTexto'));
        this._propina.appendChild(this._textoPropina);
        this._propina.appendChild(crearElemento('p', 'alias-propina', ALIAS_PROPINA));
        this._botonCopiar = crearBoton(traducir('resultado.copiarAlias'), 'boton-chico');
        this._botonCerrarPropina = crearBoton(traducir('resultado.noGracias'), 'boton-chico');
        let filaPropina = crearElemento('div', 'fila');
        filaPropina.appendChild(this._botonCopiar);
        filaPropina.appendChild(this._botonCerrarPropina);
        this._propina.appendChild(filaPropina);
        this.appendChild(this._titulo);
        this.appendChild(this._modo);
        this.appendChild(this._resumen);
        this.appendChild(this._avisoCompra);
        this.appendChild(this._notas);
        this.appendChild(this._avisoComprobante);
        this.appendChild(this._lista);
        this.appendChild(this._entradaComprobante);
        this.appendChild(this._acciones);
        this.appendChild(this._pie);
        this.appendChild(this._propina);
    }

    connectedCallback()
    {
        this._lista.onclick = this._onClickLista.bind(this);
        this._entradaComprobante.onchange = this._onElegirComprobante.bind(this);
        this._botonVolver.onclick = this._onVolver.bind(this);
        this._botonCopiar.onclick = this._onCopiar.bind(this);
        this._botonCopiarMensaje.onclick = this._onCopiarMensaje.bind(this);
        this._botonCerrarPropina.onclick = this._onCerrarPropina.bind(this);
    }

    disconnectedCallback()
    {
        this._lista.onclick = null;
        this._entradaComprobante.onchange = null;
        this._botonVolver.onclick = null;
        this._botonCopiar.onclick = null;
        this._botonCopiarMensaje.onclick = null;
        this._botonCerrarPropina.onclick = null;
    }

    get indiceSeleccionado()
    {
        return this._indiceSeleccionado;
    }

    get comprobanteSeleccionado()
    {
        return this._comprobanteSeleccionado;
    }

    aplicarTextos()
    {
        this._enlaceGrupo.innerText = traducir('resultado.enlaceGrupo');
        this._enlaceFaltantes.innerText = traducir('resultado.enlaceFaltantes');
        this._botonCopiarMensaje.innerText = traducir('resultado.copiarMensaje');
        this._botonVolver.innerText = traducir('resultado.volverInicio');
        this._pie.innerText = traducir('resultado.pie');
        this._textoPropina.innerText = traducir('resultado.propinaTexto');
        this._botonCopiar.innerText = traducir('resultado.copiarAlias');
        this._botonCerrarPropina.innerText = traducir('resultado.noGracias');
    }

    mostrar(estado)
    {
        let cuenta = estado.cuenta;
        if (cuenta === null)
        {
            return;
        }
        let pagos = estado.pagos;
        this._cuenta = cuenta;
        this._titulo.innerText = tituloVisibleDeCuenta(cuenta);
        this._modo.innerText = traducir('resultado.modoLinea', { modo: nombreDelModo(cuenta.modo), nombre: cuenta.nombreQueJunta, alias: cuenta.aliasQueJunta });
        this._juntado.innerText = traducir('resultado.juntadoDe', { juntado: formatearPesos(pagos.juntado), total: formatearPesos(cuenta.total) });
        let porcentaje = cuenta.total > 0 ? Math.min(100, Math.round(pagos.juntado * 100 / cuenta.total)) : 100;
        this._relleno.style.width = porcentaje + '%';
        this._faltan.innerText = pagos.completo ? traducir('resultado.yaPusieronTodos') : traducir('resultado.faltanPoner', { n: pagos.faltan });
        this._mostrarAvisoCompra(cuenta, pagos);
        this._mostrarNotas(cuenta);
        this._dibujarLista(cuenta, estado.comprobantes);
        this._mensajeGrupo = armarMensajeGrupo(cuenta);
        this._enlaceGrupo.href = crearEnlaceWhatsApp(this._mensajeGrupo);
        this._botonCopiarMensaje.innerText = traducir('resultado.copiarMensaje');
        this._enlaceFaltantes.href = crearEnlaceWhatsApp(armarMensajeFaltantes(cuenta));
        mostrarNodo(this._enlaceFaltantes, !pagos.completo);
        mostrarNodo(this._propina, pagos.completo && !cuenta.propinaCerrada);
        this._botonCopiar.innerText = traducir('resultado.copiarAlias');
    }

    _mostrarAvisoCompra(cuenta, pagos)
    {
        let hayOtroComprador = cuenta.modo === 'regalo' && cuenta.nombreQueCompra !== '' && cuenta.nombreQueCompra !== cuenta.nombreQueJunta;
        if (hayOtroComprador && pagos.completo)
        {
            this._avisoCompra.innerText = traducir('resultado.avisoCompraCompleto', { monto: formatearPesos(cuenta.montoRegalo), nombre: cuenta.nombreQueCompra });
        }
        else if (hayOtroComprador)
        {
            this._avisoCompra.innerText = traducir('resultado.avisoCompraPendiente', { junta: cuenta.nombreQueJunta, monto: formatearPesos(cuenta.montoRegalo), nombre: cuenta.nombreQueCompra });
        }
        else
        {
            this._avisoCompra.innerText = '';
        }
        mostrarNodo(this._avisoCompra, hayOtroComprador);
    }

    _mostrarNotas(cuenta)
    {
        let notas = [];
        if (cuenta.cuota > 0)
        {
            let totalDeLaCuenta = cuenta.total - cuenta.sobrante;
            notas.push(traducir('resultado.notaSonEntre', { total: formatearPesos(totalDeLaCuenta), n: cuenta.personas.length, cuota: formatearPesos(cuenta.cuota) }));
        }
        if (cuenta.sobrante > 0)
        {
            let claveSobra = '';
            if (cuenta.modo === 'regalo')
            {
                claveSobra = cuenta.sobrante === 1 ? 'resultado.notaSobraRegalo' : 'resultado.notaSobranRegalo';
            }
            else
            {
                claveSobra = cuenta.sobrante === 1 ? 'resultado.notaSobraParejo' : 'resultado.notaSobranParejo';
            }
            notas.push(traducir(claveSobra, { monto: formatearPesos(cuenta.sobrante) }));
        }
        if (cuenta.notaClave)
        {
            notas.push(traducir(cuenta.notaClave, cuenta.notaParams || {}));
        }
        else if (cuenta.nota !== '')
        {
            notas.push(cuenta.nota);
        }
        this._notas.innerText = notas.join(' ');
        mostrarNodo(this._notas, notas.length > 0);
    }

    _dibujarLista(cuenta, comprobantes)
    {
        vaciarNodo(this._lista);
        for (let i = 0; i < cuenta.personas.length; i++)
        {
            let persona = cuenta.personas[i];
            let tarjeta = crearElemento('div', 'tarjeta-persona');
            if (persona.yaPuso)
            {
                tarjeta.classList.add('ya-puso');
            }
            let cabecera = crearElemento('div', 'fila');
            let nombre = crearElemento('strong', 'nombre-persona', persona.nombre);
            if (persona.esQuienJunta)
            {
                nombre.appendChild(crearElemento('span', 'etiqueta-junta', traducir('resultado.juntaLaPlataEtiqueta')));
            }
            cabecera.appendChild(nombre);
            cabecera.appendChild(crearElemento('span', 'monto-persona', formatearPesos(persona.monto)));
            tarjeta.appendChild(cabecera);
            if (cuenta.modo === 'cadaUno' && persona.detalle.length > 0)
            {
                let detalle = crearElemento('ul', 'detalle');
                for (let j = 0; j < persona.detalle.length; j++)
                {
                    detalle.appendChild(crearElemento('li', null, textoDetalle(persona.detalle[j]) + ': ' + formatearPesos(persona.detalle[j].monto)));
                }
                tarjeta.appendChild(detalle);
            }
            if (persona.monto <= 0)
            {
                tarjeta.appendChild(crearElemento('p', 'nota', traducir('resultado.noConsumio')));
            }
            else
            {
                let acciones = crearElemento('div', 'fila');
                let tilde = crearBoton(persona.yaPuso ? traducir('resultado.yaPuso') : traducir('resultado.faltaPoner'), persona.yaPuso ? 'boton-tilde-hecho' : 'boton-tilde');
                tilde.dataset.accion = 'alternar';
                tilde.dataset.indice = String(i);
                let enlace = crearEnlace(traducir('resultado.mandarSuParte'), 'boton-chico');
                enlace.href = crearEnlaceWhatsApp(armarMensajePersona(cuenta, i));
                acciones.appendChild(tilde);
                acciones.appendChild(enlace);
                tarjeta.appendChild(acciones);
                if (!persona.esQuienJunta)
                {
                    this._agregarComprobante(tarjeta, persona, comprobantes[i] || '', i);
                }
            }
            this._lista.appendChild(tarjeta);
        }
    }

    _agregarComprobante(tarjeta, persona, comprobante, indice)
    {
        let zona = crearElemento('div', 'zona-comprobante');
        let fila = crearElemento('div', 'fila');
        if (comprobante)
        {
            let miniatura = document.createElement('img');
            miniatura.src = comprobante;
            miniatura.decoding = 'async';
            miniatura.alt = traducir('resultado.comprobanteDe', { nombre: persona.nombre });
            miniatura.classList.add('comprobante');
            if (this._comprobanteAbierto === indice)
            {
                miniatura.classList.add('comprobante-abierto');
            }
            miniatura.dataset.accion = 'verComprobante';
            miniatura.dataset.indice = String(indice);
            zona.appendChild(miniatura);
            fila.appendChild(crearBotonDeLista(traducir('resultado.cambiarComprobante'), 'adjuntarComprobante', indice, 'boton-chico'));
            fila.appendChild(crearBotonDeLista(traducir('resultado.quitarComprobante'), 'quitarComprobante', indice, 'boton-chico'));
        }
        else
        {
            fila.appendChild(crearBotonDeLista(traducir('resultado.adjuntarComprobante'), 'adjuntarComprobante', indice, 'boton-chico'));
        }
        zona.appendChild(fila);
        tarjeta.appendChild(zona);
    }

    _onClickLista(evento)
    {
        let accion = evento.target.dataset.accion;
        let indice = Number(evento.target.dataset.indice);
        if (accion === 'alternar')
        {
            this._indiceSeleccionado = indice;
            this.dispatchEvent(new CustomEvent('request', { detail: 'alternarPago', bubbles: true }));
        }
        else if (accion === 'adjuntarComprobante')
        {
            this._indiceSeleccionado = indice;
            mostrarNodo(this._avisoComprobante, false);
            this._entradaComprobante.click();
        }
        else if (accion === 'quitarComprobante')
        {
            this._indiceSeleccionado = indice;
            this._comprobanteAbierto = -1;
            this.dispatchEvent(new CustomEvent('request', { detail: 'quitarComprobante', bubbles: true }));
        }
        else if (accion === 'verComprobante')
        {
            this._comprobanteAbierto = this._comprobanteAbierto === indice ? -1 : indice;
            this._dibujarLista(this._cuenta);
        }
    }

    _onElegirComprobante()
    {
        let archivo = this._entradaComprobante.files[0];
        this._entradaComprobante.value = '';
        if (!archivo)
        {
            return;
        }
        achicarImagen(archivo, 900, 0.6)
            .then(this._alPrepararComprobante.bind(this))
            .catch(this._alFallarComprobante.bind(this));
    }

    _alPrepararComprobante(imagen)
    {
        this._comprobanteSeleccionado = imagen;
        this.dispatchEvent(new CustomEvent('request', { detail: 'adjuntarComprobante', bubbles: true }));
    }

    _alFallarComprobante(error)
    {
        this._avisoComprobante.innerText = error.message;
        mostrarNodo(this._avisoComprobante, true);
    }

    _onVolver()
    {
        this.dispatchEvent(new CustomEvent('request', { detail: 'irAInicio', bubbles: true }));
    }

    _onCopiar()
    {
        copiarTexto(ALIAS_PROPINA)
            .then(this._alCopiar.bind(this))
            .catch(this._alFallarCopia.bind(this));
    }

    _alCopiar()
    {
        this._botonCopiar.innerText = traducir('resultado.copiado');
    }

    _alFallarCopia()
    {
        this._botonCopiar.innerText = traducir('resultado.copialoAMano');
    }

    _onCopiarMensaje()
    {
        copiarTexto(this._mensajeGrupo)
            .then(this._alCopiarMensaje.bind(this))
            .catch(this._alFallarCopiaMensaje.bind(this));
    }

    _alCopiarMensaje()
    {
        this._botonCopiarMensaje.innerText = traducir('resultado.mensajeCopiado');
    }

    _alFallarCopiaMensaje()
    {
        this._botonCopiarMensaje.innerText = traducir('resultado.noSePudoCopiar');
    }

    _onCerrarPropina()
    {
        this.dispatchEvent(new CustomEvent('request', { detail: 'cerrarPropina', bubbles: true }));
    }
}

function crearEnlaceWhatsApp(texto)
{
    return 'https://wa.me/?text=' + encodeURIComponent(texto);
}

function copiarTexto(texto)
{
    if (!navigator.clipboard)
    {
        return Promise.reject(new Error(traducir('error.sinPortapapeles')));
    }
    return navigator.clipboard.writeText(texto);
}

customElements.define('divisor-resultado', ResultadoVista);
