const whatsapp = {
    enlace: function(texto)
    {
        return 'https://wa.me/?text=' + encodeURIComponent(texto);
    },
    abrir: function(texto)
    {
        window.open(this.enlace(texto), '_blank');
    }
};
