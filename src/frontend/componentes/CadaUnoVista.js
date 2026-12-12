const LADO_MAXIMO_FOTO = 1600;
const CALIDAD_FOTO = 0.8;

function crearSeccion(titulo, ayuda)
{
    let seccion = crearElemento('section', 'seccion');
    seccion.appendChild(crearElemento('h3', null, titulo));
    if (ayuda)
    {
        seccion.appendChild(crearElemento('p', 'nota', ayuda));
    }
    return seccion;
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

        this._titulo = crearElemento('h2', null, 'Cada uno lo suyo');
        this._nombreCuenta = crearCampo('¿Dónde fue?', 'texto', 'Cena en Güemes');

        this._seccionTicket = crearSeccion('1. El ticket', 'Sacale una foto y la app carga los productos sola. La foto se usa solo para leer los precios y no se guarda en ningún lado.');
        this._entradaFoto = document.createElement('input');
        this._entradaFoto.type = 'file';
        this._entradaFoto.accept = 'image/*';
        this._entradaFoto.setAttribute('capture', 'environment');
        this._entradaFoto.classList.add('oculto');
        this._botonFoto = crearBoton('Sacarle foto al ticket', 'boton-secundario');
        this._estadoTicket = crearElemento('p', 'estado-carga', '');
        this._foto = document.createElement('img');
        this._foto.alt = 'Foto del ticket';
        this._foto.classList.add('foto-ticket');
        this._foto.classList.add('oculto');
        this._listaItems = crearElemento('div', 'lista');
        this._botonAgregarItem = crearBoton('Agregar un producto', 'boton-principal');
        this._totalTicket = crearCampo('Total del ticket', 'numero', 'Lo que dice abajo de todo');
        this._control = crearElemento('p', 'nota', '');
        this._botonReleer = crearBoton('Volver a leer la foto', 'boton-secundario');
        mostrarNodo(this._botonReleer, false);
        this._botonLeerEnCelular = crearBoton('Leerlo desde el celular', 'boton-secundario');
        mostrarNodo(this._botonLeerEnCelular, false);
        this._seccionTicket.appendChild(this._entradaFoto);
        this._seccionTicket.appendChild(this._botonFoto);
        this._seccionTicket.appendChild(this._estadoTicket);
        this._seccionTicket.appendChild(this._botonLeerEnCelular);
        this._seccionTicket.appendChild(this._foto);
        this._seccionTicket.appendChild(this._botonReleer);
        this._seccionTicket.appendChild(this._listaItems);
        this._seccionTicket.appendChild(this._botonAgregarItem);
        this._seccionTicket.appendChild(this._totalTicket.contenedor);
        this._seccionTicket.appendChild(this._control);

        let ayudaPersonas = 'Cada uno dice lo que pidió: \'yo me pedí una pinta y la hamburguesa\'.';
        if (this._reconocedor !== null)
        {
            ayudaPersonas = ayudaPersonas + ' Podés tocar el micrófono y decirlo.';
        }
        this._seccionPersonas = crearSeccion('2. ¿Quién pidió qué?', ayudaPersonas);
        this._listaPersonas = crearElemento('div', 'lista');
        this._botonAgregarPersona = crearBoton('Agregar persona', 'boton-secundario');
        this._botonRepartir = crearBoton('Repartir según lo que dijeron', 'boton-principal');
        this._seccionPersonas.appendChild(this._listaPersonas);
        this._seccionPersonas.appendChild(this._botonAgregarPersona);
        this._seccionPersonas.appendChild(this._botonRepartir);

        this._seccionReparto = crearSeccion('3. Revisá el reparto', 'Tildá quién se pidió cada cosa. Si la compartieron, tildá a todos los que comieron.');
        this._matriz = crearElemento('div', 'lista');
        this._botonEntreTodos = crearBoton('Lo sin dueño, entre todos', 'boton-secundario');
        this._servicio = crearCampo('Servicio o propina para el mozo (%)', 'numero', '0');
        this._seccionReparto.appendChild(this._matriz);
        this._seccionReparto.appendChild(this._botonEntreTodos);
        this._seccionReparto.appendChild(this._servicio.contenedor);

        this._quienJunta = crearCamposQuienJunta();
        this._botonera = crearBotonera('Volver', 'Calcular');

        this.appendChild(this._titulo);
        this.appendChild(this._nombreCuenta.contenedor);
        this.appendChild(this._seccionTicket);
        this.appendChild(this._seccionPersonas);
        this.appendChild(this._seccionReparto);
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
            return 'Persona ' + (indice + 1);
        }
        return nombre;
    }

    _dibujarItems()
    {
        vaciarNodo(this._listaItems);
        for (let i = 0; i < this._items.length; i++)
        {
            let fila = crearElemento('div', 'fila');
            let descripcion = crearEntradaDeLista('input', this._items[i].descripcion, i, 'descripcion', 'Producto');
            let precio = crearEntradaDeLista('input', escribirNumero(this._items[i].precio), i, 'precio', 'Precio');
            precio.inputMode = 'decimal';
            precio.classList.add('entrada-precio');
            fila.appendChild(descripcion);
            fila.appendChild(precio);
            fila.appendChild(crearBotonDeLista('Quitar', 'quitarItem', i, 'boton-chico'));
            this._listaItems.appendChild(fila);
        }
    }

    _dibujarPersonas()
    {
        vaciarNodo(this._listaPersonas);
        for (let i = 0; i < this._personas.length; i++)
        {
            let tarjeta = crearElemento('div', 'tarjeta-persona');
            let nombre = crearEntradaDeLista('input', this._personas[i].nombre, i, 'nombre', 'Persona ' + (i + 1));
            let dijo = crearEntradaDeLista('textarea', this._personas[i].dijo, i, 'dijo', '¿Qué pidió?');
            let acciones = crearElemento('div', 'fila');
            tarjeta.appendChild(nombre);
            tarjeta.appendChild(dijo);
            if (this._reconocedor !== null)
            {
                let microfono = crearBotonDeLista('Decirlo con la voz', 'microfono', i, 'boton-chico');
                if (this._personaEscuchando === i)
                {
                    microfono.innerText = 'Escuchando...';
                    microfono.classList.add('escuchando');
                }
                acciones.appendChild(microfono);
            }
            acciones.appendChild(crearBotonDeLista('Quitar', 'quitarPersona', i, 'boton-chico'));
            tarjeta.appendChild(acciones);
            this._listaPersonas.appendChild(tarjeta);
        }
    }

    _dibujarReparto()
    {
        vaciarNodo(this._matriz);
        if (this._items.length === 0)
        {
            this._matriz.appendChild(crearElemento('p', 'nota', 'Cuando haya productos, acá vas a ver a quién le toca cada uno.'));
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
            let texto = (item.descripcion || 'Producto') + ' · ' + formatearPesos(item.precio);
            if (item.personas.length === 0)
            {
                texto = texto + ' · sin dueño';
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
        let texto = 'Los productos suman ' + formatearPesos(suma) + '.';
        this._control.classList.remove('alerta');
        if (total > 0 && Math.abs(suma - total) >= 1)
        {
            texto = 'Los productos suman ' + formatearPesos(suma) + ' y el ticket dice ' + formatearPesos(total) + ': revisá que no falte nada.';
            this._control.classList.add('alerta');
        }
        if (sinDuenio > 0)
        {
            texto = texto + ' Hay ' + sinDuenio + ' sin dueño.';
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
        this._estadoTicket.innerText = 'Preparando la foto...';
        achicarImagen(archivo, LADO_MAXIMO_FOTO, CALIDAD_FOTO)
            .then(this._alPrepararFoto.bind(this))
            .catch(this._alFallarFoto.bind(this));
    }

    _alPrepararFoto(imagen)
    {
        this._foto.src = imagen;
        this._fotoDataUrl = imagen;
        mostrarNodo(this._foto, true);
        this._botonFoto.innerText = 'Cambiar la foto';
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
    reconocedor.lang = 'es-AR';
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
            rechazar(new Error('No pude abrir la foto.'));
        };
        lector.onload = function ()
        {
            let imagen = new Image();
            imagen.onerror = function ()
            {
                rechazar(new Error('El archivo no parece una foto.'));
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
