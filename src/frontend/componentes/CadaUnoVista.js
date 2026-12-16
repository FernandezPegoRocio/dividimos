const LADO_MAXIMO_FOTO = 1600;
const CALIDAD_FOTO = 0.8;

function crearSeccion(titulo, ayuda)
{
    let seccion = crearElemento('section', 'seccion');
    let tituloEl = crearElemento('h3', null, titulo);
    seccion.appendChild(tituloEl);
    let ayudaEl = null;
    if (ayuda)
    {
        ayudaEl = crearElemento('p', 'nota', ayuda);
        seccion.appendChild(ayudaEl);
    }
    return { contenedor: seccion, titulo: tituloEl, ayuda: ayudaEl };
}

function crearEntradaDeLista(tipo, valor, indice, campo, marcador)
{
    let entrada = document.createElement(tipo);
    if (tipo === 'input')
    {
        entrada.type = 'text';
    }
    else
    {
        entrada.rows = 2;
    }
    entrada.value = valor;
    entrada.placeholder = marcador;
    entrada.dataset.indice = String(indice);
    entrada.dataset.campo = campo;
    return entrada;
}

class CadaUnoVista extends HTMLElement
{
    constructor()
    {
        super();
        this._items = [];
        this._personas = [{ nombre: '', dijo: '' }, { nombre: '', dijo: '' }];
        this._version = -1;
        this._personaEscuchando = -1;
        this._reconocedor = crearReconocedorDeVoz();
        this._fotoDataUrl = null;

        this._titulo = crearElemento('h2', null, traducir('cadaUno.titulo'));
        this._nombreCuenta = crearCampo(traducir('cadaUno.dondeFue'), 'texto', traducir('cadaUno.dondeFueEjemplo'));

        this._seccionTicket = crearSeccion(traducir('cadaUno.ticketSeccion'), traducir('cadaUno.ticketAyuda'));
        this._entradaFoto = document.createElement('input');
        this._entradaFoto.type = 'file';
        this._entradaFoto.accept = 'image/*';
        this._entradaFoto.setAttribute('capture', 'environment');
        this._entradaFoto.classList.add('oculto');
        this._botonFoto = crearBoton(traducir('cadaUno.botonFoto'), 'boton-secundario');
        this._estadoTicket = crearElemento('p', 'estado-carga', '');
        this._foto = document.createElement('img');
        this._foto.alt = traducir('cadaUno.fotoAlt');
        this._foto.classList.add('foto-ticket');
        this._foto.classList.add('oculto');
        this._listaItems = crearElemento('div', 'lista');
        this._botonAgregarItem = crearBoton(traducir('cadaUno.agregarProducto'), 'boton-principal');
        this._totalTicket = crearCampo(traducir('cadaUno.totalLabel'), 'numero', traducir('cadaUno.totalEjemplo'));
        this._control = crearElemento('p', 'nota', '');
        this._botonReleer = crearBoton(traducir('cadaUno.releer'), 'boton-secundario');
        mostrarNodo(this._botonReleer, false);
        this._botonLeerEnCelular = crearBoton(traducir('cadaUno.leerEnCelular'), 'boton-secundario');
        mostrarNodo(this._botonLeerEnCelular, false);
        this._seccionTicket.contenedor.appendChild(this._entradaFoto);
        this._seccionTicket.contenedor.appendChild(this._botonFoto);
        this._seccionTicket.contenedor.appendChild(this._estadoTicket);
        this._seccionTicket.contenedor.appendChild(this._botonLeerEnCelular);
        this._seccionTicket.contenedor.appendChild(this._foto);
        this._seccionTicket.contenedor.appendChild(this._botonReleer);
        this._seccionTicket.contenedor.appendChild(this._listaItems);
        this._seccionTicket.contenedor.appendChild(this._botonAgregarItem);
        this._seccionTicket.contenedor.appendChild(this._totalTicket.contenedor);
        this._seccionTicket.contenedor.appendChild(this._control);

        this._seccionPersonas = crearSeccion(traducir('cadaUno.personasSeccion'), this._textoAyudaPersonas());
        this._listaPersonas = crearElemento('div', 'lista');
        this._botonAgregarPersona = crearBoton(traducir('cadaUno.agregarPersona'), 'boton-secundario');
        this._botonRepartir = crearBoton(traducir('cadaUno.repartir'), 'boton-principal');
        this._seccionPersonas.contenedor.appendChild(this._listaPersonas);
        this._seccionPersonas.contenedor.appendChild(this._botonAgregarPersona);
        this._seccionPersonas.contenedor.appendChild(this._botonRepartir);

        this._seccionReparto = crearSeccion(traducir('cadaUno.repartoSeccion'), traducir('cadaUno.repartoAyuda'));
        this._matriz = crearElemento('div', 'lista');
        this._botonEntreTodos = crearBoton(traducir('cadaUno.entreTodos'), 'boton-secundario');
        this._servicio = crearCampo(traducir('cadaUno.servicio'), 'numero', traducir('cadaUno.servicioEjemplo'));
        this._seccionReparto.contenedor.appendChild(this._matriz);
        this._seccionReparto.contenedor.appendChild(this._botonEntreTodos);
        this._seccionReparto.contenedor.appendChild(this._servicio.contenedor);

        this._quienJunta = crearCamposQuienJunta();
        this._botonera = crearBotonera(traducir('comun.volver'), traducir('comun.calcular'));

        this.appendChild(this._titulo);
        this.appendChild(this._nombreCuenta.contenedor);
        this.appendChild(this._seccionTicket.contenedor);
        this.appendChild(this._seccionPersonas.contenedor);
        this.appendChild(this._seccionReparto.contenedor);
        this.appendChild(this._quienJunta.contenedor);
        this.appendChild(this._botonera.contenedor);

        this._dibujarItems();
        this._dibujarPersonas();
        this._dibujarReparto();
        this._actualizarControl();
    }

