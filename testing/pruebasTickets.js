const TICKET_BAR = [
    'BAR LA FAROLA',
    'Mesa 4  Mozo: Juan',
    'PINTA IPA $4.500',
    'HAMBURGUESA 12.500,00',
    '2 x PAPAS CHEDDAR 12.000',
    'SUBTOTAL $29.000',
    'Servicio 10% 2.900',
    'TOTAL $31.900'
].join('\n');

const TICKET_VEA = [
    'CENCOSUD S.A.',
    'CUIT: 30590360763 - IIBB - CM: 902-30590360763',
    'DOM.COM. Edison 1118',
    'DOM.LEGAL: SUIPACHA 1111 PISO 18 CABA',
    'INICIO ACTIVIDAD: 16/09/1980',
    '11/12/2026 17:59:52 NRO.COMP: 00905-00076762',
    'NRO.TIENDA: 241 NRO.CAJA: 60',
    'NRO.TICKET: 34 CAJERO: 99024160',
    'chocolate AGUILA 70% cacao 130gr PAQ 13 (21,00) 23.580,00',
    '2x11.790,00 / 7790580124397',
    '40% GOLOSINAS -9.432,00',
    'Noquis de papa LA MOLISANA x500gr PAQ 5 (21,00) 17.970,00',
    '3x5.990,00 / 8004690203002',
    '35% LA MOLISANA -6.289,50',
    'Postre MANTECOL bajo en sodio 404g PAQ (21,00) 20.780,00',
    '2x10.390,00 / 7622201812713',
    '35% FIESTAS -7.273,00',
    'Cafe saquitos CUISINE & CO NBE MP 90gr (21,00) 10.780,00',
    '2x5.390,00 / 7792052090872',
    '35% CUISINE MP -3.773,00',
    'Lechuga Capuchina S/E 1 Kg Capuchina (10,50) 1.684,18',
    '0,624x2.699,00 / 72160',
    'Lechuga Capuchina S/E 1 Kg Capuchina (10,50) 1.819,13',
    '0,674x2.699,00 / 72160',
    'Lomo de atun en aceite vegetal Cuisine (21,00) 17.560,00',
    '4x4.390,00 / 7792052170819',
    '35% CONSERVAS -6.146,00',
    'Sanitizante c/Microesferas Fresia FC BO (21,00) 2.190,00',
    '1x2.190,00 / 7792052067089',
    '35% FAMILYCAREMP -766,50',
    'Arvejas INALPA Secas Remojadas x300gr L (21,00) 2.960,00',
    '4x740,00 / 7792350067019',
    '35% CONSERVAS -1.036,00',
    'Papas Fritas PRINGLES Queso x109gs CJA (21,00) 6.190,00',
    '1x6.190,00 / 7896004009179',
    '50% LIQUIDA SM241 -3.095,00',
    'Barra INTEGRA avena caju arand 41g CJA (21,00) 7.560,00',
    '4x1.890,00 / 7798343751019',
    '70% LIQUIDA SM241 -5.292,00',
    'barra proteica INTEGRA ban ddl afa 41gr (21,00) 5.180,00',
    '2x2.590,00 / 7798343751736',
    '70% LIQUIDA SM241 -3.626,00',
    'SUBTOTAL SIN DESCUENTOS 118.253,31',
    'DESCUENTOS',
    '40% GOLOSINAS -9.432,00',
    'TOTAL DESCUENTOS -46.729,00',
    'TOTAL 71.524,31',
    'IVA Contenido 12.138,19',
    'OTROS IMPUESTOS NACIONALES INDIRECTOS 0,00'
].join('\n');

const TICKET_COLUMNAS = [
    'CANT DESCRIPCION P.UNIT IMPORTE',
    '2 PINTA IPA 4.500 9.000',
    '1 PAPAS RUSTICAS 6.000 6.000',
    '3 EMPANADA CARNE 1.800 5.400',
    'TOTAL 20.400'
].join('\n');

const TICKET_CANTIDAD_ARRIBA = [
    'COTO C.I.C.S.A.',
    '2 x 1.250,00',
    'LECHE LA SERENISIMA 1L 2.500,00',
    'PAN LACTAL BIMBO 3.100,00',
    '0,850 kg x 8.990,00',
    'QUESO CREMOSO 7.641,50',
    'TOTAL 13.241,50'
].join('\n');

