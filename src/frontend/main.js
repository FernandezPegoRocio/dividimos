function main()
{
    let modelo = new CuentaModelo();
    let vista = new AplicacionVista();
    let controlador = new AplicacionControlador(vista, modelo);
    controlador.enable();
    document.body.appendChild(vista);
}

window.onload = main;