    connectedCallback()
    {
        this._botonFoto.onclick = this._onSacarFoto.bind(this);
        this._entradaFoto.onchange = this._onElegirFoto.bind(this);
        this._listaItems.oninput = this._onEditarItem.bind(this);
        this._listaItems.onclick = this._onClickItems.bind(this);
        this._botonAgregarItem.onclick = this._onAgregarItem.bind(this);
        this._totalTicket.entrada.oninput = this._actualizarControl.bind(this);
        this._botonReleer.onclick = this._onReleer.bind(this);
        this._botonLeerEnCelular.onclick = this._onLeerEnCelular.bind(this);
        this._listaPersonas.oninput = this._onEditarPersona.bind(this);
        this._listaPersonas.onclick = this._onClickPersonas.bind(this);
        this._botonAgregarPersona.onclick = this._onAgregarPersona.bind(this);
        this._botonRepartir.onclick = this._onRepartir.bind(this);
        this._matriz.onchange = this._onMarcarReparto.bind(this);
        this._botonEntreTodos.onclick = this._onEntreTodos.bind(this);
        this._botonera.volver.onclick = this._onVolver.bind(this);
        this._botonera.seguir.onclick = this._onCalcular.bind(this);
        if (this._reconocedor !== null)
        {
            this._reconocedor.onresult = this._onResultadoVoz.bind(this);
            this._reconocedor.onend = this._onFinVoz.bind(this);
            this._reconocedor.onerror = this._onFinVoz.bind(this);
        }
    }

    disconnectedCallback()
    {
        this._botonFoto.onclick = null;
        this._entradaFoto.onchange = null;
        this._listaItems.oninput = null;
        this._listaItems.onclick = null;
        this._botonAgregarItem.onclick = null;
        this._totalTicket.entrada.oninput = null;
        this._botonReleer.onclick = null;
        this._botonLeerEnCelular.onclick = null;
        this._listaPersonas.oninput = null;
        this._listaPersonas.onclick = null;
        this._botonAgregarPersona.onclick = null;
        this._botonRepartir.onclick = null;
        this._matriz.onchange = null;
        this._botonEntreTodos.onclick = null;
        this._botonera.volver.onclick = null;
        this._botonera.seguir.onclick = null;
        if (this._reconocedor !== null)
        {
            this._reconocedor.onresult = null;
            this._reconocedor.onend = null;
            this._reconocedor.onerror = null;
            this._reconocedor.abort();
        }
    }