const TICKET_CALIFORNIA = [
    'BOULEVARD',
    'ONE MISSION STREET',
    'SAN FRANCISCO, CA 94105',
    '(415) 543-6084',
    'DINING ROOM',
    '1019 KEN',
    'Tbl 64/1 Chk 9458 Gst 2',
    'Feb15\'06 07:20PM',
    '1 HENDRIKS 8.00',
    '1 BOURBON MANHATN 8.75',
    '1 D SOUP 13.75',
    '1 D ABALONE 19.50',
    '1 D LOBSTER LINGUI 18.75',
    '1 D SHORTRIB 17.50',
    '1 D SWEETBREADS 17.25',
    '1 D LAMB 32.00',
    '1 D PORK 31.00',
    '1 1/2 GL-3 SAINTS PN 5.50',
    '1 1/2 GL SAUV BLANC 4.25',
    '1 1/2 GL-BAROLO 9.75',
    '1 1/2 G- UNTI SYRAH 5.50',
    '1 POTRERO 10.50',
    '1 G-CASTELNAU 9.00',
    '1 D BANANAS FOSTER 9.50',
    '1 D TRIO 9.75',
    'SUBTOTAL 230.25',
    'Tax 19.57',
    'Total 249.32'
].join('\n');

const TICKET_WOOLWORTHS = [
    'Woolworths',
    'WOOLWORTHS TAX INVOICE - ABN 88 000 014 675',
    '*NW SANDWICH CLASSIC EGG & LETTUCE 6.00',
    'APPLE PINK LADY',
    '0.217 kg NET @ $3.90/kg 0.85',
    'MACRO ORGANIC FRESH MILK LOW FAT 1L 2.20',
    'BANANA CAVENDISH',
    '0.572 kg NET @ $2.50/kg 1.43',
    '*GOLDEN PIKELET BITES 16PK 140GM 3.99',
    '*GOLDEN PIKELETS 8 PK 200GM 3.99',
    'GOLDEN PANCAK OFFER -1.98',
    '6 SUBTOTAL $16.48'
].join('\n');

const TICKET_ITALIA = [
    'DOCUMENTO COMMERCIALE',
    'DESCRIZIONE IVA Prezzo(€)',
    '6 X 0,22',
    'ACQUA S.ANGELO NATUR 22,00% 1,32',
    'MILK PRO PORRIDGE AV 10,00% 1,65',
    'MILK PRO PORRIDGE AV 10,00% 1,65',
    'LINDT TAVOLETTA LATT 10,00% 2,85',
    'CRIK CROK STILE FATT 10,00% 2,85',
    '0,5484kg x E 2,79/kg',
    'MELE GRANNY SMITH [C 4,00% 1,53',
    'TOTALE COMPLESSIVO 11,85',
    'di cui IVA 1,12'
].join('\n');

const TICKET_POLONIA = [
    'Jeronimo Martins Polska S.A.',
    'NIP 779-10-11-327',
    '2020-01-09 13:18 427351',
    'PARAGON FISKALNY',
    'ChlebPszen-Zyt550g C 1 x1,99 1,99C',
    'SerZSwiat.150g C 1 x3,29 3,29C',
    'PolecdwLos100g C 1 x4,99 4,99C',
    'Rabat -2,00',
    '2,99C',
    'SPRZEDAZ OPODATK. C 8,27',
    'PTU C 5,00 % 0,39',
    'SUMA PTU 0,39',
    'SUMA PLN 8,27'
].join('\n');

