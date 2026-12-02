// Banco de palabras sueltas para el modo Contrarreloj y la pestaña de Logros.
// Formato de cada lista: «inglés=español; …». Las alternativas válidas van con «/»
// (la primera es la que se muestra). Cada categoría se desbloquea al llegar a su unidad.
import { EXTRA_CATEGORIES } from './words-extra';

export interface WordCategory {
  id: string;
  name: string;
  icon: string;
  /** Unidad (semana del curso) en la que se desbloquea. */
  week: number;
  words: string;
}

export interface Word {
  id: string;
  cat: string;
  week: number;
  /** Formas válidas en inglés; la primera es la principal. */
  en: string[];
  /** Formas válidas en español; la primera es la principal. */
  es: string[];
}

const BASE_CATEGORIES: WordCategory[] = [
  // ---------- Unidad 1 ----------
  {
    id: 'saludos',
    name: 'Saludos y cortesía',
    icon: '👋',
    week: 1,
    words: `hello/hi=hola; goodbye/bye=adiós; good morning=buenos días; good afternoon=buenas tardes; good evening=buenas noches/buenas tardes;
      good night=buenas noches; please=por favor; thank you/thanks=gracias; sorry=perdón/lo siento; excuse me=disculpe/perdone/perdona;
      yes=sí; welcome=bienvenido/bienvenida; see you later=hasta luego; see you tomorrow=hasta mañana; nice to meet you=encantado/encantada/mucho gusto;
      you're welcome=de nada; how are you=cómo estás/qué tal; fine=bien; name=nombre; surname=apellido; friend=amigo/amiga; mister=señor; madam=señora`,
  },
  {
    id: 'numeros',
    name: 'Números del 0 al 20',
    icon: '🔢',
    week: 1,
    words: `zero=cero; one=uno/una; two=dos; three=tres; four=cuatro; five=cinco; six=seis; seven=siete; eight=ocho; nine=nueve; ten=diez;
      eleven=once; twelve=doce; thirteen=trece; fourteen=catorce; fifteen=quince; sixteen=dieciséis; seventeen=diecisiete; eighteen=dieciocho;
      nineteen=diecinueve; twenty=veinte`,
  },
  {
    id: 'colores',
    name: 'Colores',
    icon: '🎨',
    week: 1,
    words: `red=rojo/roja; blue=azul; green=verde; yellow=amarillo/amarilla; black=negro/negra; white=blanco/blanca; orange=naranja; pink=rosa;
      purple=morado/morada/lila; brown=marrón; grey/gray=gris; gold=dorado/dorada/oro; silver=plateado/plateada/plata; light blue=azul claro;
      dark=oscuro/oscura; light=claro/clara; colour/color=color; dark blue=azul oscuro; beige=beis`,
  },
  // ---------- Unidad 2 ----------
  {
    id: 'paises',
    name: 'Países y nacionalidades',
    icon: '🌍',
    week: 2,
    words: `Spain=España; Spanish=español/española; England=Inglaterra; English=inglés/inglesa; France=Francia; French=francés/francesa;
      Germany=Alemania; German=alemán/alemana; Italy=Italia; Italian=italiano/italiana; Portuguese=portugués/portuguesa;
      the United States/USA=Estados Unidos; American=estadounidense/americano/americana; Mexican=mexicano/mexicana;
      Argentinian=argentino/argentina; Colombian=colombiano/colombiana; Chinese=chino/china; Japan=Japón; Japanese=japonés/japonesa;
      Brazil=Brasil; Brazilian=brasileño/brasileña; Ireland=Irlanda; Irish=irlandés/irlandesa; Scotland=Escocia; Russia=Rusia; Greece=Grecia;
      Morocco=Marruecos; country=país; city=ciudad; nationality=nacionalidad; language=idioma/lengua; world=mundo; the United Kingdom/UK=Reino Unido;
      British=británico/británica; Europe=Europa; European=europeo/europea; Sweden=Suecia; Switzerland=Suiza; Netherlands=Países Bajos/Holanda`,
  },
  {
    id: 'profesiones',
    name: 'Profesiones',
    icon: '👩‍💼',
    week: 2,
    words: `teacher=profesor/profesora; student=estudiante/alumno/alumna; doctor=médico/médica/doctor/doctora; nurse=enfermero/enfermera;
      engineer=ingeniero/ingeniera; developer=desarrollador/desarrolladora/programador/programadora; programmer=programador/programadora;
      designer=diseñador/diseñadora; lawyer=abogado/abogada; waiter=camarero; waitress=camarera; cook/chef=cocinero/cocinera;
      driver=conductor/conductora; police officer=policía; firefighter=bombero/bombera; farmer=agricultor/agricultora/granjero/granjera;
      shop assistant=dependiente/dependienta; manager=gerente/encargado/encargada; boss=jefe/jefa; secretary=secretario/secretaria;
      accountant=contable; architect=arquitecto/arquitecta; artist=artista; singer=cantante; actress=actriz; writer=escritor/escritora;
      journalist=periodista; dentist=dentista; vet=veterinario/veterinaria; pilot=piloto; mechanic=mecánico/mecánica; electrician=electricista;
      plumber=fontanero/fontanera; builder=albañil/constructor; hairdresser=peluquero/peluquera; baker=panadero/panadera;
      butcher=carnicero/carnicera; cleaner=limpiador/limpiadora; scientist=científico/científica; job=trabajo/empleo;
      unemployed=en paro/parado/desempleado; retired=jubilado/jubilada; judge=juez/jueza; soldier=soldado; postman=cartero`,
  },
  // ---------- Unidad 3 ----------
  {
    id: 'adjetivos',
    name: 'Adjetivos básicos',
    icon: '✨',
    week: 3,
    words: `big=grande; small=pequeño/pequeña; long=largo/larga; short=corto/corta/bajo/baja; tall=alto/alta; high=alto/alta; new=nuevo/nueva;
      old=viejo/vieja/antiguo/antigua/mayor; young=joven; good=bueno/buena; bad=malo/mala; beautiful=bonito/bonita/precioso/preciosa/hermoso/hermosa;
      pretty=bonito/bonita/guapa; ugly=feo/fea; nice=agradable/bonito/bonita/simpático/simpática; easy=fácil; difficult=difícil;
      hard=duro/dura/difícil; soft=blando/blanda/suave; hot=caliente/caluroso/calurosa; cold=frío/fría; warm=templado/templada/cálido/cálida;
      cheap=barato/barata; expensive=caro/cara; fast=rápido/rápida; slow=lento/lenta; heavy=pesado/pesada; light=ligero/ligera;
      full=lleno/llena; empty=vacío/vacía; clean=limpio/limpia; dirty=sucio/sucia; open=abierto/abierta; closed=cerrado/cerrada;
      rich=rico/rica; poor=pobre; strong=fuerte; weak=débil; happy=feliz/contento/contenta; sad=triste; important=importante;
      interesting=interesante; boring=aburrido/aburrida; funny=gracioso/graciosa/divertido/divertida; quiet=tranquilo/tranquila/silencioso/silenciosa;
      noisy=ruidoso/ruidosa; wet=mojado/mojada; dry=seco/seca; right=correcto/correcta; wrong=incorrecto/incorrecta/equivocado/equivocada;
      same=mismo/misma; different=diferente/distinto/distinta; free=libre/gratis; busy=ocupado/ocupada; wide=ancho/ancha; narrow=estrecho/estrecha;
      deep=profundo/profunda; true=verdadero/verdadera/cierto/cierta; false=falso/falsa`,
  },
  {
    id: 'objetos',
    name: 'Objetos cotidianos',
    icon: '🎒',
    week: 3,
    words: `book=libro; pen=bolígrafo/boli; pencil=lápiz; notebook=cuaderno/libreta; bag=bolso/bolsa; backpack/rucksack=mochila; key=llave;
      wallet=cartera; purse=monedero; phone=teléfono/móvil; mobile phone=móvil/teléfono móvil; watch=reloj de pulsera/reloj; clock=reloj;
      glasses=gafas; umbrella=paraguas; ticket=billete/entrada; card=tarjeta; letter=carta/letra; envelope=sobre; box=caja; bottle=botella;
      cup=taza; glass=vaso/cristal; paper=papel; newspaper=periódico; magazine=revista; map=mapa; photo=foto/fotografía; camera=cámara;
      computer=ordenador; laptop=portátil; headphones=auriculares; charger=cargador; battery=batería/pila; light bulb=bombilla;
      scissors=tijeras; candle=vela; gift/present=regalo; toy=juguete; ball=pelota/balón; ring=anillo; coin=moneda; lighter=mechero;
      tissue=pañuelo; comb=peine; brush=cepillo`,
  },
  // ---------- Unidad 4 ----------
  {
    id: 'familia',
    name: 'Familia',
    icon: '👨‍👩‍👧',
    week: 4,
    words: `family=familia; mother=madre; father=padre; mum/mom=mamá; dad=papá; parents=padres; son=hijo; daughter=hija; children=hijos/niños;
      brother=hermano; sister=hermana; grandmother=abuela; grandfather=abuelo; grandparents=abuelos; grandson=nieto; granddaughter=nieta;
      uncle=tío; aunt=tía; cousin=primo/prima; nephew=sobrino; niece=sobrina; husband=marido/esposo; wife=mujer/esposa; boyfriend=novio;
      girlfriend=novia; partner=pareja; baby=bebé; twin=gemelo/gemela/mellizo/melliza; father-in-law=suegro; mother-in-law=suegra;
      brother-in-law=cuñado; sister-in-law=cuñada; stepmother=madrastra; stepfather=padrastro; only child=hijo único/hija única;
      married=casado/casada; single=soltero/soltera; divorced=divorciado/divorciada; relatives=familiares/parientes; child=niño/niña/hijo/hija`,
  },
  {
    id: 'cuerpo',
    name: 'El cuerpo',
    icon: '🧍',
    week: 4,
    words: `body=cuerpo; head=cabeza; hair=pelo/cabello; face=cara; eye=ojo; ear=oreja/oído; nose=nariz; mouth=boca; lip=labio; tooth=diente;
      teeth=dientes; tongue=lengua; neck=cuello; shoulder=hombro; arm=brazo; elbow=codo; hand=mano; finger=dedo; thumb=pulgar; nail=uña;
      chest=pecho; back=espalda; stomach=estómago/barriga/tripa; leg=pierna; knee=rodilla; foot=pie; feet=pies; toe=dedo del pie;
      heart=corazón; skin=piel; blood=sangre; bone=hueso; brain=cerebro; beard=barba; moustache/mustache=bigote; eyebrow=ceja; cheek=mejilla;
      chin=barbilla; wrist=muñeca; ankle=tobillo; hip=cadera; throat=garganta; lung=pulmón`,
  },
  {
    id: 'animales',
    name: 'Animales',
    icon: '🐾',
    week: 4,
    words: `dog=perro/perra; cat=gato/gata; bird=pájaro/ave; fish=pez; horse=caballo; cow=vaca; pig=cerdo; sheep=oveja; goat=cabra;
      chicken=pollo/gallina; hen=gallina; duck=pato; rabbit=conejo; mouse=ratón; rat=rata; lion=león; tiger=tigre; elephant=elefante;
      monkey=mono; bear=oso; wolf=lobo; fox=zorro; snake=serpiente; frog=rana; turtle/tortoise=tortuga; giraffe=jirafa; zebra=cebra;
      camel=camello; kangaroo=canguro; dolphin=delfín; whale=ballena; shark=tiburón; octopus=pulpo; crab=cangrejo; bee=abeja; fly=mosca;
      ant=hormiga; butterfly=mariposa; spider=araña; donkey=burro; deer=ciervo; owl=búho; eagle=águila; parrot=loro; penguin=pingüino;
      squirrel=ardilla; bat=murciélago; lizard=lagartija/lagarto; snail=caracol; worm=gusano; bull=toro; puppy=cachorro; kitten=gatito;
      pet=mascota; insect=insecto; seagull=gaviota; pigeon=paloma; swan=cisne; hedgehog=erizo; crocodile=cocodrilo; goose=ganso/oca;
      cockroach=cucaracha`,
  },
  // ---------- Unidad 5 ----------
  {
    id: 'rutina',
    name: 'Verbos del día a día',
    icon: '🔁',
    week: 5,
    words: `get up=levantarse; wake up=despertarse; have breakfast=desayunar; have lunch=comer/almorzar; have dinner=cenar;
      have a shower/take a shower=ducharse; brush your teeth/brush my teeth=lavarse los dientes/cepillarse los dientes; get dressed=vestirse;
      go=ir; come=venir; work=trabajar; study=estudiar; learn=aprender; teach=enseñar; read=leer; write=escribir; speak=hablar;
      talk=hablar/charlar; listen=escuchar; hear=oír; see=ver; watch=ver/mirar; look=mirar; eat=comer; drink=beber; cook=cocinar;
      sleep=dormir; rest=descansar; walk=caminar/andar/pasear; run=correr; drive=conducir; buy=comprar; sell=vender; pay=pagar;
      open=abrir; close=cerrar; start/begin=empezar/comenzar; finish=terminar/acabar; live=vivir; play=jugar/tocar; like=gustar;
      love=encantar/querer/amar; want=querer; need=necesitar; know=saber/conocer; think=pensar/creer; understand=entender/comprender;
      help=ayudar; call=llamar; wait=esperar; clean=limpiar; wash=lavar; go to bed=acostarse/irse a la cama; leave=salir/irse/dejar;
      sit down=sentarse; stand up=levantarse/ponerse de pie`,
  },
  {
    id: 'calendario',
    name: 'Días, meses y estaciones',
    icon: '📅',
    week: 5,
    words: `Monday=lunes; Tuesday=martes; Wednesday=miércoles; Thursday=jueves; Friday=viernes; Saturday=sábado; Sunday=domingo;
      January=enero; February=febrero; March=marzo; April=abril; May=mayo; June=junio; July=julio; August=agosto; September=septiembre/setiembre;
      October=octubre; November=noviembre; December=diciembre; spring=primavera; summer=verano; autumn/fall=otoño; winter=invierno;
      day=día; week=semana; month=mes; year=año; weekend=fin de semana; today=hoy; tomorrow=mañana; yesterday=ayer; birthday=cumpleaños;
      holiday=fiesta/festivo/vacaciones; date=fecha; season=estación; calendar=calendario; century=siglo`,
  },
  // ---------- Unidad 6 ----------
  {
    id: 'casa',
    name: 'La casa',
    icon: '🏠',
    week: 6,
    words: `house=casa; home=hogar/casa; flat/apartment=piso/apartamento; room=habitación/cuarto; bedroom=dormitorio/habitación;
      bathroom=baño/cuarto de baño; kitchen=cocina; living room=salón/sala de estar; dining room=comedor; garden=jardín; garage=garaje;
      balcony=balcón; terrace=terraza; door=puerta; window=ventana; wall=pared; floor=suelo/planta/piso; ceiling=techo; roof=tejado;
      stairs=escaleras/escalera; lift/elevator=ascensor; corridor=pasillo; hall=entrada/recibidor; basement=sótano; attic=desván/ático;
      neighbour/neighbor=vecino/vecina; address=dirección; rent=alquiler; chimney=chimenea; gate=verja/portón; fence=valla;
      swimming pool/pool=piscina; upstairs=arriba; downstairs=abajo; building=edificio; doorbell=timbre`,
  },
  {
    id: 'muebles',
    name: 'Muebles y objetos de casa',
    icon: '🛋️',
    week: 6,
    words: `table=mesa; chair=silla; armchair=sillón; bed=cama; wardrobe=armario; shelf=estantería/estante; desk=escritorio;
      lamp=lámpara; mirror=espejo; carpet/rug=alfombra; curtain=cortina; pillow=almohada; blanket=manta; sheet=sábana; towel=toalla;
      fridge=nevera/frigorífico; oven=horno; microwave=microondas; washing machine=lavadora; dishwasher=lavavajillas/lavaplatos;
      sink=fregadero/lavabo; bath/bathtub=bañera; shower=ducha; toilet=váter/inodoro; tap=grifo; soap=jabón; toothbrush=cepillo de dientes;
      toothpaste=pasta de dientes/dentífrico; plant=planta; picture/painting=cuadro; TV=tele/televisión;
      remote control=mando a distancia/mando; heating=calefacción; air conditioning=aire acondicionado; fan=ventilador; drawer=cajón;
      vacuum cleaner=aspiradora; iron=plancha; bin=papelera/cubo de basura; plug/socket=enchufe; cushion=cojín; bookcase=librería/estantería`,
  },
  // ---------- Unidad 7 ----------
  {
    id: 'tiempo',
    name: 'La hora y la frecuencia',
    icon: '⏰',
    week: 7,
    words: `time=tiempo/hora; hour=hora; minute=minuto; second=segundo; half=media/mitad; quarter=cuarto; o'clock=en punto;
      morning=mañana; afternoon=tarde; evening=tarde/noche; night=noche; midday/noon=mediodía; midnight=medianoche;
      early=temprano/pronto; late=tarde; now=ahora; soon=pronto; always=siempre; usually=normalmente/habitualmente; often=a menudo;
      sometimes=a veces; never=nunca; every day=todos los días/cada día; then=luego/entonces; before=antes; after=después; already=ya;
      still=todavía/aún; again=otra vez/de nuevo; ago=hace; rarely=rara vez/casi nunca; once=una vez; twice=dos veces; tonight=esta noche;
      at the weekend=el fin de semana`,
  },
  {
    id: 'numeros2',
    name: 'Números grandes y ordinales',
    icon: '💯',
    week: 7,
    words: `twenty-one=veintiuno/veintiuna; thirty=treinta; forty=cuarenta; fifty=cincuenta; sixty=sesenta; seventy=setenta; eighty=ochenta;
      ninety=noventa; one hundred/a hundred/hundred=cien/ciento; two hundred=doscientos; five hundred=quinientos; one thousand/a thousand/thousand=mil;
      one million/a million/million=un millón/millón; first=primero/primera; second=segundo/segunda; third=tercero/tercera; fourth=cuarto/cuarta;
      fifth=quinto/quinta; last=último/última; double=doble; number=número; tenth=décimo/décima; twenty-five=veinticinco; ninety-nine=noventa y nueve`,
  },
  // ---------- Unidad 8 ----------
  {
    id: 'ciudad',
    name: 'La ciudad y las direcciones',
    icon: '🏙️',
    week: 8,
    words: `street=calle; square=plaza; park=parque; bank=banco; supermarket=supermercado; shop/store=tienda; market=mercado;
      pharmacy/chemist's=farmacia; school=colegio/escuela; university=universidad; library=biblioteca; museum=museo; church=iglesia;
      cathedral=catedral; restaurant=restaurante; café=cafetería; cinema=cine; theatre/theater=teatro; post office=correos/oficina de correos;
      police station=comisaría; town hall=ayuntamiento; station=estación; train station=estación de tren; bus stop=parada de autobús/parada;
      airport=aeropuerto; bridge=puente; river=río; beach=playa; gym=gimnasio; stadium=estadio; bakery=panadería; bookshop=librería;
      petrol station/gas station=gasolinera; car park/parking lot=aparcamiento/parking; traffic light=semáforo; corner=esquina;
      crossroads=cruce; pavement/sidewalk=acera; neighbourhood/neighborhood=barrio; town=pueblo/ciudad; village=pueblo/aldea; centre/center=centro;
      office=oficina; factory=fábrica; tower=torre; castle=castillo; port/harbour=puerto; left=izquierda; right=derecha;
      straight on=recto/todo recto; near=cerca; far=lejos; next to=al lado de; opposite=enfrente de; behind=detrás de;
      in front of=delante de; between=entre; fountain=fuente; statue=estatua`,
  },
  {
    id: 'transporte',
    name: 'Transporte',
    icon: '🚌',
    week: 8,
    words: `car=coche; bus=autobús; train=tren; plane/aeroplane/airplane=avión; boat=barco/barca; ship=barco/buque; bike/bicycle=bici/bicicleta;
      motorbike=moto/motocicleta; underground/metro/subway=metro; tram=tranvía; lorry/truck=camión; van=furgoneta; helicopter=helicóptero;
      ambulance=ambulancia; scooter=patinete; road=carretera; motorway/highway=autopista; traffic=tráfico; traffic jam=atasco;
      passenger=pasajero/pasajera; seat=asiento; wheel=rueda; driving licence/driver's license=carné de conducir/carnet de conducir;
      journey=viaje/trayecto; on foot=a pie/andando; platform=andén; timetable/schedule=horario; delay=retraso; tyre/tire=neumático;
      engine=motor; seat belt=cinturón de seguridad`,
  },
  // ---------- Unidad 9 ----------
  {
    id: 'ropa',
    name: 'Ropa y complementos',
    icon: '👕',
    week: 9,
    words: `clothes=ropa; shirt=camisa; T-shirt=camiseta; trousers/pants=pantalones/pantalón; jeans=vaqueros; shorts=pantalones cortos;
      skirt=falda; dress=vestido; jacket=chaqueta; coat=abrigo; jumper/sweater=jersey; hoodie=sudadera; suit=traje; tie=corbata;
      shoes=zapatos; trainers/sneakers=zapatillas/deportivas; boots=botas; sandals=sandalias; socks=calcetines; hat=sombrero; cap=gorra;
      scarf=bufanda; gloves=guantes; belt=cinturón; pyjamas/pajamas=pijama; underwear=ropa interior; swimsuit=bañador; uniform=uniforme;
      pocket=bolsillo; button=botón; size=talla; cotton=algodón; wool=lana; leather=cuero/piel; earrings=pendientes; necklace=collar;
      bracelet=pulsera; wear=llevar/llevar puesto; try on=probarse; fashion=moda; blouse=blusa; vest=camiseta interior; zip/zipper=cremallera`,
  },
  {
    id: 'clima',
    name: 'El tiempo atmosférico',
    icon: '🌦️',
    week: 9,
    words: `weather=tiempo/clima; sun=sol; sunny=soleado/soleada; rain=lluvia/llover; rainy=lluvioso/lluviosa; cloud=nube;
      cloudy=nublado/nublada; wind=viento; windy=ventoso/ventosa; snow=nieve/nevar; storm=tormenta; thunder=trueno;
      lightning=relámpago/rayo; fog=niebla; foggy=con niebla/nebuloso; ice=hielo; temperature=temperatura; degree=grado; cool=fresco/fresca;
      humid=húmedo/húmeda; rainbow=arcoíris; sky=cielo; heat=calor; forecast=previsión/pronóstico; climate=clima; hail=granizo;
      shower=chubasco; frost=escarcha/helada`,
  },
  // ---------- Unidad 10 ----------
  {
    id: 'frutas',
    name: 'Frutas y frutos secos',
    icon: '🍎',
    week: 10,
    words: `fruit=fruta; apple=manzana; orange=naranja; banana=plátano/banana; pear=pera; grape=uva; strawberry=fresa; lemon=limón; lime=lima;
      peach=melocotón; cherry=cereza; pineapple=piña; watermelon=sandía; plum=ciruela; apricot=albaricoque; fig=higo;
      coconut=coco; raspberry=frambuesa; blueberry=arándano; blackberry=mora; grapefruit=pomelo; tangerine=mandarina; pomegranate=granada;
      avocado=aguacate; nut=fruto seco/nuez; walnut=nuez; almond=almendra; peanut=cacahuete/maní; hazelnut=avellana; chestnut=castaña;
      raisin=pasa/uva pasa; olive=aceituna/oliva; quince=membrillo`,
  },
  {
    id: 'verduras',
    name: 'Verduras y legumbres',
    icon: '🥕',
    week: 10,
    words: `vegetables=verduras/hortalizas; potato=patata; tomato=tomate; onion=cebolla; garlic=ajo; carrot=zanahoria; lettuce=lechuga;
      cucumber=pepino; pepper=pimiento/pimienta; mushroom=champiñón/seta; broccoli=brócoli; cabbage=col/repollo; cauliflower=coliflor;
      spinach=espinacas; peas=guisantes; beans=judías/alubias; green beans=judías verdes; chickpeas=garbanzos; lentils=lentejas; corn=maíz;
      pumpkin=calabaza; courgette/zucchini=calabacín; aubergine/eggplant=berenjena; celery=apio; leek=puerro; asparagus=espárragos;
      artichoke=alcachofa; beetroot=remolacha; radish=rábano; parsley=perejil; rice=arroz; sweet potato=boniato/batata`,
  },
  {
    id: 'comida',
    name: 'Comida y bebida',
    icon: '🍽️',
    week: 10,
    words: `food=comida; bread=pan; water=agua; milk=leche; coffee=café; tea=té; juice=zumo; beer=cerveza; wine=vino; meat=carne;
      beef=ternera; pork=cerdo; ham=jamón; sausage=salchicha; egg=huevo; cheese=queso; butter=mantequilla; oil=aceite; salt=sal;
      sugar=azúcar; flour=harina; soup=sopa; salad=ensalada; sandwich=bocadillo/sándwich; cake=tarta/pastel; biscuit/cookie=galleta;
      ice cream=helado; honey=miel; jam=mermelada; yoghurt/yogurt=yogur; cereal=cereales; seafood=marisco; tuna=atún;
      prawn/shrimp=gamba; squid=calamar; breakfast=desayuno; lunch=comida/almuerzo; dinner=cena; snack=tentempié/merienda; dessert=postre;
      vinegar=vinagre; sauce=salsa; chips/fries=patatas fritas; omelette=tortilla; steak=filete/bistec; bill/check=cuenta; menu=carta/menú;
      tip=propina; sparkling water=agua con gas; still water=agua sin gas; lamb=cordero; turkey=pavo; cream=nata`,
  },
  {
    id: 'cocina',
    name: 'En la cocina',
    icon: '🍳',
    week: 10,
    words: `knife=cuchillo; fork=tenedor; spoon=cuchara; teaspoon=cucharilla; plate=plato; bowl=cuenco/bol; frying pan/pan=sartén;
      pot/saucepan=olla/cazuela; tray=bandeja; napkin=servilleta; tablecloth=mantel; jug=jarra; kettle=hervidor; cutting board=tabla de cortar;
      recipe=receta; boil=hervir; fry=freír; bake=hornear; cut=cortar; mix=mezclar; peel=pelar; taste=probar/sabor; sweet=dulce;
      salty=salado/salada; spicy=picante; bitter=amargo/amarga; sour=ácido/ácida/agrio/agria; raw=crudo/cruda; fresh=fresco/fresca;
      hungry=hambriento/con hambre; thirsty=sediento/con sed; delicious=delicioso/deliciosa/rico/rica; roast=asar; grill=parrilla/a la plancha`,
  },
  // ---------- Unidad 11 ----------
  {
    id: 'emociones',
    name: 'Emociones y estados',
    icon: '😊',
    week: 11,
    words: `tired=cansado/cansada; angry=enfadado/enfadada; worried=preocupado/preocupada; nervous=nervioso/nerviosa;
      scared/afraid=asustado/asustada; excited=emocionado/emocionada/ilusionado/ilusionada; bored=aburrido/aburrida;
      surprised=sorprendido/sorprendida; proud=orgulloso/orgullosa; embarrassed=avergonzado/avergonzada; relaxed=relajado/relajada;
      calm=tranquilo/tranquila; stressed=estresado/estresada; lonely=solo/sola; jealous=celoso/celosa; confused=confundido/confundida;
      disappointed=decepcionado/decepcionada; grateful=agradecido/agradecida; shy=tímido/tímida; ill/sick=enfermo/enferma; well=bien;
      better=mejor; worse=peor; love=amor; fear=miedo; joy=alegría; sadness=tristeza; anger=enfado/ira; hope=esperanza;
      feeling=sentimiento/sensación; laugh=reír/reírse; cry=llorar; smile=sonrisa/sonreír; kiss=beso/besar; hug=abrazo/abrazar;
      upset=disgustado/disgustada; glad=contento/contenta/alegre`,
  },
  {
    id: 'caracter',
    name: 'Carácter y aspecto',
    icon: '🧠',
    week: 11,
    words: `friendly=simpático/simpática/amable; kind=amable; polite=educado/educada; rude=maleducado/maleducada/grosero/grosera;
      clever/smart=listo/lista/inteligente; intelligent=inteligente; stupid=tonto/tonta; lazy=vago/vaga/perezoso/perezosa;
      hard-working=trabajador/trabajadora; generous=generoso/generosa; selfish=egoísta; honest=honesto/honesta/sincero/sincera;
      patient=paciente; brave=valiente; serious=serio/seria; cheerful=alegre; talkative=hablador/habladora; sensible=sensato/sensata;
      sensitive=sensible; curious=curioso/curiosa; creative=creativo/creativa; organised/organized=organizado/organizada;
      messy=desordenado/desordenada; tidy=ordenado/ordenada; thin=delgado/delgada/fino/fina; fat=gordo/gorda; slim=delgado/delgada;
      blond=rubio/rubia; dark-haired=moreno/morena; curly=rizado/rizada; straight=liso/lisa; bald=calvo/calva; handsome=guapo;
      good-looking=guapo/guapa; strict=estricto/estricta; reliable=fiable/de confianza`,
  },
  // ---------- Unidad 12 ----------
  {
    id: 'verbos2',
    name: 'Más verbos',
    icon: '🏃',
    week: 12,
    words: `ask=preguntar/pedir; answer=responder/contestar; bring=traer; carry=llevar; take=coger/tomar/llevar; give=dar;
      get=conseguir/obtener/recibir; find=encontrar; lose=perder; win=ganar; forget=olvidar; remember=recordar/acordarse; try=intentar/probar;
      use=usar/utilizar; make=hacer/fabricar; do=hacer; put=poner; send=enviar/mandar; receive=recibir; show=mostrar/enseñar;
      tell=decir/contar; say=decir; meet=conocer/quedar/encontrarse; visit=visitar; travel=viajar; arrive=llegar; return=volver/devolver;
      stay=quedarse/alojarse; change=cambiar; move=mudarse/mover/moverse; build=construir; break=romper; fix/repair=arreglar/reparar;
      grow=crecer/cultivar; fall=caer/caerse; jump=saltar; swim=nadar; fly=volar; sing=cantar; dance=bailar; draw=dibujar; paint=pintar;
      choose=elegir/escoger; decide=decidir; believe=creer; hate=odiar; enjoy=disfrutar; prefer=preferir; spend=gastar/pasar;
      save=ahorrar/guardar; borrow=pedir prestado; lend=prestar; invite=invitar; explain=explicar; repeat=repetir; improve=mejorar;
      follow=seguir; push=empujar; pull=tirar/tirar de; throw=lanzar/tirar; catch=coger/atrapar`,
  },
  {
    id: 'viajes',
    name: 'Viajes y vacaciones',
    icon: '✈️',
    week: 12,
    words: `trip=viaje/excursión; holidays/vacation=vacaciones; passport=pasaporte; luggage/baggage=equipaje; suitcase=maleta;
      booking/reservation=reserva; flight=vuelo; departure=salida; arrival=llegada; boarding pass=tarjeta de embarque; tourist=turista;
      guide=guía; souvenir=recuerdo; postcard=postal; abroad=en el extranjero/al extranjero; border=frontera; customs=aduana;
      reception=recepción; single room=habitación individual; double room=habitación doble; campsite=camping; tent=tienda de campaña;
      sightseeing=turismo/hacer turismo; currency=moneda/divisa; sunscreen=protector solar/crema solar; sunglasses=gafas de sol;
      check in=facturar/registrarse; landing=aterrizaje; take off=despegar/despegue; backpacker=mochilero/mochilera; cruise=crucero;
      guidebook=guía de viaje; hostel=albergue`,
  },
  // ---------- Unidad 13 ----------
  {
    id: 'naturaleza',
    name: 'La naturaleza',
    icon: '🌳',
    week: 13,
    words: `nature=naturaleza; tree=árbol; flower=flor; grass=hierba/césped; leaf=hoja; forest=bosque; mountain=montaña; hill=colina;
      valley=valle; lake=lago; sea=mar; ocean=océano; island=isla; coast=costa; desert=desierto; field=campo; countryside=campo;
      rock=roca; stone=piedra; sand=arena; wave=ola; earth=tierra; moon=luna; star=estrella; planet=planeta; fire=fuego; air=aire;
      volcano=volcán; waterfall=cascada; cave=cueva; jungle=selva/jungla; path=camino/sendero; environment=medio ambiente;
      pollution=contaminación; recycle=reciclar; branch=rama; root=raíz; seed=semilla; mud=barro; sunset=puesta de sol/atardecer;
      sunrise=amanecer`,
  },
  {
    id: 'planes',
    name: 'Planes y futuro',
    icon: '🗓️',
    week: 13,
    words: `future=futuro; next week=la semana que viene/la próxima semana; next year=el año que viene/el próximo año;
      later=más tarde/luego; maybe/perhaps=quizás/quizá/tal vez; probably=probablemente; sure=seguro/segura; promise=promesa/prometer;
      dream=sueño/soñar; party=fiesta; wedding=boda; celebrate=celebrar; invitation=invitación; appointment=cita;
      arrange=organizar/quedar; cancel=cancelar; postpone=aplazar; book=reservar; predict=predecir; guess=adivinar/suponer;
      offer=oferta/ofrecer; prepare=preparar; goal=meta/objetivo; hope=esperar/esperanza; wish=deseo/desear; soon=pronto`,
  },
  // ---------- Unidad 14 ----------
  {
    id: 'compras',
    name: 'Compras y dinero',
    icon: '🛍️',
    week: 14,
    words: `money=dinero; price=precio; cash=efectivo/dinero en efectivo; credit card=tarjeta de crédito; change=cambio/vuelta;
      receipt=recibo/tique/ticket; discount=descuento; sales=rebajas; offer=oferta; customer=cliente/clienta; queue/line=cola;
      trolley/cart=carrito; basket=cesta; shopping centre/mall=centro comercial; fitting room=probador; bargain=ganga/chollo;
      refund=reembolso/devolución; pound=libra; dollar=dólar; how much=cuánto; shopping=compras; delivery=entrega/envío/reparto;
      order=pedido; brand=marca; cheaper=más barato/más barata; better=mejor; the best=el mejor/la mejor; the worst=el peor/la peor;
      wallet=cartera; coin=moneda`,
  },
  {
    id: 'tecnologia',
    name: 'Tecnología',
    icon: '💻',
    week: 14,
    words: `screen=pantalla; keyboard=teclado; mouse=ratón; printer=impresora; website=página web/web; email=correo electrónico/correo/email;
      password=contraseña; user=usuario/usuaria; account=cuenta; file=archivo/fichero; folder=carpeta; download=descargar/descarga;
      upload=subir; delete=borrar/eliminar; search=buscar/búsqueda; link=enlace; app=aplicación/app; update=actualización/actualizar;
      bug=fallo/error; network=red; connection=conexión; message=mensaje; speaker=altavoz; microphone=micrófono;
      device=dispositivo; data=datos; code=código; click=hacer clic/pinchar; type=teclear/escribir; offline=desconectado/sin conexión;
      settings=ajustes/configuración; screenshot=captura de pantalla; storage=almacenamiento; button=botón`,
  },
  // ---------- Unidad 15 ----------
  {
    id: 'deportes',
    name: 'Deportes',
    icon: '⚽',
    week: 15,
    words: `sport=deporte; football/soccer=fútbol; basketball=baloncesto; tennis=tenis; swimming=natación; cycling=ciclismo;
      volleyball=voleibol/vóley; skiing=esquí; surfing=surf; boxing=boxeo; athletics=atletismo; climbing=escalada; sailing=vela;
      horse riding=equitación; team=equipo; player=jugador/jugadora; match=partido; game=juego/partido; goal=gol/objetivo;
      score=marcador/puntuación; referee=árbitro/árbitra; coach=entrenador/entrenadora; fan=aficionado/aficionada; race=carrera;
      champion=campeón/campeona; competition=competición/concurso; training=entrenamiento; draw=empate; court=pista/cancha;
      pitch=campo; net=red; racket=raqueta; helmet=casco; medal=medalla; cup=copa`,
  },
  {
    id: 'ocio',
    name: 'Aficiones, ocio y música',
    icon: '🎮',
    week: 15,
    words: `hobby=afición/hobby; free time=tiempo libre; film/movie=película; series=serie; music=música; song=canción; concert=concierto;
      video game=videojuego; board game=juego de mesa; cards=cartas; chess=ajedrez; reading=lectura; photography=fotografía;
      painting=pintura; drawing=dibujo; gardening=jardinería; cooking=cocina; fishing=pesca; hiking=senderismo; camping=acampada/camping;
      exhibition=exposición; novel=novela; poem=poema; story=historia/cuento; walk=paseo; guitar=guitarra;
      drums=batería; flute=flauta; trumpet=trompeta; band=grupo/banda; musician=músico/música; instrument=instrumento; voice=voz;
      lyrics=letra; dancing=baile; knitting=punto/hacer punto`,
  },
  {
    id: 'salud',
    name: 'La salud',
    icon: '🩺',
    week: 15,
    words: `health=salud; healthy=sano/sana/saludable; illness/disease=enfermedad; medicine=medicina/medicamento; pill=pastilla;
      pain=dolor; headache=dolor de cabeza; toothache=dolor de muelas; stomachache/stomach ache=dolor de estómago/dolor de tripa;
      fever=fiebre; cold=resfriado/catarro; flu=gripe; cough=tos/toser; sneeze=estornudar/estornudo; allergy=alergia;
      injury=lesión; wound=herida; prescription=receta; exercise=ejercicio; diet=dieta; stress=estrés; hurt=doler/hacer daño;
      broken=roto/rota; emergency=emergencia/urgencia; advice=consejo/consejos; sleep=sueño; tablet=pastilla/comprimido;
      bandage=venda; check-up=revisión/chequeo; sore throat=dolor de garganta`,
  },
  // ---------- Unidad 16 ----------
  {
    id: 'trabajo',
    name: 'Trabajo y oficina',
    icon: '💼',
    week: 16,
    words: `work=trabajo; company=empresa/compañía; colleague=compañero/compañera/compañero de trabajo/compañera de trabajo; meeting=reunión;
      project=proyecto; report=informe; deadline=fecha límite/plazo; salary=sueldo/salario; contract=contrato; interview=entrevista;
      experience=experiencia; client=cliente/clienta; employee=empleado/empleada; career=carrera profesional/carrera;
      skill=habilidad/destreza; task=tarea; schedule=agenda/horario; budget=presupuesto; invoice=factura; presentation=presentación;
      department=departamento; promotion=ascenso; full-time=a tiempo completo/jornada completa; part-time=a tiempo parcial/media jornada;
      overtime=horas extra/horas extras; sick leave=baja/baja por enfermedad; staff=personal/plantilla; stapler=grapadora;
      photocopy=fotocopia; whiteboard=pizarra blanca/pizarra; phone call=llamada/llamada telefónica; signature=firma; sign=firmar;
      hire=contratar; fire=despedir; apply=solicitar/presentarse; CV/résumé=currículum/currículo; goal=objetivo/meta;
      responsible for=responsable de; customer service=atención al cliente; improvement=mejora; progress=progreso; confident=seguro/segura`,
  },
  {
    id: 'estudios',
    name: 'Estudios y clase',
    icon: '🎓',
    week: 16,
    words: `class=clase; lesson=lección/clase; classmate=compañero de clase/compañera de clase; homework=deberes/tarea; exam=examen;
      test=prueba/examen; mark/grade=nota; subject=asignatura; maths/math=matemáticas; history=historia; geography=geografía;
      science=ciencia/ciencias; art=arte; physical education/PE=educación física; word=palabra; sentence=frase/oración;
      question=pregunta; answer=respuesta; mistake=error/fallo; example=ejemplo; dictionary=diccionario; blackboard=pizarra;
      rubber/eraser=goma/goma de borrar; ruler=regla; break=recreo/descanso; course=curso; degree=título/carrera; pass=aprobar;
      fail=suspender; meaning=significado; spelling=ortografía; grammar=gramática; vocabulary=vocabulario; pronunciation=pronunciación;
      translate=traducir; slowly=despacio; quickly=rápido/rápidamente; library card=carné de biblioteca`,
  },
];