    get valor()
    {
        return {
            titulo: this._nombreCuenta.entrada.value.trim(),
            items: JSON.parse(JSON.stringify(this._items)),
            personas: JSON.parse(JSON.stringify(this._personas)),
            totalTicket: convertirNumero(this._totalTicket.entrada.value),
            porcentajeServicio: convertirNumero(this._servicio.entrada.value),
            nombreQueJunta: this._quienJunta.nombre.value.trim(),
            aliasQueJunta: this._quienJunta.alias.value.trim()
        };
    }

    get imagenTicket()
    {
        return this._fotoDataUrl;
    }

    _textoAyudaPersonas()
    {
        let ayuda = traducir('cadaUno.personasAyuda');
        if (this._reconocedor !== null)
        {
            ayuda = ayuda + traducir('cadaUno.personasAyudaVoz');
        }
        return ayuda;
    }

    aplicarTextos()
    {
        if (this._idiomaAplicado === obtenerIdioma())
        {
            return;
        }
        this._idiomaAplicado = obtenerIdioma();
        this._titulo.innerText = traducir('cadaUno.titulo');
        this._nombreCuenta.titulo.innerText = traducir('cadaUno.dondeFue');
        this._nombreCuenta.entrada.placeholder = traducir('cadaUno.dondeFueEjemplo');
        this._seccionTicket.titulo.innerText = traducir('cadaUno.ticketSeccion');
        this._seccionTicket.ayuda.innerText = traducir('cadaUno.ticketAyuda');
        this._botonFoto.innerText = this._fotoDataUrl !== null ? traducir('cadaUno.botonFotoCambiar') : traducir('cadaUno.botonFoto');
        this._foto.alt = traducir('cadaUno.fotoAlt');
        this._botonAgregarItem.innerText = traducir('cadaUno.agregarProducto');
        this._totalTicket.titulo.innerText = traducir('cadaUno.totalLabel');
        this._totalTicket.entrada.placeholder = traducir('cadaUno.totalEjemplo');
        this._botonReleer.innerText = traducir('cadaUno.releer');
        this._botonLeerEnCelular.innerText = traducir('cadaUno.leerEnCelular');
        this._seccionPersonas.titulo.innerText = traducir('cadaUno.personasSeccion');
        this._seccionPersonas.ayuda.innerText = this._textoAyudaPersonas();
        this._botonAgregarPersona.innerText = traducir('cadaUno.agregarPersona');
        this._botonRepartir.innerText = traducir('cadaUno.repartir');
        this._seccionReparto.titulo.innerText = traducir('cadaUno.repartoSeccion');
        this._seccionReparto.ayuda.innerText = traducir('cadaUno.repartoAyuda');
        this._botonEntreTodos.innerText = traducir('cadaUno.entreTodos');
        this._servicio.titulo.innerText = traducir('cadaUno.servicio');
        this._servicio.entrada.placeholder = traducir('cadaUno.servicioEjemplo');
        this._botonera.volver.innerText = traducir('comun.volver');
        this._botonera.seguir.innerText = traducir('comun.calcular');
        aplicarTextosQuienJunta(this._quienJunta);
        this._dibujarItems();
        this._dibujarPersonas();
        this._dibujarReparto();
        this._actualizarControl();
    }

    mostrar(estado)
    {
        completarQuienJunta(this._quienJunta, estado.quienJunta);
        this._mostrarLectura(estado.lectura);
        if (estado.borrador.version !== this._version)
        {
            this._version = estado.borrador.version;
            this._items = estado.borrador.items || [];
            if (estado.borrador.totalTicket > 0)
            {
                this._totalTicket.entrada.value = escribirNumero(estado.borrador.totalTicket);
            }
            this._dibujarItems();
            this._dibujarReparto();
            this._actualizarControl();
        }
    }