const TICKET_VEA_PADDLE = [
    'VeaEdison',
    'CENCOSUD.S.A. EAN 40 07817',
    'CUIT:30590360763-IIBB-CM:902-30590360763',
    'DOM.COM. Ed1SOn 1118',
    'Mar del Plata Buenos Aires',
    'DOM.LEGAL:SUIPACHA1111 PIS0 1 CABA 104118',
    'INICI0 ACIIVIDAD:16/09/1980',
    'TVA RESPONSABLE INSCRIPTO',
    '11712/2026 17459:52 NRO.C0HP:00905-00076762 A 100-2',
    'NRO.TIENDA:241 NRO.CAJA:60',
    'NRO.TICKET:34 CAJER0:99024160',
    'COND.VENTA:CONTADD 20',
    'FACTURAB',
    'ORIGINAL(COd.006)',
    'Consumidor Final',
    'chocolate AGUILA 70% cacan 130gr PAQ 13(21.00)',
    '2x11.790,00 / 7790580124397 23.580,00',
    '-9.432,00',
    '40%GOLOSINAS',
    'Noguis de papa LAMOLISANA x5OOgr PAQ5(21.00)',
    '3x5.990,00/8004690203002 17.970,00',
    '-6.289,50',
    '35%LA MOLISANA',
    'PostreMANTECOLbai0endio404g PA(2100)',
    '2x10.390,00/7622201812713 20.780.00',
    '-7.273,00',
    '35%FIESTAS',
    'Cafe Saquitos CUISINE &CO NBE MP 9Ogr( (21.00)',
    '2X5.390.00/ 7792052090872 10.780,00',
    '-3.773,00',
    '35%CUISINEMP',
    'Lechuga Capuchina S/E1 Kg Capuchina (10.50)',
    '0,624x2.699,00/72160 1.684,18',
    'Lechuga Capuchina_S/E1 Kg Capuchina (10,50)',
    '0,674x2.699,00 /72160 1.819,13',
    '(21,00)',
    'Lomo de atun en aceite vegetal Cuisine(',
    '4x4.390,00/ 7792052170819 17.560,00',
    '35%CONSERVAS -6.146,00',
    'Fresia FC B0 (21.00)',
    'Sanitizante c/Microesferas',
    '1x2.190.00_/7792052067089 2.190.00',
    '35%FAMILYCAREMP 766,50',
    'Arvejas INALPA Secas Remojadas x300gr L (21,00)',
    '4x740,00_/7792350067019 2.960,00',
    '35%CONSERVAS -1.036,00',
    'Papas Fritas PRINGLES QuesO x109gs CJA (21,00)',
    '1x6.190,00/_7896004009179 6.190,00',
    '50%LIQUIDA SM241 -3.095,00',
    'Barra INTEGRA_avena caju arand 41g CJA (21,00)',
    '4x1.890,00/ 7798343751019 7.560,00',
    '70%LIQUIDA SM241 -5.292,00',
    'barra proteica INTEGRA ban ddl afa 41gr (21,00)',
    '2x2.590,00/ 7798343751736 5.180.00',
    '70%LIQUIDA\'SM241 -3.626,00',
    'SUBTOTAL SIN DESCUENTOS 118.253,31',
    'DESCUENTOS',
    '40%GOLOSINAS -9:432,00',
    'TOTAL DESCUENTOS -46.729,00',
    'TOTAL 71.524,31',
    'IVA Contenido 12.138,19'
].join('\n');

const TICKET_ILEGIBLE = [
    'LÁ A? 7 5 y 50% LIQUIDA SM241 3.095,00',
    'HE E 4x1 .890,00 / 7798343751019',
    'PLAGA AAA 70% LIQUIDA sM241 -5 292,00',
    'ESG 40% GOLOSINAS -9:432,00',
    'O PA Mar del Plata Buenos Aires L 4',
    'EA HA É AA ZA Barra INTEGRA mena cado gr 419 CJA 210000',
    '> LA AD TOTAL 71.524,31'
].join('\n');

function sumarPrecios(productos)
{
    let suma = 0;
    for (let i = 0; i < productos.length; i++)
    {
        suma = suma + productos[i].precio;
    }
    return Math.round(suma * 100) / 100;
}

function nombres(productos)
{
    let lista = [];
    for (let i = 0; i < productos.length; i++)
    {
        lista.push(productos[i].nombre);
    }
    return lista;
}

