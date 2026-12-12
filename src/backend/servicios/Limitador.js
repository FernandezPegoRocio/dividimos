class LimitadorDePedidos
{
    constructor(maximo, ventanaMs, reloj)
    {
        this._maximo = maximo;
        this._ventanaMs = ventanaMs;
        this._reloj = reloj || Date.now;
        this._pedidos = new Map();
    }

    permitir(clave)
    {
        let ahora = this._reloj();
        let desde = ahora - this._ventanaMs;
        let anteriores = this._pedidos.get(clave) || [];
        let recientes = anteriores.filter(function (momento)
        {
            return momento > desde;
        });
        if (recientes.length >= this._maximo)
        {
            this._pedidos.set(clave, recientes);
            return false;
        }
        recientes.push(ahora);
        this._pedidos.set(clave, recientes);
        this._limpiar(desde);
        return true;
    }

    _limpiar(desde)
    {
        let mapa = this._pedidos;
        mapa.forEach(function (momentos, clave)
        {
            if (momentos.length === 0 || momentos[momentos.length - 1] <= desde)
            {
                mapa.delete(clave);
            }
        });
    }
}

module.exports = { LimitadorDePedidos: LimitadorDePedidos };