    _mostrarLectura(lectura)
    {
        this._estadoTicket.innerText = lectura.mensaje;
        this._estadoTicket.classList.remove('alerta');
        if (lectura.esError)
        {
            this._estadoTicket.classList.add('alerta');
        }
        this._botonFoto.disabled = lectura.enCurso;
        this._botonReleer.disabled = lectura.enCurso;
        mostrarNodo(this._botonReleer, this._fotoDataUrl !== null && !lectura.enCurso);
        mostrarNodo(this._botonLeerEnCelular, this._fotoDataUrl !== null && lectura.puedeLeerEnCelular);
    }

    _pedir(pedido)
    {
        this.dispatchEvent(new CustomEvent('request', { detail: pedido, bubbles: true }));
    }

    _nombreDePersona(indice)
    {
        let nombre = this._personas[indice].nombre.trim();
        if (nombre === '')
        {
            return traducir('comun.personaGenerica', { n: indice + 1 });
        }
        return nombre;
    }

    _dibujarItems()
    {
        vaciarNodo(this._listaItems);
        for (let i = 0; i < this._items.length; i++)
        {
            let fila = crearElemento('div', 'fila');
            let descripcion = crearEntradaDeLista('input', this._items[i].descripcion, i, 'descripcion', traducir('comun.producto'));
            let precio = crearEntradaDeLista('input', escribirNumero(this._items[i].precio), i, 'precio', traducir('comun.precio'));
            precio.inputMode = 'decimal';
            precio.classList.add('entrada-precio');
            fila.appendChild(descripcion);
            fila.appendChild(precio);
            fila.appendChild(crearBotonDeLista(traducir('comun.quitar'), 'quitarItem', i, 'boton-chico'));
            this._listaItems.appendChild(fila);
        }
    }

    _dibujarPersonas()
    {
        vaciarNodo(this._listaPersonas);
        for (let i = 0; i < this._personas.length; i++)
        {
            let tarjeta = crearElemento('div', 'tarjeta-persona');
            let nombre = crearEntradaDeLista('input', this._personas[i].nombre, i, 'nombre', traducir('comun.personaGenerica', { n: i + 1 }));
            let dijo = crearEntradaDeLista('textarea', this._personas[i].dijo, i, 'dijo', traducir('cadaUno.quePidio'));
            let acciones = crearElemento('div', 'fila');
            tarjeta.appendChild(nombre);
            tarjeta.appendChild(dijo);
            if (this._reconocedor !== null)
            {
                let microfono = crearBotonDeLista(traducir('cadaUno.decirloConVoz'), 'microfono', i, 'boton-chico');
                if (this._personaEscuchando === i)
                {
                    microfono.innerText = traducir('cadaUno.escuchando');
                    microfono.classList.add('escuchando');
                }
                acciones.appendChild(microfono);
            }
            acciones.appendChild(crearBotonDeLista(traducir('comun.quitar'), 'quitarPersona', i, 'boton-chico'));
            tarjeta.appendChild(acciones);
            this._listaPersonas.appendChild(tarjeta);
        }
    }

    _dibujarReparto()
    {
        vaciarNodo(this._matriz);
        if (this._items.length === 0)
        {
            this._matriz.appendChild(crearElemento('p', 'nota', traducir('cadaUno.sinProductos')));
            return;
        }
        for (let i = 0; i < this._items.length; i++)
        {
            let item = this._items[i];
            let fila = crearElemento('div', 'fila-reparto');
            if (item.personas.length === 0)
            {
                fila.classList.add('sin-duenio');
            }
            let texto = (item.descripcion || traducir('comun.producto')) + ' · ' + formatearPesos(item.precio);
            if (item.personas.length === 0)
            {
                texto = texto + traducir('cadaUno.sinDuenioSufijo');
            }
            fila.appendChild(crearElemento('span', 'reparto-item', texto));
            let opciones = crearElemento('div', 'reparto-personas');
            for (let j = 0; j < this._personas.length; j++)
            {
                let etiqueta = crearElemento('label', 'chip');
                let casilla = document.createElement('input');
                casilla.type = 'checkbox';
                casilla.checked = item.personas.indexOf(j) !== -1;
                casilla.dataset.item = String(i);
                casilla.dataset.persona = String(j);
                etiqueta.appendChild(casilla);
                etiqueta.appendChild(crearElemento('span', null, this._nombreDePersona(j)));
                opciones.appendChild(etiqueta);
            }
            fila.appendChild(opciones);
            this._matriz.appendChild(fila);
        }
    }

