const portapapeles = {
    copiar: function(texto)
    {
        if (!navigator.clipboard)
        {
            return Promise.reject(new Error('Sin portapapeles'));
        }
        return navigator.clipboard.writeText(texto);
    }
};