function probarLecturaDeTickets()
{
    comprobar('Importes: formatos de Argentina y de afuera', [leerImporte('4.500'), leerImporte('4.500,00'), leerImporte('1.684,18'), leerImporte('8.75'), leerImporte('1,234.56'), leerImporte('6000')], [4500, 4500, 1684.18, 8.75, 1234.56, 6000]);
    comprobar('Números con decimales vuelven igual al campo', convertirNumero(escribirNumero(1684.18)), 1684.18);
    comprobar('Ticket a ítems: cada producto sin dueño', convertirProductosEnItems([{ nombre: 'Pinta', precio: 4500 }]), [{ descripcion: 'Pinta', precio: 4500, personas: [] }]);
    comprobar('Texto vacío: no inventa nada', leerTextoDeTicket(''), { productos: [], total: 0, confiable: false });

    let bar = leerTextoDeTicket(TICKET_BAR);
    comprobar('Bar: productos y cantidad al principio', nombres(bar.productos), ['PINTA IPA', 'HAMBURGUESA', 'PAPAS CHEDDAR', 'PAPAS CHEDDAR']);
    comprobar('Bar: precios', [bar.productos[0].precio, bar.productos[1].precio, bar.productos[2].precio], [4500, 12500, 6000]);
    comprobar('Bar: total y lectura confiable', [bar.total, bar.confiable], [31900, true]);

    let vea = leerTextoDeTicket(TICKET_VEA);
    comprobar('Vea: un renglón por unidad (27)', vea.productos.length, 27);
    comprobar('Vea: nombre sin la marca de IVA', vea.productos[0].nombre, 'chocolate AGUILA 70% cacao 130gr PAQ 13');
    comprobar('Vea: chocolate con el 40% descontado', vea.productos[0].precio, 7074);
    comprobar('Vea: la lechuga por peso es una sola', vea.productos[9].precio, 1684.18);
    comprobar('Vea: suma y total iguales', [sumarPrecios(vea.productos), vea.total, vea.confiable], [71524.31, 71524.31, true]);

    let columnas = leerTextoDeTicket(TICKET_COLUMNAS);
    comprobar('Columnas: saca el precio unitario del nombre', nombres(columnas.productos), ['PINTA IPA', 'PINTA IPA', 'PAPAS RUSTICAS', 'EMPANADA CARNE', 'EMPANADA CARNE', 'EMPANADA CARNE']);
    comprobar('Columnas: suma el total', [sumarPrecios(columnas.productos), columnas.confiable], [20400, true]);

    let arriba = leerTextoDeTicket(TICKET_CANTIDAD_ARRIBA);
    comprobar('Cantidad arriba: dos leches, un pan y un queso por peso', nombres(arriba.productos), ['LECHE LA SERENISIMA 1L', 'LECHE LA SERENISIMA 1L', 'PAN LACTAL BIMBO', 'QUESO CREMOSO']);
    comprobar('Cantidad arriba: suma el total', [sumarPrecios(arriba.productos), arriba.confiable], [13241.5, true]);

    let california = leerTextoDeTicket(TICKET_CALIFORNIA);
    comprobar('California: deja afuera el encabezado', california.productos.length, 17);
    comprobar('California: primer producto', [california.productos[0].nombre, california.productos[0].precio], ['HENDRIKS', 8]);
    comprobar('California: suma el subtotal y lee el total', [sumarPrecios(california.productos), california.total, california.confiable], [230.25, 249.32, true]);

    let woolworths = leerTextoDeTicket(TICKET_WOOLWORTHS);
    comprobar('Woolworths: nombre de arriba para lo que va por peso', nombres(woolworths.productos), ['NW SANDWICH CLASSIC EGG & LETTUCE', 'APPLE PINK LADY', 'MACRO ORGANIC FRESH MILK LOW FAT 1L', 'BANANA CAVENDISH', 'GOLDEN PIKELET BITES 16PK 140GM', 'GOLDEN PIKELETS 8 PK 200GM']);
    comprobar('Woolworths: la oferta se descuenta', woolworths.productos[5].precio, 2.01);
    comprobar('Woolworths: sin TOTAL usa el subtotal', [sumarPrecios(woolworths.productos), woolworths.total, woolworths.confiable], [16.48, 16.48, true]);

    let italia = leerTextoDeTicket(TICKET_ITALIA);
    comprobar('Italia: seis aguas a 0,22 y las manzanas por peso', [italia.productos.length, italia.productos[0].nombre, italia.productos[0].precio, italia.productos[10].nombre], [11, 'ACQUA S.ANGELO NATUR', 0.22, 'MELE GRANNY SMITH']);
    comprobar('Italia: suma el total', [sumarPrecios(italia.productos), italia.total, italia.confiable], [11.85, 11.85, true]);

    let polonia = leerTextoDeTicket(TICKET_POLONIA);
    comprobar('Polonia: tres productos sin la letra del impuesto', nombres(polonia.productos), ['ChlebPszen-Zyt550g', 'SerZSwiat.150g', 'PolecdwLos100g']);
    comprobar('Polonia: el descuento va al último', [polonia.productos[2].precio, sumarPrecios(polonia.productos), polonia.confiable], [2.99, 8.27, true]);

    let veaPaddle = leerTextoDeTicket(TICKET_VEA_PADDLE);
    comprobar('Vea con PaddleOCR: 27 productos y confiable', [veaPaddle.productos.length, veaPaddle.confiable], [27, true]);
    comprobar('Vea con PaddleOCR: suma justo el total', [sumarPrecios(veaPaddle.productos), veaPaddle.total], [71524.31, 71524.31]);
    comprobar('Vea con PaddleOCR: el postre con "20.780.00"', veaPaddle.productos[6].precio, 6753.5);
    comprobar('Vea con PaddleOCR: el descuento sin el menos se descuenta igual', veaPaddle.productos[15].precio, 1423.5);
    comprobar('Vea con PaddleOCR: nombre sin restos de la marca de IVA', [veaPaddle.productos[5].nombre, veaPaddle.productos[7].nombre], ['PostreMANTECOLbai0endio404g PA', 'Cafe Saquitos CUISINE &CO NBE MP 9Ogr']);

    let suiza = leerTextoDeTicket(['Rech.Nr. 4572 30.07.2007/13:29: 17', 'Bar Tisch  7/01', '2xlatte Macchiato a  4.50 CHF 9.00', '1xGloki a 5.00  CHF 5.00', '1xSchweinschnitzel a 22.00 CHF 22.00', '1xChasspatzli a 18.50 CHF 18.50', 'Total: CHF 54.50', 'Incl. 7.6% MwSt 54.50 CHF: 3.85'].join('\n'));
    comprobar('Suiza: cantidad pegada al nombre y sin la mesa', [nombres(suiza.productos), sumarPrecios(suiza.productos), suiza.total, suiza.confiable], [['latte Macchiato', 'latte Macchiato', 'Gloki', 'Schweinschnitzel', 'Chasspatzli'], 54.5, 54.5, true]);

    let cajasTorcidas = [
        { texto: '9.000,00', esquinas: [[400, 112], [480, 114], [480, 134], [400, 132]] },
        { texto: '2 x PINTA IPA', esquinas: [[20, 100], [200, 105], [200, 125], [20, 120]] },
        { texto: 'PAPAS FRITAS', esquinas: [[22, 130], [190, 135], [190, 155], [22, 150]] },
        { texto: '6.500,00', esquinas: [[400, 142], [480, 144], [480, 164], [400, 162]] },
        { texto: 'TOTAL', esquinas: [[24, 190], [100, 192], [100, 214], [24, 212]] },
        { texto: '15.500,00', esquinas: [[390, 200], [480, 202], [480, 224], [390, 222]] }
    ];
    comprobar('Cajas del lector: arma los renglones con la foto torcida', unirCajasEnRenglones(cajasTorcidas), '2 x PINTA IPA 9.000,00\nPAPAS FRITAS 6.500,00\nTOTAL 15.500,00');

    let ilegible = leerTextoDeTicket(TICKET_ILEGIBLE);
    comprobar('Foto ilegible: la lectura no es confiable', ilegible.confiable, false);

    let soloImpuesto = leerTextoDeTicket('ChlebPszen 2yt550g C 1 x1,99 1,99C\nSer 2.Suiat. 1500 C 1 x3,29 3,2%\nPTU € 5,00 % 0,39\nSUMA PTU 0,39\nSUMA PLN 0,27');
    comprobar('Foto mala: no confía en un renglón que coincide con el impuesto', soloImpuesto.confiable, false);

    let totalMalLeido = leerTextoDeTicket('ACQUA S.ANGELO NATUR 22,00% 1,37\nMILK PRO PORRIDGE AY 10,00% 1,65\nMILK PRO PORRIDGE AY 10,00% 1,05\nLINDT TAYOLETTA LATT 10,00% 2,05\nCRIK CROK STILE FATT CC 10.00% 2405\nTOTALE COMPLESSIN 6');
    comprobar('Foto mala: no confía en una suma que coincide de casualidad', totalMalLeido.confiable, false);
}
