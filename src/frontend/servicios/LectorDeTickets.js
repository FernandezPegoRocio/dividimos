function sePuedeLeerEnCelular(error)
{
    return error.codigo !== 400 && error.codigo !== 413;
}

function leerTicketConServidor(imagen)
{
    return llamarFuncionRemota('leerTicket', { imagen: imagen })
        .then(function (resultado)
        {
            return { productos: resultado.productos || [], total: resultado.total || 0, conIA: true };
        })
        .catch(function (error)
        {
            error.puedeLeerEnCelular = sePuedeLeerEnCelular(error);
            throw error;
        });
}

function leerTicketEnCelular(imagen, avisar)
{
    return leerEnElCelular(imagen, avisar)
        .then(function (resultado)
        {
            if (!resultado.confiable)
            {
                throw new Error('Desde el celular tampoco se entiende bien la foto: los precios no suman el total.');
            }
            return { productos: resultado.productos, total: resultado.total, conIA: false };
        });
}