/** Todas las categorías, ordenadas por la unidad en la que se desbloquean. */
export const WORD_CATEGORIES: WordCategory[] = [...BASE_CATEGORIES, ...EXTRA_CATEGORIES].sort((a, b) => a.week - b.week);

const parseList = (s: string) =>
  s
    .split('/')
    .map((x) => x.trim())
    .filter(Boolean);

/** Todas las palabras del banco, ya separadas. */
export const WORDS: Word[] = WORD_CATEGORIES.flatMap((c) =>
  c.words
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((pair) => {
      const [en, es] = pair.split('=');
      const enList = parseList(en ?? '');
      return { id: `${c.id}:${enList[0]?.toLowerCase()}`, cat: c.id, week: c.week, en: enList, es: parseList(es ?? '') };
    }),
);

export const CATEGORY_BY_ID = new Map(WORD_CATEGORIES.map((c) => [c.id, c]));

// ---------- Comparación de respuestas ----------

const ARTICLES = /^(to|the|a|an|el|la|los|las|un|una|unos|unas) /;

/** Clave de comparación: sin tildes, mayúsculas, artículos, guiones ni espacios. */
export function wordKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[.,!?¡¿;:"«»()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(ARTICLES, '')
    .replace(/[-\s']/g, '');
}

export type Direction = 'es-en' | 'en-es';

// Índices para aceptar sinónimos: «hola» admite hello y hi aunque sean entradas distintas.
const byEs = new Map<string, Set<string>>();
const byEn = new Map<string, Set<string>>();
for (const w of WORDS) {
  for (const e of w.es) {
    const k = wordKey(e);
    if (!byEs.has(k)) byEs.set(k, new Set());
    w.en.forEach((x) => byEs.get(k)!.add(wordKey(x)));
  }
  for (const e of w.en) {
    const k = wordKey(e);
    if (!byEn.has(k)) byEn.set(k, new Set());
    w.es.forEach((x) => byEn.get(k)!.add(wordKey(x)));
  }
}

/** Respuestas válidas (como claves) para la palabra que se pregunta. */
export function validKeys(w: Word, dir: Direction): Set<string> {
  const out = new Set<string>();
  if (dir === 'es-en') {
    w.en.forEach((x) => out.add(wordKey(x)));
    byEs.get(wordKey(w.es[0]))?.forEach((x) => out.add(x));
  } else {
    w.es.forEach((x) => out.add(wordKey(x)));
    byEn.get(wordKey(w.en[0]))?.forEach((x) => out.add(x));
  }
  return out;
}

function lev(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

export type WordVerdict = 'correct' | 'typo' | 'wrong';

/** Corrige una respuesta: exacta, con una errata (palabras de 5+ letras) o mal. */
export function checkWord(w: Word, dir: Direction, answer: string): WordVerdict {
  const k = wordKey(answer);
  if (!k) return 'wrong';
  const valid = validKeys(w, dir);
  if (valid.has(k)) return 'correct';
  for (const v of valid) if (v.length >= 5 && lev(k, v) <= 1) return 'typo';
  return 'wrong';
}

export const promptOf = (w: Word, dir: Direction) => (dir === 'es-en' ? w.es[0] : w.en[0]);
export const solutionOf = (w: Word, dir: Direction) => (dir === 'es-en' ? w.en[0] : w.es[0]);
