function crearElemento(etiqueta, clase, texto)
{
    let elemento = document.createElement(etiqueta);
    if (clase)
    {
        elemento.classList.add(clase);
    }
    if (texto !== undefined)
    {
        elemento.innerText = texto;
    }
    return elemento;
}

function crearBoton(texto, clase)
{
    let boton = crearElemento('button', clase, texto);
    boton.type = 'button';
    return boton;
}

function crearBotonDeLista(texto, accion, indice, clase)
{
    let boton = crearBoton(texto, clase);
    boton.dataset.accion = accion;
    boton.dataset.indice = String(indice);
    return boton;
}

function crearCampo(etiqueta, tipo, marcador)
{
    let contenedor = crearElemento('label', 'campo');
    let titulo = crearElemento('span', 'campo-titulo', etiqueta);
    let entrada = null;
    if (tipo === 'textarea')
    {
        entrada = document.createElement('textarea');
        entrada.rows = 4;
    }
    else
    {
        entrada = document.createElement('input');
        entrada.type = 'text';
        if (tipo === 'numero')
        {
            entrada.inputMode = 'decimal';
        }
    }
    if (marcador)
    {
        entrada.placeholder = marcador;
    }
    contenedor.appendChild(titulo);
    contenedor.appendChild(entrada);
    return { contenedor: contenedor, titulo: titulo, entrada: entrada };
}

function crearDesplegable(titulo)
{
    let contenedor = crearElemento('details', 'desplegable');
    let resumen = crearElemento('summary', null, titulo);
    let contenido = crearElemento('div', 'desplegable-contenido');
    contenedor.appendChild(resumen);
    contenedor.appendChild(contenido);
    return { contenedor: contenedor, contenido: contenido };
}

function crearCamposQuienJunta()
{
    let contenedor = crearElemento('fieldset', 'grupo');
    let leyenda = crearElemento('legend', null, '¿Quién junta la plata?');
    let nombre = crearCampo('Nombre', 'texto', 'Carla');
    let alias = crearCampo('Alias', 'texto', 'carla.mp');
    contenedor.appendChild(leyenda);
    contenedor.appendChild(nombre.contenedor);
    contenedor.appendChild(alias.contenedor);
    return { contenedor: contenedor, nombre: nombre.entrada, alias: alias.entrada };
}

function completarQuienJunta(campos, quienJunta)
{
    if (campos.nombre.value === '' && quienJunta.nombre)
    {
        campos.nombre.value = quienJunta.nombre;
    }
    if (campos.alias.value === '' && quienJunta.alias)
    {
        campos.alias.value = quienJunta.alias;
    }
}

function crearBotonera(textoVolver, textoSeguir)
{
    let contenedor = crearElemento('div', 'botonera');
    let volver = crearBoton(textoVolver, 'boton-secundario');
    let seguir = crearBoton(textoSeguir, 'boton-principal');
    contenedor.appendChild(volver);
    contenedor.appendChild(seguir);
    return { contenedor: contenedor, volver: volver, seguir: seguir };
}

function vaciarNodo(nodo)
{
    while (nodo.firstChild)
    {
        nodo.removeChild(nodo.firstChild);
    }
}

function mostrarNodo(nodo, visible)
{
    if (visible)
    {
        nodo.classList.remove('oculto');
    }
    else
    {
        nodo.classList.add('oculto');
    }
}
