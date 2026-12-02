// Segunda ampliación del banco de palabras del Contrarreloj (mismo formato que words.ts).
import type { WordCategory } from './words';

export const EXTRA_CATEGORIES: WordCategory[] = [
  // ---------- Unidad 1 ----------
  {
    id: 'basicas',
    name: 'Palabras básicas',
    icon: '🔤',
    week: 1,
    words: `I=yo; you=tú/usted/vosotros/vosotras/ustedes; he=él; she=ella; we=nosotros/nosotras; they=ellos/ellas; my=mi/mis;
      your=tu/tus/su/sus/vuestro/vuestra; his=su/sus; our=nuestro/nuestra/nuestros/nuestras; their=su/sus; what=qué; who=quién/quiénes;
      where=dónde; when=cuándo; why=por qué; how=cómo; which=cuál/cuáles; how many=cuántos/cuántas; this=este/esta/esto;
      that=ese/esa/eso/aquel/aquella; these=estos/estas; those=esos/esas/aquellos/aquellas; here=aquí; there=allí/ahí/allá; and=y;
      but=pero; or=o; with=con; without=sin; for=para/por; very=muy; also=también; not=no; all=todo/todos/toda/todas; some=algunos/algunas/algo de;
      many=muchos/muchas; a lot=mucho/muchos; little=poco/pequeño; everything=todo; nothing=nada; something=algo; someone/somebody=alguien;
      no one/nobody=nadie; everyone/everybody=todo el mundo/todos`,
  },
  // ---------- Unidad 2 ----------
  {
    id: 'mundo',
    name: 'Más países y lenguas',
    icon: '🗺️',
    week: 2,
    words: `Canadian=canadiense; Australian=australiano/australiana; Indian=indio/india; Peruvian=peruano/peruana;
      Chilean=chileno/chilena; Venezuelan=venezolano/venezolana; Cuban=cubano/cubana; Belgium=Bélgica; Belgian=belga;
      Dutch=neerlandés/neerlandesa/holandés/holandesa; Swedish=sueco/sueca; Swiss=suizo/suiza; Norway=Noruega; Norwegian=noruego/noruega;
      Denmark=Dinamarca; Danish=danés/danesa; Finland=Finlandia; Finnish=finlandés/finlandesa; Poland=Polonia; Polish=polaco/polaca;
      Turkey=Turquía; Turkish=turco/turca; Egypt=Egipto; Egyptian=egipcio/egipcia; South Africa=Sudáfrica; Korea=Corea; Korean=coreano/coreana;
      Thailand=Tailandia; Thai=tailandés/tailandesa; Russian=ruso/rusa; Greek=griego/griega; Moroccan=marroquí; Scottish=escocés/escocesa;
      Wales=Gales; Welsh=galés/galesa; continent=continente; north=norte; south=sur; east=este; west=oeste; Austrian=austriaco/austriaca;
      Hungary=Hungría; Romania=Rumanía; Romanian=rumano/rumana; Ukraine=Ucrania; Ukrainian=ucraniano/ucraniana; New Zealand=Nueva Zelanda;
      Arabic=árabe; abroad=extranjero; foreigner=extranjero/extranjera`,
  },
  {
    id: 'profesiones2',
    name: 'Más profesiones',
    icon: '🧑‍🔧',
    week: 2,
    words: `receptionist=recepcionista; cashier=cajero/cajera; tailor=sastre; gardener=jardinero/jardinera; carpenter=carpintero/carpintera;
      fisherman=pescador; miner=minero/minera; painter=pintor/pintora; photographer=fotógrafo/fotógrafa; translator=traductor/traductora;
      interpreter=intérprete; psychologist=psicólogo/psicóloga; pharmacist=farmacéutico/farmacéutica; politician=político/política;
      businessman=empresario/hombre de negocios; businesswoman=empresaria/mujer de negocios; salesperson/salesman=vendedor/vendedora;
      lifeguard=socorrista; security guard=vigilante/guardia de seguridad; flight attendant=auxiliar de vuelo/azafata;
      tour guide=guía turístico/guía turística; nanny=niñera; housewife=ama de casa; analyst=analista; consultant=consultor/consultora;
      surgeon=cirujano/cirujana; delivery driver=repartidor/repartidora;
      dancer=bailarín/bailarina; musician=músico/música; athlete=atleta;
      priest=sacerdote/cura; librarian=bibliotecario/bibliotecaria; sailor=marinero/marinera`,
  },
  // ---------- Unidad 3 ----------
  {
    id: 'adjetivos2',
    name: 'Más adjetivos',
    icon: '💬',
    week: 3,
    words: `safe=seguro/segura; dangerous=peligroso/peligrosa; loud=fuerte/alto/ruidoso; bright=brillante/luminoso/luminosa;
      round=redondo/redonda; flat=plano/plana/llano/llana; sharp=afilado/afilada; smooth=liso/lisa/suave; rough=áspero/áspera;
      thick=grueso/gruesa/espeso/espesa; tight=apretado/apretada/ajustado/ajustada; loose=suelto/suelta/flojo/floja; huge=enorme;
      tiny=diminuto/diminuta/minúsculo/minúscula; fantastic=fantástico/fantástica; wonderful=maravilloso/maravillosa;
      awful=horrible/fatal; amazing=increíble/asombroso/asombrosa; excellent=excelente; perfect=perfecto/perfecta; strange=raro/rara/extraño/extraña;
      famous=famoso/famosa; useful=útil; useless=inútil; necessary=necesario/necesaria; possible=posible; impossible=imposible;
      public=público/pública; private=privado/privada; simple=sencillo/sencilla; complicated=complicado/complicada; modern=moderno/moderna;
      ancient=antiguo/antigua; comfortable=cómodo/cómoda; uncomfortable=incómodo/incómoda; alive=vivo/viva; dead=muerto/muerta;
      awake=despierto/despierta; asleep=dormido/dormida; ready=listo/lista/preparado/preparada; correct=correcto/correcta;
      careful=cuidadoso/cuidadosa/con cuidado; special=especial; typical=típico/típica; favourite/favorite=favorito/favorita;
      main=principal; whole=entero/entera; enormous=enorme; lovely=encantador/encantadora/precioso/preciosa`,
  },
  // ---------- Unidad 4 ----------
  {
    id: 'animales2',
    name: 'Más animales',
    icon: '🦓',
    week: 4,
    words: `cheetah=guepardo; leopard=leopardo; panther=pantera; gorilla=gorila; hippo/hippopotamus=hipopótamo; rhino/rhinoceros=rinoceronte;
      polar bear=oso polar; seal=foca; otter=nutria; beaver=castor; mole=topo; hare=liebre; badger=tejón; wild boar=jabalí; lamb=cordero;
      calf=ternero/ternera; foal=potro; ox=buey; mule=mula; rooster/cock=gallo; turkey=pavo; peacock=pavo real; flamingo=flamenco;
      crow=cuervo; sparrow=gorrión; stork=cigüeña; vulture=buitre; falcon/hawk=halcón; woodpecker=pájaro carpintero; jellyfish=medusa;
      starfish=estrella de mar; seahorse=caballito de mar; lobster=langosta/bogavante; mussel=mejillón; clam=almeja; oyster=ostra;
      trout=trucha; cod=bacalao; sardine=sardina; wasp=avispa; beetle=escarabajo; ladybird/ladybug=mariquita; grasshopper=saltamontes;
      cricket=grillo; scorpion=escorpión/alacrán; flea=pulga; tail=cola/rabo; wing=ala; feather=pluma; fur=pelo/pelaje; paw=pata;
      horn=cuerno; beak=pico; nest=nido; shell=caparazón/concha; cage=jaula; farm=granja; zoo keeper=cuidador del zoo/cuidadora del zoo`,
  },
  {
    id: 'personas',
    name: 'Personas',
    icon: '🧑‍🤝‍🧑',
    week: 4,
    words: `person=persona; people=gente/personas; man=hombre; woman=mujer; men=hombres; women=mujeres; boy=niño/chico; girl=niña/chica;
      guy=chico/tío; teenager=adolescente; adult=adulto/adulta; old man=anciano/hombre mayor; old woman=anciana/mujer mayor;
      stranger=desconocido/desconocida/extraño/extraña; guest=invitado/invitada; host=anfitrión/anfitriona; owner=dueño/dueña/propietario/propietaria;
      member=miembro/socio/socia; leader=líder; king=rey; queen=reina; prince=príncipe; princess=princesa; hero=héroe; heroine=heroína;
      enemy=enemigo/enemiga; crowd=multitud/muchedumbre; couple=pareja; group=grupo;
      best friend=mejor amigo/mejor amiga; flatmate/roommate=compañero de piso/compañera de piso; classmates=compañeros de clase;
      grown-up=adulto/mayor; kid=niño/niña/crío; toddler=niño pequeño/niña pequeña; elderly=ancianos/personas mayores`,
  },
  // ---------- Unidad 5 ----------
  {
    id: 'tareas',
    name: 'Tareas de casa y rutina',
    icon: '🧹',
    week: 5,
    words: `do the washing-up/wash the dishes=fregar los platos/lavar los platos; do the laundry=hacer la colada/lavar la ropa;
      do the ironing=planchar; make the bed=hacer la cama; tidy up=ordenar/recoger; sweep=barrer; mop the floor=fregar el suelo;
      take out the rubbish/take out the trash=sacar la basura; do the shopping=hacer la compra; go shopping=ir de compras;
      walk the dog=pasear al perro; feed the cat=dar de comer al gato; water the plants=regar las plantas; have a nap=echarse la siesta/dormir la siesta;
      comb your hair/comb my hair=peinarse; shave=afeitarse; put on make-up=maquillarse; get undressed=desvestirse/desnudarse;
      take off=quitarse; put on=ponerse; go out=salir; come back=volver/regresar; get home=llegar a casa; catch the bus=coger el autobús;
      miss the bus=perder el autobús; check=comprobar/revisar; turn on/switch on=encender; turn off/switch off=apagar;
      set the alarm=poner el despertador; relax=relajarse; chat=charlar/chatear; text=mandar un mensaje/escribir un mensaje;
      surf the internet=navegar por internet; pick up=recoger; drop off=dejar; hoover/vacuum=pasar la aspiradora; dust=quitar el polvo;
      cook dinner=hacer la cena/preparar la cena; lay the table/set the table=poner la mesa; clear the table=quitar la mesa`,
  },
  // ---------- Unidad 6 ----------
  {
    id: 'herramientas',
    name: 'Herramientas y utensilios',
    icon: '🔧',
    week: 6,
    words: `hammer=martillo; screwdriver=destornillador; nail=clavo; screw=tornillo; ladder=escalera de mano/escalera; rope=cuerda;
      bucket=cubo; broom=escoba; mop=fregona; tape=cinta adhesiva/celo/cinta; glue=pegamento/cola; string=cordel/cuerda; needle=aguja;
      thread=hilo; torch/flashlight=linterna; saw=sierra; drill=taladro; wire=alambre/cable; chain=cadena; lock=cerradura/candado;
      hook=gancho; tool=herramienta; toolbox=caja de herramientas; paintbrush=pincel/brocha; sack=saco; calculator=calculadora;
      alarm clock=despertador; vase=jarrón/florero; frame=marco; key ring=llavero; sponge=esponja; hanger=percha; dustpan=recogedor;
      bin bag=bolsa de basura; clothes peg=pinza de la ropa/pinza; light switch=interruptor; extension lead=alargador/alargadera;
      pliers=alicates; spanner/wrench=llave inglesa; shovel/spade=pala; axe=hacha; safety pin=imperdible`,
  },
  // ---------- Unidad 7 ----------
  {
    id: 'tiempo2',
    name: 'Expresiones de tiempo',
    icon: '⌛',
    week: 7,
    words: `last week=la semana pasada; last night=anoche; the day before yesterday=anteayer/antes de ayer; the day after tomorrow=pasado mañana;
      this morning=esta mañana; this afternoon=esta tarde; every week=todas las semanas/cada semana; every month=todos los meses/cada mes;
      once a week=una vez a la semana; on time=a tiempo/puntual; recently=recientemente/últimamente; nowadays=hoy en día/actualmente;
      at the moment=en este momento/ahora mismo; right now=ahora mismo; during=durante; until=hasta; since=desde; while=mientras;
      meanwhile=mientras tanto; finally=finalmente/por fin; first of all=en primer lugar/primero; later on=más adelante; forever=para siempre;
      decade=década; fortnight=quincena/dos semanas; daily=diario/diaria/a diario; weekly=semanal; monthly=mensual; yearly=anual;
      immediately=inmediatamente/enseguida; suddenly=de repente; next month=el mes que viene/el próximo mes; at night=por la noche;
      in the morning=por la mañana; in the afternoon=por la tarde; on Mondays=los lunes; at Christmas=en Navidad; all day=todo el día;
      half an hour=media hora; a quarter of an hour=un cuarto de hora`,
  },
  // ---------- Unidad 8 ----------
  {
    id: 'tiendas',
    name: 'Tiendas y lugares',
    icon: '🏪',
    week: 8,
    words: `butcher's=carnicería; fishmonger's=pescadería; greengrocer's=frutería; shoe shop=zapatería; jeweller's/jewelry store=joyería;
      toy shop=juguetería; newsagent's=quiosco; florist's=floristería; clothes shop=tienda de ropa; department store=grandes almacenes;
      hardware store=ferretería; stationery shop=papelería; dry cleaner's=tintorería; launderette=lavandería; travel agency=agencia de viajes;
      estate agent's=inmobiliaria; health centre=centro de salud; town centre/city centre=centro de la ciudad/centro; old town=casco antiguo;
      outskirts=afueras; suburb=barrio residencial/afueras; prison=cárcel/prisión; embassy=embajada; mosque=mezquita; temple=templo;
      cemetery=cementerio; playground=parque infantil; skyscraper=rascacielos; roundabout=rotonda/glorieta; tunnel=túnel; avenue=avenida;
      zebra crossing=paso de cebra; bench=banco; rubbish bin=papelera; pedestrian=peatón/peatona; pedestrian street=calle peatonal;
      shopping street=calle comercial; ice-cream shop=heladería; cake shop=pastelería; sports centre=polideportivo; swimming baths=piscina municipal`,
  },
  {
    id: 'movimiento',
    name: 'Moverse por la ciudad',
    icon: '🧭',
    week: 8,
    words: `turn=girar; turn left=girar a la izquierda; turn right=girar a la derecha; cross=cruzar; go straight on=seguir recto/ir todo recto;
      get on=subir/subirse; get off=bajar/bajarse; park=aparcar; stop=parar/pararse; get lost=perderse; take the first left=coger la primera a la izquierda;
      at the end of=al final de; on the corner=en la esquina; around the corner=a la vuelta de la esquina; across from=enfrente de;
      go past=pasar por delante de; up the street=calle arriba; down the street=calle abajo; nearby=cerca/por aquí cerca; far away=muy lejos;
      ten minutes away=a diez minutos; how far=a qué distancia; which way=por dónde; directions=indicaciones; lost=perdido/perdida;
      map app=aplicación de mapas; meeting point=punto de encuentro; ride a bike=montar en bici/ir en bici; take a taxi=coger un taxi`,
  },
  // ---------- Unidad 9 ----------
  {
    id: 'materiales',
    name: 'Materiales, formas y medidas',
    icon: '📐',
    week: 9,
    words: `wood=madera; plastic=plástico; iron=hierro; steel=acero; copper=cobre; silk=seda; cardboard=cartón; rubber=goma/caucho;
      concrete=hormigón; brick=ladrillo; marble=mármol; circle=círculo; triangle=triángulo; rectangle=rectángulo; square=cuadrado;
      line=línea; dot=punto; striped=de rayas/a rayas; spotted=de lunares; checked=de cuadros; plain=liso/lisa/de un color;
      pattern=estampado/diseño/patrón; shape=forma; length=longitud/largo; width=anchura/ancho; height=altura; weight=peso;
      centimetre/centimeter=centímetro; metre/meter=metro; kilometre/kilometer=kilómetro; kilogram=kilogramo/kilo; gram=gramo; litre/liter=litro;
      half a kilo=medio kilo; inch=pulgada`,
  },
  {
    id: 'ropa2',
    name: 'Más ropa',
    icon: '🧥',
    week: 9,
    words: `raincoat=chubasquero/impermeable; slippers=zapatillas de estar por casa/pantuflas/zapatillas; tracksuit=chándal; waistcoat=chaleco;
      high heels/heels=tacones/zapatos de tacón; handbag=bolso; jewellery/jewelry=joyas; sleeve=manga; collar=cuello; hood=capucha;
      shoelaces/laces=cordones; tights=medias/leotardos; bra=sujetador; dressing gown/bathrobe=bata/albornoz; beanie/woolly hat=gorro;
      mittens=manoplas; flip-flops=chanclas; sunhat=sombrero de sol/pamela; long-sleeved=de manga larga; short-sleeved=de manga corta;
      tight-fitting=ajustado/ajustada; baggy=ancho/ancha/holgado/holgada; second-hand=de segunda mano; changing room=probador; outfit=conjunto/modelito`,
  },
  {
    id: 'playa',
    name: 'Mar y playa',
    icon: '🏖️',
    week: 9,
    words: `parasol/sunshade=sombrilla; deckchair=tumbona; bucket and spade=cubo y pala; seashell=concha; seaweed=algas; lighthouse=faro;
      sailboat/sailing boat=velero; surfboard=tabla de surf; tide=marea; sandcastle=castillo de arena; goggles=gafas de natación/gafas de bucear;
      sunbathe=tomar el sol; sunburn=quemadura solar; suncream=crema solar/protector solar; beach towel=toalla de playa; shore=orilla;
      pier=muelle/embarcadero; promenade=paseo marítimo; diving=buceo; snorkelling=esnórquel/buceo con tubo; swim ring=flotador;
      lifejacket=chaleco salvavidas; calm sea=mar en calma; rough sea=mar picado/mar agitado`,
  },
  // ---------- Unidad 10 ----------
  {
    id: 'comida2',
    name: 'Platos, dulces y especias',
    icon: '🥘',
    week: 10,
    words: `roast chicken=pollo asado; fried egg=huevo frito; boiled egg=huevo cocido/huevo duro; scrambled eggs=huevos revueltos; toast=tostada;
      pancake=tortita/crepe; muffin=magdalena; doughnut/donut=dónut/rosquilla; croissant=cruasán; crisps=patatas fritas de bolsa/patatas de bolsa;
      popcorn=palomitas; sweets/candy=caramelos/golosinas/chuches; lollipop=piruleta; chewing gum=chicle; hamburger/burger=hamburguesa;
      hot dog=perrito caliente; meatballs=albóndigas; stew=guiso/estofado; rice pudding=arroz con leche; noodles=fideos; spaghetti=espaguetis;
      bacon=beicon/panceta; mayonnaise=mayonesa; mustard=mostaza; spice=especia; herbs=hierbas; cinnamon=canela; mint=menta/hierbabuena;
      basil=albahaca; vanilla=vainilla; ginger=jengibre; lemonade=limonada; soft drink=refresco; hot chocolate=chocolate caliente;
      cocktail=cóctel; orange juice=zumo de naranja; tap water=agua del grifo; ice cube=cubito de hielo; slice=rebanada/loncha/trozo;
      piece=trozo/pedazo; portion=ración; tin/can=lata; packet=paquete; jar=tarro/bote; loaf=barra de pan/pan de molde;
      starter=primer plato/entrante; main course=segundo plato/plato principal; side dish=guarnición; takeaway=comida para llevar;
      vegetarian=vegetariano/vegetariana; vegan=vegano/vegana; gluten-free=sin gluten; homemade=casero/casera; leftovers=sobras;
      cutlery=cubiertos; tasty=sabroso/sabrosa/rico/rica`,
  },
  // ---------- Unidad 11 ----------
  {
    id: 'adverbios',
    name: 'Adverbios útiles',
    icon: '↔️',
    week: 11,
    words: `badly=mal; carefully=con cuidado/cuidadosamente; easily=fácilmente/con facilidad; quietly=en silencio/silenciosamente/bajito;
      loudly=en voz alta/alto/fuerte; together=juntos/juntas; alone=solo/sola; almost=casi; enough=suficiente/bastante; quite=bastante;
      really=realmente/de verdad/muy; only=solo/solamente; even=incluso/hasta; just=justo/solo/acabar de; everywhere=en todas partes/por todas partes;
      somewhere=en algún sitio/en alguna parte; nowhere=en ningún sitio/en ninguna parte; outside=fuera/afuera; inside=dentro/adentro;
      above=encima/arriba; below=debajo/abajo; around=alrededor/por; away=fuera/lejos; ahead=delante/adelante; back home=de vuelta a casa;
      a bit=un poco; so much=tanto; too much=demasiado; at least=al menos/por lo menos; of course=por supuesto/claro/claro que sí;
      exactly=exactamente/justo; certainly=seguro/desde luego; hardly=apenas; perhaps=quizás/tal vez/quizá`,
  },
  {
    id: 'relaciones',
    name: 'Relaciones sociales',
    icon: '🤝',
    week: 11,
    words: `relationship=relación; friendship=amistad; fall in love=enamorarse; break up=romper/cortar/separarse; get married=casarse;
      divorce=divorcio/divorciarse; apologise/apologize=pedir perdón/disculparse; forgive=perdonar; trust=confianza/confiar; respect=respeto/respetar;
      secret=secreto; support=apoyo/apoyar; get on well=llevarse bien; get along=llevarse bien; argument=discusión; fight=pelea/pelearse;
      make friends=hacer amigos; keep in touch=mantener el contacto/seguir en contacto; miss someone=echar de menos a alguien;
      introduce=presentar; date=cita/salir con; engaged=prometido/prometida/comprometido/comprometida; honeymoon=luna de miel;
      jealousy=celos; loyalty=lealtad; kindness=amabilidad; gossip=cotilleo/cotillear; compliment=cumplido/piropo; thank=agradecer/dar las gracias;
      congratulate=felicitar; greet=saludar; meet up=quedar`,
  },
  {
    id: 'sentidos',
    name: 'Los sentidos y las sensaciones',
    icon: '👂',
    week: 11,
    words: `sight=vista; hearing=oído; sense=sentido; noise=ruido; sound=sonido; silence=silencio; darkness=oscuridad; shadow=sombra;
      colourful/colorful=colorido/colorida/de colores; smell=olor; taste=sabor/gusto; touch=tacto; feel cold=tener frío; feel hot=tener calor;
      be hungry=tener hambre; be thirsty=tener sed; be sleepy=tener sueño; be afraid=tener miedo; be in a hurry=tener prisa; be right=tener razón;
      be lucky=tener suerte; it smells good=huele bien; it tastes good=sabe bien;
      it sounds good=suena bien; it looks good=tiene buena pinta/parece bueno; blind=ciego/ciega; deaf=sordo/sorda`,
  },
  // ---------- Unidad 12 ----------
  {
    id: 'verbos3',
    name: 'Verbos avanzados',
    icon: '🧩',
    week: 12,
    words: `agree=estar de acuerdo; disagree=no estar de acuerdo; allow=permitir/dejar; argue=discutir; avoid=evitar; complain=quejarse;
      continue=continuar/seguir; cost=costar; count=contar; cover=cubrir/tapar; describe=describir; destroy=destruir; develop=desarrollar;
      die=morir/morirse; discover=descubrir; drop=dejar caer/soltar/caerse; earn=ganar; feel=sentir/sentirse; fill=llenar/rellenar;
      happen=pasar/ocurrir/suceder; hide=esconder/esconderse; hold=sujetar/sostener/agarrar; hurry=darse prisa/apresurarse; imagine=imaginar;
      include=incluir; kill=matar; knock=llamar/golpear; land=aterrizar; let=dejar/permitir; lie=mentir/tumbarse; lift=levantar;
      mean=significar/querer decir; mention=mencionar; notice=notar/darse cuenta; own=tener/poseer; point=señalar; protect=proteger;
      prove=demostrar/probar; reach=alcanzar/llegar a; realise/realize=darse cuenta; reduce=reducir; refuse=negarse/rechazar;
      reply=responder/contestar; seem=parecer; share=compartir; shout=gritar; steal=robar; suggest=sugerir/proponer; wonder=preguntarse;
      worry=preocuparse; accept=aceptar; add=añadir/sumar; attack=atacar; belong=pertenecer; check out=echar un vistazo/dejar el hotel;
      collect=coleccionar/recoger; compare=comparar; deliver=entregar/repartir; depend=depender; enter=entrar; escape=escapar/escaparse;
      exist=existir; expect=esperar; fail=fallar/suspender; fit=caber/quedar bien; hang=colgar; increase=aumentar; join=unirse/apuntarse;
      kick=dar una patada; knit=tejer/hacer punto; manage=gestionar/conseguir; marry=casarse con; order=pedir/ordenar; pack=hacer la maleta;
      prepare=preparar; print=imprimir; promise=prometer; recommend=recomendar; rent=alquilar; ring=llamar/sonar; rob=atracar/robar;
      shake=agitar/temblar; shut=cerrar; smoke=fumar; spell=deletrear; spill=derramar; stand=estar de pie/soportar; teach=enseñar;
      tie=atar; waste=desperdiciar/malgastar; whisper=susurrar; wish=desear; wrap=envolver; wear out=desgastar`,
  },
  {
    id: 'viajes2',
    name: 'En el hotel y el aeropuerto',
    icon: '🧳',
    week: 12,
    words: `key card=tarjeta de la habitación; lobby=vestíbulo; compass=brújula; round trip=ida y vuelta; one-way ticket/single ticket=billete de ida/billete sencillo;
      return ticket=billete de ida y vuelta; travel insurance=seguro de viaje; cancelled/canceled=cancelado/cancelada; lost property=objetos perdidos;
      information desk=mostrador de información/información; exchange rate=tipo de cambio; tour=visita/recorrido/excursión;
      view=vista/vistas; monument=monumento; ruins=ruinas; resort=complejo turístico; jet lag=desfase horario/jet lag; window seat=asiento de ventanilla;
      aisle seat=asiento de pasillo; hand luggage=equipaje de mano; security check=control de seguridad; terminal=terminal de aeropuerto;
      check-in desk=mostrador de facturación; room service=servicio de habitaciones; breakfast included=desayuno incluido;
      full board=pensión completa; half board=media pensión; fully booked=completo/completa; tourist information=oficina de turismo;
      sightseeing tour=visita turística; local food=comida típica/comida local`,
  },
  // ---------- Unidad 13 ----------
  {
    id: 'naturaleza2',
    name: 'Plantas, paisajes y el universo',
    icon: '🌌',
    week: 13,
    words: `bush=arbusto; palm tree=palmera; pine=pino; oak=roble; rose=rosa; sunflower=girasol; daisy=margarita; tulip=tulipán;
      cliff=acantilado; bay=bahía; glacier=glaciar; stream=arroyo; pond=estanque; horizon=horizonte; landscape=paisaje;
      soil=tierra/suelo; dust=polvo; smoke=humo; ash=ceniza; earthquake=terremoto; flood=inundación; drought=sequía; hurricane=huracán;
      wildfire/forest fire=incendio forestal; universe=universo; space=espacio; galaxy=galaxia; astronaut=astronauta; rocket=cohete;
      satellite=satélite; comet=cometa; telescope=telescopio; Mars=Marte; orbit=órbita; gravity=gravedad; alien=extraterrestre;
      spaceship=nave espacial; North Pole=Polo Norte; equator=ecuador; climate change=cambio climático; global warming=calentamiento global;
      renewable energy=energía renovable; solar panel=placa solar/panel solar; wind farm=parque eólico; wildlife=fauna/vida salvaje;
      endangered=en peligro de extinción; reserve=reserva natural; recycling bin=contenedor de reciclaje`,
  },
  {
    id: 'fiestas',
    name: 'Fiestas y celebraciones',
    icon: '🎉',
    week: 13,
    words: `Christmas=Navidad; New Year=Año Nuevo; Easter=Semana Santa/Pascua; Christmas Eve=Nochebuena; New Year's Eve=Nochevieja;
      anniversary=aniversario; balloon=globo; fireworks=fuegos artificiales; parade=desfile; costume=disfraz; mask=máscara/mascarilla;
      decorations=adornos/decoración; Christmas tree=árbol de Navidad; Father Christmas/Santa Claus=Papá Noel; the Three Kings=los Reyes Magos;
      congratulations=enhorabuena/felicidades; happy birthday=feliz cumpleaños; merry Christmas=feliz Navidad; happy New Year=feliz Año Nuevo;
      cheers=salud; carnival=carnaval; bride=novia; groom=novio; ceremony=ceremonia; toast=brindis; dress up=disfrazarse/arreglarse;
      surprise party=fiesta sorpresa; wrapping paper=papel de regalo; invitation card=tarjeta de invitación; bank holiday/public holiday=día festivo/festivo`,
  },
  // ---------- Unidad 14 ----------
  {
    id: 'tecnologia2',
    name: 'Internet y redes',
    icon: '📱',
    week: 14,
    words: `smartphone=teléfono inteligente/móvil; tablet=tableta; webcam=cámara web; hard drive=disco duro; memory=memoria;
      USB stick/memory stick=memoria USB/pendrive/lápiz de memoria; touchscreen=pantalla táctil; scanner=escáner;
      social media/social networks=redes sociales; profile=perfil; follower=seguidor/seguidora; post=publicación/publicar; comment=comentario/comentar;
      notification=notificación; log in=iniciar sesión/entrar; log out=cerrar sesión/salir; sign up=registrarse/darse de alta;
      username=nombre de usuario; browser=navegador; search engine=buscador/motor de búsqueda; homepage=página de inicio/portada;
      attachment=archivo adjunto/adjunto; inbox=bandeja de entrada; artificial intelligence=inteligencia artificial; programming=programación;
      computer science=informática; keyboard shortcut=atajo de teclado; backup=copia de seguridad; cloud storage=almacenamiento en la nube;
      wireless=inalámbrico/inalámbrica; charge=cargar; turn off the phone=apagar el móvil; video call=videollamada; online shopping=compras por internet;
      install=instalar; uninstall=desinstalar; restart=reiniciar; crash=bloquearse/colgarse; screen time=tiempo de pantalla`,
  },
  {
    id: 'banco',
    name: 'El banco y la economía',
    icon: '🏦',
    week: 14,
    words: `bank account=cuenta bancaria/cuenta del banco; savings=ahorros; loan=préstamo; debt=deuda; interest=interés/intereses;
      cash machine/ATM=cajero automático/cajero; tax=impuesto; mortgage=hipoteca; income=ingresos; expenses=gastos; profit=beneficio/ganancia/ganancias;
      loss=pérdida/pérdidas; payment=pago; bank transfer=transferencia/transferencia bancaria; banknote/note=billete; wealth=riqueza;
      insurance=seguro; afford=permitirse; owe=deber; pay back=devolver; withdraw money=sacar dinero; PIN number=número secreto/PIN;
      economy=economía; poverty=pobreza; inflation=inflación; wage=sueldo/salario;
      price rise=subida de precios; free of charge=gratis/gratuito`,
  },
  // ---------- Unidad 15 ----------
  {
    id: 'deportes2',
    name: 'Entrenar y competir',
    icon: '🏅',
    week: 15,
    words: `ski=esquiar; skate=patinar; skateboard=monopatín; dive=bucear/tirarse de cabeza; shoot=disparar/tirar/chutar; hit=golpear/pegar;
      train=entrenar; warm up=calentar; stretch=estirar/estirarse; sweat=sudar/sudor; fit=en forma; marathon=maratón; trophy=trofeo;
      prize=premio; winner=ganador/ganadora; loser=perdedor/perdedora; opponent=rival/adversario/adversaria; whistle=silbato;
      half-time=descanso/medio tiempo; extra time=prórroga; penalty=penalti; corner kick=córner/saque de esquina; goalkeeper=portero/portera;
      defender=defensa; striker=delantero/delantera; fans=afición/aficionados; tournament=torneo; league=liga; season ticket=abono de temporada;
      personal best=marca personal/récord personal; work out=hacer ejercicio/entrenar; jog=hacer footing/trotar; gym membership=cuota del gimnasio`,
  },
  {
    id: 'cine',
    name: 'Cine, tele y lectura',
    icon: '🎬',
    week: 15,
    words: `cartoon=dibujos animados; comedy=comedia; horror film=película de terror; thriller=película de suspense/thriller; documentary=documental;
      news=noticias/telediario; channel=canal; programme/show=programa; episode=episodio/capítulo; character=personaje; plot=argumento/trama;
      ending=final; subtitles=subtítulos; scene=escena; audience=público; stage=escenario; review=crítica/reseña; script=guion;
      film star=estrella de cine; science fiction=ciencia ficción; love story=historia de amor; box office=taquilla;
      bestseller=superventas/éxito de ventas; author=autor/autora; chapter=capítulo; page=página; cover=portada/cubierta;
      comic book=cómic/tebeo; fairy tale=cuento de hadas; title=título; poetry=poesía; streaming platform=plataforma de streaming;
      watch a series=ver una serie; binge-watch=ver de un tirón/maratón de series`,
  },
  {
    id: 'medico',
    name: 'En el médico',
    icon: '🏥',
    week: 15,
    words: `patient=paciente; operation=operación; X-ray=radiografía; injection=inyección; vaccine=vacuna; waiting room=sala de espera;
      plaster=tirita/escayola; crutches=muletas; wheelchair=silla de ruedas; blood test=análisis de sangre; pregnant=embarazada; rash=sarpullido/erupción;
      itch=picor/picar; dizzy=mareado/mareada; vomit=vomitar; bleed=sangrar; burn=quemadura/quemar/quemarse; bruise=moratón/cardenal;
      heart attack=infarto/ataque al corazón; cure=curar/cura; recover=recuperarse; symptom=síntoma; treatment=tratamiento;
      sick note=justificante médico/baja; health insurance=seguro médico; temperature check=tomar la temperatura; runny nose=mocos/nariz que moquea;
      earache=dolor de oídos; backache=dolor de espalda; feel sick=tener náuseas/estar mareado; first aid=primeros auxilios;
      painkiller=analgésico/calmante; side effect=efecto secundario; get better=mejorar/ponerse mejor`,
  },
  // ---------- Unidad 16 ----------
  {
    id: 'trabajo2',
    name: 'El mundo de la empresa',
    icon: '🏢',
    week: 16,
    words: `resignation=dimisión/renuncia; quit=dejar/renunciar; headquarters=sede/sede central; branch=sucursal/delegación; shift=turno;
      lunch break=pausa para comer/descanso para comer; teamwork=trabajo en equipo; leadership=liderazgo; strategy=estrategia;
      product=producto; service=servicio; advertising=publicidad; supplier=proveedor/proveedora; agreement=acuerdo; negotiate=negociar;
      deal=trato/acuerdo; conference=congreso/conferencia; training course=curso de formación; qualification=titulación/cualificación;
      internship=prácticas; applicant=candidato/candidata/solicitante; job offer=oferta de trabajo/oferta de empleo;
      job interview=entrevista de trabajo; remote work/working from home=teletrabajo/trabajo a distancia; workplace=lugar de trabajo;
      coworker=compañero de trabajo/compañera de trabajo; shareholder=accionista; startup=empresa emergente/startup; growth=crecimiento;
      sales target=objetivo de ventas; feedback=comentarios/opinión; to-do list=lista de tareas/lista de pendientes; skill set=conjunto de habilidades;
      day off=día libre; annual leave=vacaciones anuales; payslip=nómina; trade union=sindicato`,
  },
  {
    id: 'expresiones',
    name: 'Conectores y frases hechas',
    icon: '💡',
    week: 16,
    words: `however=sin embargo; therefore=por lo tanto/por tanto; although=aunque; so=así que/entonces; if=si; unless=a menos que/a no ser que;
      instead=en su lugar/en cambio; actually=en realidad/de hecho; obviously=obviamente/evidentemente; especially=especialmente/sobre todo;
      anyway=de todos modos/en fin/bueno; for example=por ejemplo; in my opinion=en mi opinión; I think so=creo que sí;
      I don't think so=creo que no; it depends=depende; no problem=no hay problema/sin problema; never mind=no importa/da igual;
      good luck=buena suerte/suerte; well done=bien hecho/muy bien; take care=cuídate; enjoy your meal=que aproveche/buen provecho;
      get well soon=que te mejores; how much is it=cuánto es/cuánto cuesta; what time is it=qué hora es; I don't know=no sé/no lo sé;
      I don't understand=no entiendo/no lo entiendo; can you help me=puedes ayudarme/me puedes ayudar/me ayudas; let's go=vamos;
      hurry up=date prisa/rápido; be careful=ten cuidado; watch out=cuidado/ojo; what's up=qué pasa/qué tal; it doesn't matter=no importa/da igual;
      as well=también; in the end=al final; by the way=por cierto; on the other hand=por otro lado/por otra parte; first of all=antes de nada/primero;
      to be honest=para ser sincero/la verdad; I agree=estoy de acuerdo; I'm not sure=no estoy seguro/no estoy segura; that's right=eso es/exacto`,
  },
  {
    id: 'universidad',
    name: 'Universidad y formación',
    icon: '🏫',
    week: 16,
    words: `lecture=clase magistral/conferencia/clase; lecturer=profesor universitario/profesora universitaria; essay=redacción/ensayo;
      research=investigación/investigar; thesis=tesis doctoral/tesis; scholarship=beca; enrol/enroll=matricularse/inscribirse; term=trimestre/semestre;
      notes=apuntes; graduate=graduarse/licenciarse; master's degree=máster; PhD=doctorado; headteacher=director del colegio/directora del colegio;
      pupil=alumno/alumna; online course=curso en línea/curso online; certificate=certificado;
      group work=trabajo en grupo; study hard=estudiar mucho; revise=repasar; learn by heart=aprender de memoria;
      take notes=tomar apuntes; make a mistake=cometer un error/equivocarse; ask a question=hacer una pregunta; raise your hand=levantar la mano;
      practise/practice=practicar; native speaker=hablante nativo/nativo; accent=acento; fluent=con fluidez/fluido/fluida; level=nivel`,
  },
];
