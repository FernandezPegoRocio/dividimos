const CLAVE_IDIOMA = 'dividimos_idioma';
const IDIOMAS_DISPONIBLES = ['es', 'en'];
const LANG_POR_IDIOMA = { es: 'es-AR', en: 'en' };

const TEXTOS = {
    es: {
        'app.marca': 'Dividimos',
        'app.titulo': 'Divisor de Gastos',
        'app.eslogan': 'Cuentas claras, alias a la vista.',
        'app.cambiarIdioma': 'Cambiar idioma',
        'comun.entendido': 'Entendido',
        'comun.volver': 'Volver',
        'comun.calcular': 'Calcular',
        'comun.quienJuntaPregunta': '¿Quién junta la plata?',
        'comun.nombre': 'Nombre',
        'comun.nombreEjemplo': 'Carla',
        'comun.alias': 'Alias',
        'comun.aliasEjemplo': 'carla.mp',
        'comun.personaGenerica': 'Persona {n}',
        'comun.producto': 'Producto',
        'comun.precio': 'Precio',
        'comun.quitar': 'Quitar',

        'inicio.titulo': 'Cuentas claras, sin vueltas',
        'inicio.bajada': 'Lo armás vos solo y a los demás les llega por WhatsApp.',
        'inicio.regaloTitulo': 'Regalo entre varios',
        'inicio.regaloDescripcion': 'Juntar plata entre varios: el regalo de la seño, un cumple, una despedida.',
        'inicio.parejoTitulo': 'Partes iguales',
        'inicio.parejoDescripcion': 'Lo más rápido: el total, cuántos son y listo. El asado, la pizza, la nafta.',
        'inicio.cadaUnoTitulo': 'Cada uno lo suyo',
        'inicio.cadaUnoDescripcion': 'La cuenta del bar: foto del ticket y cada uno dice qué pidió.',
        'inicio.seguirUltima': 'Seguir con la última',
        'inicio.repetirUltima': 'Repetir la última',
        'inicio.tenesUnaAbierta': 'Tenés una abierta: {titulo}.',

        'regalo.titulo': 'Regalo entre varios',
        'regalo.paraQue': '¿Para qué es?',
        'regalo.paraQueEjemplo': 'Regalo de la seño',
        'regalo.queSabes': '¿Qué sabés?',
        'regalo.opcionTotal': 'Cuánto sale el regalo',
        'regalo.opcionCuota': 'Cuánto pone cada uno',
        'regalo.montoEjemploTotal': '120000.50',
        'regalo.montoEjemploCuota': '5000.50',
        'regalo.nombres': 'Los que ponen (uno por renglón)',
        'regalo.nombresEjemplo': 'Nati\nAna\nFlor',
        'regalo.quienCompra': '¿Quién compra el regalo? (si es otra persona)',
        'regalo.quienCompraEjemplo': 'Laura',
        'regalo.nota': 'Si la cuenta no da redonda, se redondea para arriba a los $100 y lo que sobra queda a la vista.',

        'parejo.titulo': 'Partes iguales',
        'parejo.queFue': '¿Qué fue?',
        'parejo.queFueEjemplo': 'Asado del sábado',
        'parejo.total': '¿Cuánto salió todo?',
        'parejo.totalEjemplo': '97000.37',
        'parejo.cantidad': '¿Cuántos son?',
        'parejo.cantidadEjemplo': '6',
        'parejo.nombres': '¿Quiénes son? (opcional, un nombre por renglón)',
        'parejo.nombresEjemplo': 'Juli\nTomi\nSofi',
        'parejo.propina': 'Propina para el mozo (%)',
        'parejo.propinaEjemplo': '0',
        'parejo.masOpciones': 'Más opciones: nombre de la cuenta y propina',

        'cadaUno.titulo': 'Cada uno lo suyo',
        'cadaUno.dondeFue': '¿Dónde fue?',
        'cadaUno.dondeFueEjemplo': 'Cena en Güemes',
        'cadaUno.ticketSeccion': '1. El ticket',
        'cadaUno.ticketAyuda': 'Sacale una foto y la app carga los productos sola. La foto se usa solo para leer los precios y no se guarda en ningún lado.',
        'cadaUno.botonFoto': 'Sacarle foto al ticket',
        'cadaUno.botonFotoCambiar': 'Cambiar la foto',
        'cadaUno.fotoAlt': 'Foto del ticket',
        'cadaUno.agregarProducto': 'Agregar un producto',
        'cadaUno.totalLabel': 'Total del ticket',
        'cadaUno.totalEjemplo': 'Lo que dice abajo de todo',
        'cadaUno.releer': 'Volver a leer la foto',
        'cadaUno.leerEnCelular': 'Leerlo desde el celular',
        'cadaUno.preparandoFoto': 'Preparando la foto...',
        'cadaUno.noPudeAbrirFoto': 'No pude abrir la foto.',
        'cadaUno.noEsFoto': 'El archivo no parece una foto.',
        'cadaUno.personasSeccion': '2. ¿Quién pidió qué?',
        'cadaUno.personasAyuda': "Cada uno dice lo que pidió: 'yo me pedí una pinta y la hamburguesa'.",
        'cadaUno.personasAyudaVoz': ' Podés tocar el micrófono y decirlo.',
        'cadaUno.agregarPersona': 'Agregar persona',
        'cadaUno.repartir': 'Repartir según lo que dijeron',
        'cadaUno.quePidio': '¿Qué pidió?',
        'cadaUno.decirloConVoz': 'Decirlo con la voz',
        'cadaUno.escuchando': 'Escuchando...',
        'cadaUno.repartoSeccion': '3. Revisá el reparto',
        'cadaUno.repartoAyuda': 'Tildá quién se pidió cada cosa. Si la compartieron, tildá a todos los que comieron.',
        'cadaUno.sinProductos': 'Cuando haya productos, acá vas a ver a quién le toca cada uno.',
        'cadaUno.sinDuenioSufijo': ' · sin dueño',
        'cadaUno.entreTodos': 'Lo sin dueño, entre todos',
        'cadaUno.servicio': 'Servicio o propina para el mozo (%)',
        'cadaUno.servicioEjemplo': '0',
        'cadaUno.controlSuman': 'Los productos suman {suma}.',
        'cadaUno.controlSumanYTotal': 'Los productos suman {suma} y el ticket dice {total}: revisá que no falte nada.',
        'cadaUno.controlSinDuenio': ' Hay {n} sin dueño.',

        'detalle.compartidoEntre': '(entre {n})',
        'detalle.servicio': 'Servicio {porcentaje}%',
        'nota.parejoPropina': 'La cuenta era {total} y se sumó {porcentaje}% de propina.',
        'nota.ticketNoCuadra': 'Ojo: los productos suman {suma} y el ticket dice {total}.',

        'resultado.modoRegalo': 'Regalo entre varios',
        'resultado.modoParejo': 'Partes iguales',
        'resultado.modoCadaUno': 'Cada uno lo suyo',
        'resultado.modoLinea': '{modo} · Junta la plata {nombre} (alias {alias})',
        'resultado.juntadoDe': '{juntado} de {total}',
        'resultado.yaPusieronTodos': '¡Ya pusieron todos!',
        'resultado.faltanPoner': 'Faltan poner {n}.',
        'resultado.avisoCompraCompleto': 'Ya está todo: pasale {monto} a {nombre} para que compre el regalo.',
        'resultado.avisoCompraPendiente': 'Cuando se complete, {junta} le pasa {monto} a {nombre} para que compre.',
        'resultado.notaSonEntre': 'Son {total} entre {n}: pone cada uno {cuota}.',
        'resultado.notaSobraRegalo': 'Sobra {monto} porque redondeamos para arriba. Sirven para la tarjeta o el moño del regalo.',
        'resultado.notaSobranRegalo': 'Sobran {monto} porque redondeamos para arriba. Sirven para la tarjeta o el moño del regalo.',
        'resultado.notaSobraParejo': 'Sobra {monto} porque redondeamos para arriba, así nadie paga con centavos. Le quedan a quien junta la plata.',
        'resultado.notaSobranParejo': 'Sobran {monto} porque redondeamos para arriba, así nadie paga con centavos. Le quedan a quien junta la plata.',
        'resultado.noConsumio': 'No consumió nada.',
        'resultado.yaPuso': '✓ Ya puso',
        'resultado.faltaPoner': 'Falta poner',
        'resultado.mandarSuParte': 'Mandarle su parte',
        'resultado.juntaLaPlataEtiqueta': 'junta la plata',
        'resultado.comprobanteDe': 'Comprobante de {nombre}',
        'resultado.adjuntarComprobante': 'Adjuntar comprobante',
        'resultado.cambiarComprobante': 'Cambiar comprobante',
        'resultado.quitarComprobante': 'Quitar comprobante',
        'resultado.enlaceGrupo': 'Mandar al grupo por WhatsApp',
        'resultado.enlaceFaltantes': 'Recordarle a los que faltan',
        'resultado.copiarMensaje': 'Copiar el mensaje',
        'resultado.mensajeCopiado': 'Mensaje copiado',
        'resultado.noSePudoCopiar': 'No se pudo copiar',
        'resultado.volverInicio': 'Volver al inicio',
        'resultado.pie': 'Se guarda en este celular, con los comprobantes. Los tildes los ves vos; para que los vean los demás, mandales la lista de nuevo.',
        'resultado.propinaTexto': '¿Te salvó la cuenta? Si querés, tirale unos mangos a nuestro alias:',
        'resultado.copiarAlias': 'Copiar alias',
        'resultado.copiado': 'Copiado',
        'resultado.copialoAMano': 'Copialo a mano',
        'resultado.noGracias': 'No, gracias',

        'error.nombreQuienJunta': 'Poné el nombre de quien junta la plata.',
        'error.aliasQuienJunta': 'Poné el alias de quien junta la plata.',
        'error.regaloNombres': 'Cargá los nombres de los que ponen, uno por renglón.',
        'error.regaloCuota': 'Poné cuánto pone cada uno.',
        'error.regaloMonto': 'Poné cuánto sale el regalo.',
        'error.parejoTotal': 'Poné cuánto salió todo.',
        'error.parejoCantidad': 'Poné cuántos son, o los nombres.',
        'error.parejoPropina': 'La propina no puede ser negativa.',
        'error.cadaUnoSinItems': 'Sacale una foto al ticket o cargá los productos a mano.',
        'error.cadaUnoSinPersonas': 'Agregá a las personas que pidieron.',
        'error.cadaUnoSinDuenio': 'Hay {n} cosas sin dueño. Marcá quién las pidió o dividilas entre todos.',
        'error.repartirSinItems': 'Primero cargá los productos del ticket.',
        'error.repartirSinDecir': 'Que cada uno diga o escriba qué pidió.',
        'error.repartirQuedaron': 'Quedaron {n} cosas sin dueño. Tildalas a mano o dividilas entre todos.',
        'error.comprobanteSinLugar': 'No queda lugar en el celular para otro comprobante. Quitá alguno o probá con una captura más chica.',
        'error.sinConexionServidor': 'No me pude conectar con el servidor.',
        'error.servidorRespondio': 'El servidor respondió con un error ({estado}).',
        'error.sinPortapapeles': 'Sin portapapeles',
        'error.celularSinEntender': 'Desde el celular tampoco se entiende bien la foto: los precios no suman el total.',

        'lectura.servidorInicio': 'Leyendo el ticket… La primera vez del día puede tardar hasta un minuto.',
        'lectura.celularInicio': 'Leyendo desde el celular… La primera vez baja unos 30 MB y puede tardar unos minutos.',
        'lectura.sinProductos': 'No encontré productos en la foto. Probá con otra más nítida o cargalos a mano.',
        'lectura.encontreConIA': 'Listo: encontré {n} productos. Revisá que los precios estén bien.',
        'lectura.encontreEnCelular': 'Lo leí desde el celular: encontré {n} productos. Revisalos con cuidado.',
        'lectura.sufijoErrorManual': ' Podés cargar los productos a mano.',
        'lectura.sufijoErrorCelular': ' Podés cargar los productos a mano o probar leerlo desde el celular, que baja unos 30 MB.',

        'ocr.noSePudoBajar': 'No se pudo bajar el lector del celular. Revisá la conexión.',
        'ocr.bajandoLector': 'Bajando el lector…',
        'ocr.bajandoPaso': 'Bajando el lector ({paso} de 2): {mb} MB…',
        'ocr.preparandoLector': 'Preparando el lector… (baja unos 11 MB más la primera vez)',
        'ocr.noSePudoAbrirFoto': 'No se pudo abrir la foto.',
        'ocr.tardoDemasiado': 'El celular tardó demasiado en leer la foto.',
        'ocr.leyendoFoto': 'Leyendo la foto… puede tardar hasta un minuto.',

        'erroresServidor.ERROR_SERVIDOR': 'Algo falló en el servidor. Probá de nuevo.',
        'erroresServidor.FOTO_MUY_PESADA': 'La foto es muy pesada. Probá con una más chica.',
        'erroresServidor.JSON_INVALIDO': 'El pedido no es un JSON válido.',
        'erroresServidor.CONEXION_CORTADA': 'Se cortó la conexión mientras llegaba el pedido.',
        'erroresServidor.ORIGEN_NO_PERMITIDO': 'Este servidor solo atiende a la app Dividimos.',
        'erroresServidor.SOLO_POST': 'Solo se aceptan pedidos POST.',
        'erroresServidor.FUNCION_INEXISTENTE': 'No existe la función {funcion}.',
        'erroresServidor.DEMASIADOS_TICKETS': 'Se leyeron muchos tickets seguidos. Esperá un minuto y probá de nuevo.',
        'erroresServidor.PEDIDO_INVALIDO': 'El pedido tiene que ser un objeto JSON.',
        'erroresServidor.FALTA_FOTO': 'Falta la foto del ticket.',
        'erroresServidor.NO_ES_FOTO': 'El archivo no parece una foto (se aceptan JPG, PNG o WEBP).',
        'erroresServidor.IA_SIN_PRODUCTOS': 'La IA no devolvió la lista de productos.',
        'erroresServidor.IA_RESPUESTA_VACIA': 'La IA devolvió una respuesta vacía.',
        'erroresServidor.IA_JSON_INVALIDO': 'La IA no devolvió un JSON válido.',
        'erroresServidor.IA_SIN_CLAVE': 'El servidor no tiene configurada la clave de {proveedor}.',
        'erroresServidor.IA_SIN_CONEXION': 'No me pude conectar con la IA. Probá de nuevo en un rato.',
        'erroresServidor.IA_ERROR_RESPUESTA': 'La IA respondió con un error ({estado}).',

        'wa.alias': 'Pasalo al alias {alias} ({nombre}).',
        'wa.cadaUnoEncabezado': 'Cada uno pone lo suyo:',
        'wa.juntaLaPlata': ' (junta la plata)',
        'wa.yaPuso': ' (ya puso)',
        'wa.poneCadaUno': 'Pone cada uno {cuota}.',
        'wa.yaPusieron': 'Ya pusieron: {nombres}.',
        'wa.faltanPoner': 'Faltan poner: {nombres}.',
        'wa.recordatorio': 'Recordatorio de {titulo}. Faltan poner:',
        'wa.gracias': '¡Gracias!',
        'wa.holaPersona': 'Hola {nombre}! Para {titulo} te toca poner {monto}.'
    },
    en: {
        'app.marca': 'Dividimos',
        'app.titulo': 'Expense Splitter',
        'app.eslogan': 'Clear accounts, alias in plain sight.',
        'app.cambiarIdioma': 'Change language',
        'comun.entendido': 'Got it',
        'comun.volver': 'Back',
        'comun.calcular': 'Calculate',
        'comun.quienJuntaPregunta': 'Who is collecting the money?',
        'comun.nombre': 'Name',
        'comun.nombreEjemplo': 'Carla',
        'comun.alias': 'Alias',
        'comun.aliasEjemplo': 'carla.mp',
        'comun.personaGenerica': 'Person {n}',
        'comun.producto': 'Item',
        'comun.precio': 'Price',
        'comun.quitar': 'Remove',

        'inicio.titulo': 'Clear accounts, no fuss',
        'inicio.bajada': 'You set it up and everyone else gets it on WhatsApp.',
        'inicio.regaloTitulo': 'Group gift',
        'inicio.regaloDescripcion': 'Chipping in for a gift: for the teacher, a birthday, a send-off.',
        'inicio.parejoTitulo': 'Split evenly',
        'inicio.parejoDescripcion': 'The fastest way: the total, how many of you, done. Barbecue, pizza, gas.',
        'inicio.cadaUnoTitulo': 'Pay for what you had',
        'inicio.cadaUnoDescripcion': 'The bar bill: photo of the receipt and everyone says what they ordered.',
        'inicio.seguirUltima': 'Continue the last one',
        'inicio.repetirUltima': 'Repeat the last one',
        'inicio.tenesUnaAbierta': 'You have an open one: {titulo}.',

        'regalo.titulo': 'Group gift',
        'regalo.paraQue': 'What is it for?',
        'regalo.paraQueEjemplo': "Teacher's gift",
        'regalo.queSabes': 'What do you know?',
        'regalo.opcionTotal': 'How much the gift costs',
        'regalo.opcionCuota': 'How much each person puts in',
        'regalo.montoEjemploTotal': '120000.50',
        'regalo.montoEjemploCuota': '5000.50',
        'regalo.nombres': 'Who is chipping in (one per line)',
        'regalo.nombresEjemplo': 'Nati\nAna\nFlor',
        'regalo.quienCompra': 'Who is buying the gift? (if someone else)',
        'regalo.quienCompraEjemplo': 'Laura',
        'regalo.nota': 'If the numbers do not come out round, each share is rounded up to $100 and the leftover stays visible.',

        'parejo.titulo': 'Split evenly',
        'parejo.queFue': 'What was it?',
        'parejo.queFueEjemplo': 'Saturday barbecue',
        'parejo.total': 'How much was everything?',
        'parejo.totalEjemplo': '97000.37',
        'parejo.cantidad': 'How many people?',
        'parejo.cantidadEjemplo': '6',
        'parejo.nombres': 'Who are they? (optional, one name per line)',
        'parejo.nombresEjemplo': 'Juli\nTomi\nSofi',
        'parejo.propina': 'Tip for the server (%)',
        'parejo.propinaEjemplo': '0',
        'parejo.masOpciones': 'More options: account name and tip',

        'cadaUno.titulo': 'Pay for what you had',
        'cadaUno.dondeFue': 'Where was it?',
        'cadaUno.dondeFueEjemplo': 'Dinner in Güemes',
        'cadaUno.ticketSeccion': '1. The receipt',
        'cadaUno.ticketAyuda': 'Take a photo and the app loads the items on its own. The photo is only used to read the prices and is not stored anywhere.',
        'cadaUno.botonFoto': 'Take a photo of the receipt',
        'cadaUno.botonFotoCambiar': 'Change the photo',
        'cadaUno.fotoAlt': 'Photo of the receipt',
        'cadaUno.agregarProducto': 'Add an item',
        'cadaUno.totalLabel': 'Receipt total',
        'cadaUno.totalEjemplo': 'What it says at the very bottom',
        'cadaUno.releer': 'Read the photo again',
        'cadaUno.leerEnCelular': 'Read it on the phone',
        'cadaUno.preparandoFoto': 'Getting the photo ready...',
        'cadaUno.noPudeAbrirFoto': 'I could not open the photo.',
        'cadaUno.noEsFoto': 'That file does not look like a photo.',
        'cadaUno.personasSeccion': '2. Who ordered what?',
        'cadaUno.personasAyuda': "Everyone says what they ordered: 'I had a beer and the burger'.",
        'cadaUno.personasAyudaVoz': ' You can tap the microphone and say it.',
        'cadaUno.agregarPersona': 'Add person',
        'cadaUno.repartir': 'Split based on what they said',
        'cadaUno.quePidio': 'What did they order?',
        'cadaUno.decirloConVoz': 'Say it out loud',
        'cadaUno.escuchando': 'Listening...',
        'cadaUno.repartoSeccion': '3. Check the split',
        'cadaUno.repartoAyuda': 'Tap who ordered each thing. If it was shared, tap everyone who had some.',
        'cadaUno.sinProductos': 'Once there are items, you will see here who gets each one.',
        'cadaUno.sinDuenioSufijo': ' · unassigned',
        'cadaUno.entreTodos': 'Unassigned ones, split among everyone',
        'cadaUno.servicio': 'Service charge or server tip (%)',
        'cadaUno.servicioEjemplo': '0',
        'cadaUno.controlSuman': 'Items add up to {suma}.',
        'cadaUno.controlSumanYTotal': 'Items add up to {suma} and the receipt says {total}: check that nothing is missing.',
        'cadaUno.controlSinDuenio': ' There are {n} unassigned items.',

        'detalle.compartidoEntre': '(shared by {n})',
        'detalle.servicio': 'Service {porcentaje}%',
        'nota.parejoPropina': 'The bill was {total} and a {porcentaje}% tip was added.',
        'nota.ticketNoCuadra': 'Watch out: items add up to {suma} but the receipt says {total}.',

        'resultado.modoRegalo': 'Group gift',
        'resultado.modoParejo': 'Split evenly',
        'resultado.modoCadaUno': 'Pay for what you had',
        'resultado.modoLinea': '{modo} · {nombre} is collecting the money (alias {alias})',
        'resultado.juntadoDe': '{juntado} of {total}',
        'resultado.yaPusieronTodos': 'Everyone has paid!',
        'resultado.faltanPoner': '{n} still to pay.',
        'resultado.avisoCompraCompleto': 'All set: pass {monto} to {nombre} so they can buy the gift.',
        'resultado.avisoCompraPendiente': 'When it is complete, {junta} passes {monto} to {nombre} so they can buy it.',
        'resultado.notaSonEntre': 'That is {total} split among {n}: each person puts in {cuota}.',
        'resultado.notaSobraRegalo': 'There is {monto} left over because we rounded up. It can go to the card or the gift bow.',
        'resultado.notaSobranRegalo': 'There is {monto} left over because we rounded up. It can go to the card or the gift bow.',
        'resultado.notaSobraParejo': 'There is {monto} left over because we rounded up, so nobody pays in cents. It stays with whoever collected the money.',
        'resultado.notaSobranParejo': 'There is {monto} left over because we rounded up, so nobody pays in cents. It stays with whoever collected the money.',
        'resultado.noConsumio': 'Did not order anything.',
        'resultado.yaPuso': '✓ Paid',
        'resultado.faltaPoner': 'Still to pay',
        'resultado.mandarSuParte': 'Send them their share',
        'resultado.juntaLaPlataEtiqueta': 'collecting the money',
        'resultado.comprobanteDe': 'Receipt from {nombre}',
        'resultado.adjuntarComprobante': 'Attach receipt',
        'resultado.cambiarComprobante': 'Change receipt',
        'resultado.quitarComprobante': 'Remove receipt',
        'resultado.enlaceGrupo': 'Send to the group on WhatsApp',
        'resultado.enlaceFaltantes': 'Remind those who still owe',
        'resultado.copiarMensaje': 'Copy the message',
        'resultado.mensajeCopiado': 'Message copied',
        'resultado.noSePudoCopiar': 'Could not copy',
        'resultado.volverInicio': 'Back to start',
        'resultado.pie': 'Saved on this phone, receipts included. You can see the check marks; to share them, send the list again.',
        'resultado.propinaTexto': 'Did this bill save you? If you like, throw a few bucks our way at our alias:',
        'resultado.copiarAlias': 'Copy alias',
        'resultado.copiado': 'Copied',
        'resultado.copialoAMano': 'Copy it by hand',
        'resultado.noGracias': 'No, thanks',

        'error.nombreQuienJunta': 'Enter the name of the person collecting the money.',
        'error.aliasQuienJunta': 'Enter the alias of the person collecting the money.',
        'error.regaloNombres': 'Enter the names of who is chipping in, one per line.',
        'error.regaloCuota': 'Enter how much each person puts in.',
        'error.regaloMonto': 'Enter how much the gift costs.',
        'error.parejoTotal': 'Enter how much everything cost.',
        'error.parejoCantidad': 'Enter how many people there are, or their names.',
        'error.parejoPropina': 'The tip cannot be negative.',
        'error.cadaUnoSinItems': 'Take a photo of the receipt or type the items by hand.',
        'error.cadaUnoSinPersonas': 'Add the people who ordered.',
        'error.cadaUnoSinDuenio': 'There are {n} unassigned items. Tap who ordered them or split them among everyone.',
        'error.repartirSinItems': 'First load the receipt items.',
        'error.repartirSinDecir': 'Have each person say or type what they ordered.',
        'error.repartirQuedaron': '{n} items were left unassigned. Tap them by hand or split them among everyone.',
        'error.comprobanteSinLugar': 'No room left on the phone for another receipt. Remove one or try a smaller screenshot.',
        'error.sinConexionServidor': 'I could not connect to the server.',
        'error.servidorRespondio': 'The server responded with an error ({estado}).',
        'error.sinPortapapeles': 'No clipboard available',
        'error.celularSinEntender': 'The photo could not be read on the phone either: the prices do not add up to the total.',

        'lectura.servidorInicio': 'Reading the receipt… First time today can take up to a minute.',
        'lectura.celularInicio': 'Reading on the phone… First time downloads about 30 MB and may take a few minutes.',
        'lectura.sinProductos': 'I did not find any items in the photo. Try a clearer one or type them by hand.',
        'lectura.encontreConIA': 'Done: I found {n} items. Check that the prices are right.',
        'lectura.encontreEnCelular': 'Read on the phone: I found {n} items. Check them carefully.',
        'lectura.sufijoErrorManual': ' You can type the items by hand.',
        'lectura.sufijoErrorCelular': ' You can type the items by hand or try reading it on the phone, which downloads about 30 MB.',

        'ocr.noSePudoBajar': 'Could not download the on-phone reader. Check your connection.',
        'ocr.bajandoLector': 'Downloading the reader…',
        'ocr.bajandoPaso': 'Downloading the reader (step {paso} of 2): {mb} MB…',
        'ocr.preparandoLector': 'Getting the reader ready… (downloads about 11 MB more the first time)',
        'ocr.noSePudoAbrirFoto': 'Could not open the photo.',
        'ocr.tardoDemasiado': 'The phone took too long reading the photo.',
        'ocr.leyendoFoto': 'Reading the photo… it may take up to a minute.',

        'erroresServidor.ERROR_SERVIDOR': 'Something went wrong on the server. Please try again.',
        'erroresServidor.FOTO_MUY_PESADA': 'The photo is too large. Try a smaller one.',
        'erroresServidor.JSON_INVALIDO': 'The request was not valid JSON.',
        'erroresServidor.CONEXION_CORTADA': 'The connection dropped while sending the request.',
        'erroresServidor.ORIGEN_NO_PERMITIDO': 'This server only serves the Dividimos app.',
        'erroresServidor.SOLO_POST': 'Only POST requests are accepted.',
        'erroresServidor.FUNCION_INEXISTENTE': 'That function does not exist: {funcion}.',
        'erroresServidor.DEMASIADOS_TICKETS': 'Too many receipts read in a row. Wait a minute and try again.',
        'erroresServidor.PEDIDO_INVALIDO': 'The request must be a JSON object.',
        'erroresServidor.FALTA_FOTO': 'The receipt photo is missing.',
        'erroresServidor.NO_ES_FOTO': 'That file does not look like a photo (JPG, PNG or WEBP are accepted).',
        'erroresServidor.IA_SIN_PRODUCTOS': 'The AI did not return the list of items.',
        'erroresServidor.IA_RESPUESTA_VACIA': 'The AI returned an empty response.',
        'erroresServidor.IA_JSON_INVALIDO': 'The AI did not return valid JSON.',
        'erroresServidor.IA_SIN_CLAVE': 'The server is not configured with the {proveedor} key.',
        'erroresServidor.IA_SIN_CONEXION': 'I could not connect to the AI. Please try again in a while.',
        'erroresServidor.IA_ERROR_RESPUESTA': 'The AI responded with an error ({estado}).',

        'wa.alias': 'Send it to the alias {alias} ({nombre}).',
        'wa.cadaUnoEncabezado': 'Each person pays for their own:',
        'wa.juntaLaPlata': ' (collecting the money)',
        'wa.yaPuso': ' (already paid)',
        'wa.poneCadaUno': 'Each person puts in {cuota}.',
        'wa.yaPusieron': 'Already paid: {nombres}.',
        'wa.faltanPoner': 'Still to pay: {nombres}.',
        'wa.recordatorio': 'Reminder about {titulo}. Still to pay:',
        'wa.gracias': 'Thank you!',
        'wa.holaPersona': 'Hi {nombre}! For {titulo}, you owe {monto}.'
    }
};