    _actualizarControl()
    {
        let suma = sumarItems(this._items);
        let total = convertirNumero(this._totalTicket.entrada.value);
        let sinDuenio = buscarItemsSinDuenio(this._items).length;
        let texto = traducir('cadaUno.controlSuman', { suma: formatearPesos(suma) });
        this._control.classList.remove('alerta');
        if (total > 0 && Math.abs(suma - total) >= 1)
        {
            texto = traducir('cadaUno.controlSumanYTotal', { suma: formatearPesos(suma), total: formatearPesos(total) });
            this._control.classList.add('alerta');
        }
        if (sinDuenio > 0)
        {
            texto = texto + traducir('cadaUno.controlSinDuenio', { n: sinDuenio });
        }
        this._control.innerText = texto;
    }

    _onSacarFoto()
    {
        this._entradaFoto.click();
    }

    _onElegirFoto()
    {
        let archivo = this._entradaFoto.files[0];
        this._entradaFoto.value = '';
        if (!archivo)
        {
            return;
        }
        this._estadoTicket.innerText = traducir('cadaUno.preparandoFoto');
        achicarImagen(archivo, LADO_MAXIMO_FOTO, CALIDAD_FOTO)
            .then(this._alPrepararFoto.bind(this))
            .catch(this._alFallarFoto.bind(this));
    }

    _alPrepararFoto(imagen)
    {
        this._foto.src = imagen;
        this._fotoDataUrl = imagen;
        mostrarNodo(this._foto, true);
        this._botonFoto.innerText = traducir('cadaUno.botonFotoCambiar');
        this._pedir('leerTicket');
    }

    _alFallarFoto(error)
    {
        this._estadoTicket.innerText = error.message;
        this._estadoTicket.classList.add('alerta');
    }

    _onReleer()
    {
        this._pedir('leerTicket');
    }

    _onLeerEnCelular()
    {
        this._pedir('leerTicketEnCelular');
    }

    _onEditarItem(evento)
    {
        let indice = Number(evento.target.dataset.indice);
        let campo = evento.target.dataset.campo;
        if (isNaN(indice) || !this._items[indice])
        {
            return;
        }
        if (campo === 'descripcion')
        {
            this._items[indice].descripcion = evento.target.value;
        }
        else if (campo === 'precio')
        {
            this._items[indice].precio = convertirNumero(evento.target.value);
        }
        this._dibujarReparto();
        this._actualizarControl();
    }

    _onClickItems(evento)
    {
        if (evento.target.dataset.accion !== 'quitarItem')
        {
            return;
        }
        this._items.splice(Number(evento.target.dataset.indice), 1);
        this._dibujarItems();
        this._dibujarReparto();
        this._actualizarControl();
    }

    _onAgregarItem()
    {
        this._items.push({ descripcion: '', precio: 0, personas: [] });
        this._dibujarItems();
        this._dibujarReparto();
        this._actualizarControl();
    }

    _onEditarPersona(evento)
    {
        let indice = Number(evento.target.dataset.indice);
        let campo = evento.target.dataset.campo;
        if (isNaN(indice) || !this._personas[indice])
        {
            return;
        }
        if (campo === 'nombre')
        {
            this._personas[indice].nombre = evento.target.value;
            this._dibujarReparto();
        }
        else if (campo === 'dijo')
        {
            this._personas[indice].dijo = evento.target.value;
        }
    }

    _onClickPersonas(evento)
    {
        let accion = evento.target.dataset.accion;
        let indice = Number(evento.target.dataset.indice);
        if (accion === 'quitarPersona')
        {
            this._quitarPersona(indice);
        }
        else if (accion === 'microfono')
        {
            this._escuchar(indice);
        }
    }

    _quitarPersona(indice)
    {
        this._personas.splice(indice, 1);
        for (let i = 0; i < this._items.length; i++)
        {
            let nuevas = [];
            for (let j = 0; j < this._items[i].personas.length; j++)
            {
                let persona = this._items[i].personas[j];
                if (persona < indice)
                {
                    nuevas.push(persona);
                }
                else if (persona > indice)
                {
                    nuevas.push(persona - 1);
                }
            }
            this._items[i].personas = nuevas;
        }
        this._dibujarPersonas();
        this._dibujarReparto();
        this._actualizarControl();
    }

    _escuchar(indice)
    {
        if (this._reconocedor === null || this._personaEscuchando !== -1)
        {
            return;
        }
        this._personaEscuchando = indice;
        this._reconocedor.lang = obtenerIdioma() === 'en' ? 'en-US' : 'es-AR';
        this._dibujarPersonas();
        try
        {
            this._reconocedor.start();
        }
        catch (error)
        {
            this._onFinVoz();
        }
    }

    _onResultadoVoz(evento)
    {
        if (this._personaEscuchando === -1 || !this._personas[this._personaEscuchando])
        {
            return;
        }
        let texto = evento.results[0][0].transcript;
        let persona = this._personas[this._personaEscuchando];
        if (persona.dijo.trim() === '')
        {
            persona.dijo = texto;
        }
        else
        {
            persona.dijo = persona.dijo.trim() + ', ' + texto;
        }
    }

    _onFinVoz()
    {
        this._personaEscuchando = -1;
        this._dibujarPersonas();
    }

    _onAgregarPersona()
    {
        this._personas.push({ nombre: '', dijo: '' });
        this._dibujarPersonas();
        this._dibujarReparto();
    }

    _onMarcarReparto(evento)
    {
        let indiceItem = Number(evento.target.dataset.item);
        let indicePersona = Number(evento.target.dataset.persona);
        if (isNaN(indiceItem) || isNaN(indicePersona) || !this._items[indiceItem])
        {
            return;
        }
        let personas = this._items[indiceItem].personas;
        let posicion = personas.indexOf(indicePersona);
        if (evento.target.checked && posicion === -1)
        {
            personas.push(indicePersona);
        }
        else if (!evento.target.checked && posicion !== -1)
        {
            personas.splice(posicion, 1);
        }
        this._dibujarReparto();
        this._actualizarControl();
    }

    _onEntreTodos()
    {
        let todos = [];
        for (let j = 0; j < this._personas.length; j++)
        {
            todos.push(j);
        }
        for (let i = 0; i < this._items.length; i++)
        {
            if (this._items[i].personas.length === 0)
            {
                this._items[i].personas = todos.slice();
            }
        }
        this._dibujarReparto();
        this._actualizarControl();
    }

    _onRepartir()
    {
        this._pedir('repartirSegunLoQueDijeron');
    }

    _onVolver()
    {
        this._pedir('irAInicio');
    }

    _onCalcular()
    {
        this._pedir('calcularCadaUno');
    }
}

function crearReconocedorDeVoz()
{
    let Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Reconocedor)
    {
        return null;
    }
    let reconocedor = new Reconocedor();
    reconocedor.lang = obtenerIdioma() === 'en' ? 'en-US' : 'es-AR';
    reconocedor.interimResults = false;
    reconocedor.continuous = false;
    return reconocedor;
}

function achicarImagen(archivo, ladoMaximo, calidad)
{
    return new Promise(function (resolver, rechazar)
    {
        let lector = new FileReader();
        lector.onerror = function ()
        {
            rechazar(new Error(traducir('cadaUno.noPudeAbrirFoto')));
        };
        lector.onload = function ()
        {
            let imagen = new Image();
            imagen.onerror = function ()
            {
                rechazar(new Error(traducir('cadaUno.noEsFoto')));
            };
            imagen.onload = function ()
            {
                let escala = Math.min(1, ladoMaximo / Math.max(imagen.width, imagen.height));
                let lienzo = document.createElement('canvas');
                lienzo.width = Math.round(imagen.width * escala);
                lienzo.height = Math.round(imagen.height * escala);
                let ctx = lienzo.getContext('2d');
                ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
                resolver(lienzo.toDataURL('image/jpeg', calidad));
            };
            imagen.src = lector.result;
        };
        lector.readAsDataURL(archivo);
    });
}

customElements.define('divisor-cada-uno', CadaUnoVista);