function idiomaGuardado()
{
    let guardado = null;
    try
    {
        guardado = localStorage.getItem(CLAVE_IDIOMA);
    }
    catch (error)
    {
        guardado = null;
    }
    return IDIOMAS_DISPONIBLES.indexOf(guardado) !== -1 ? guardado : 'es';
}

function guardarIdioma(idioma)
{
    try
    {
        localStorage.setItem(CLAVE_IDIOMA, idioma);
    }
    catch (error)
    {
    }
}

let idiomaActual = idiomaGuardado();

function obtenerIdioma()
{
    return idiomaActual;
}

function establecerIdioma(idioma)
{
    idiomaActual = IDIOMAS_DISPONIBLES.indexOf(idioma) !== -1 ? idioma : 'es';
    guardarIdioma(idiomaActual);
    if (typeof document !== 'undefined')
    {
        document.documentElement.lang = LANG_POR_IDIOMA[idiomaActual];
        document.title = traducir('app.titulo');
    }
}

function existeTexto(clave)
{
    return (TEXTOS[idiomaActual] && TEXTOS[idiomaActual][clave] !== undefined) || TEXTOS.es[clave] !== undefined;
}

function traducir(clave, parametros)
{
    let texto = TEXTOS[idiomaActual] ? TEXTOS[idiomaActual][clave] : undefined;
    if (texto === undefined)
    {
        texto = TEXTOS.es[clave];
    }
    if (texto === undefined)
    {
        return clave;
    }
    if (!parametros)
    {
        return texto;
    }
    return texto.replace(/\{(\w+)\}/g, function (coincidencia, nombre)
    {
        return parametros[nombre] !== undefined ? parametros[nombre] : coincidencia;
    });
}

if (typeof document !== 'undefined')
{
    document.documentElement.lang = LANG_POR_IDIOMA[idiomaActual];
}
