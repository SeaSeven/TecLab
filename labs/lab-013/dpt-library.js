/** Biblioteca DPT de consulta, basada en KNX Interworking 3/7/2.
 * Les fitxes descriuen subtipus representatius, no tots els subtipus normalitzats.
 * El simulador només interpreta els identificadors assenyalats com a disponibles.
 */
export const DPT_SOURCE='https://support.knx.org/hc/en-us/articles/15392604906514-Interworking-Datapoint-types';
export const DPT_FAMILIES=Object.freeze([
 ['1','1 bit','Booleans i ordres binàries','Encesa, posicions i sentits'],
 ['2','2 bits','Control amb prioritat','Ordre i habilitació'],
 ['3','4 bits','Regulació relativa','Sentit i codi de pas'],
 ['4','1 byte','Caràcters','ASCII o ISO 8859-1'],
 ['5','1 byte','Valors sense signe / escalats','Percentatges, angles i comptadors'],
 ['6','1 byte','Valors amb signe','Nombres de −128 a 127'],
 ['7','2 bytes','Valors sense signe','Comptadors de 16 bits'],
 ['8','2 bytes','Valors amb signe','Valors de 16 bits'],
 ['9','2 bytes','Decimals KNX (coma flotant)','Temperatura i magnituds físiques'],
 ['10','3 bytes','Hora','Dia de setmana i hora'],
 ['11','3 bytes','Data','Dia, mes i any'],
 ['12','4 bytes','Valors sense signe','Comptadors de 32 bits'],
 ['13','4 bytes','Valors amb signe','Comptadors de 32 bits'],
 ['14','4 bytes','Decimals IEEE 754','Magnituds físiques de 32 bits'],
 ['15','4 bytes','Dades d’accés','Codis i indicadors d’accés'],
 ['16','14 bytes','Text de longitud fixa','Cadenes de caràcters'],
 ['17','1 byte','Número d’escena','Selecció d’escena'],
 ['18','1 byte','Control d’escena','Crida i memorització'],
 ['19','8 bytes','Data i hora completes','Calendari, hora i indicadors'],
 ['20','1 byte','Enumeracions','Modes de funcionament i HVAC'],
 ['21','1 byte','Indicadors d’estat','8 indicadors binaris'],
 ['22','2 bytes','Indicadors d’estat','16 indicadors binaris'],
 ['23','2 bits','Accions codificades','Accions ON/OFF o alarmes'],
 ['24','variable','Text ISO 8859-1','Cadenes de longitud variable'],
 ['25','1 byte','Dos grups de 4 bits','Dobles nibbles'],
 ['26','1 byte','Informació d’escena','Número i indicador d’escena'],
 ['27','4 bytes','Informació combinada ON/OFF','Estats de diversos canals'],
 ['28','variable','Text UTF-8','Cadenes de longitud variable'],
 ['29','8 bytes','Enter amb signe de 64 bits','Energia i comptadors extensos'],
 ['30','3 bytes','Indicadors de 24 canals','Activació de canals'],
 ['31','1 byte','Accions ampliades HVAC','Ordres de pulsador per a modes HVAC'],
 ['200–284','variable','Tipus compostos i especialitzats','Climatització, energia, color, DALI i altres'],
].map(([id,size,name,description])=>Object.freeze({id,size,name,description})));

// Statutes are deliberately explicit: reference-only entries cannot be programmed in TecLab.
const raw=[
 ['1.001','Commutació (Switch)','1','1 bit','0 = OFF · 1 = ON','Polsador d’encesa i actuador de relé','disponible','Control binari d’una càrrega. La bombeta convencional rep 230 V des del relé, no un telegrama KNX.'],
 ['1.002','Booleà','1','1 bit','0 = fals · 1 = cert','Indicadors i estats lògics','consulta','La interpretació de fals i cert depèn de l’objecte configurat.'],
 ['1.007','Pas (Step)','1','1 bit','0 = disminuir · 1 = augmentar','Persiana: ordre de pas / aturada','disponible','Per al control de persianes, una ordre al grup de pas/aturada pot aturar un moviment en curs. TecLab no simula encara l’orientació de les lamel·les.'],
 ['1.008','Pujar / baixar (UpDown)','1','1 bit','0 = pujar · 1 = baixar','Moviment continu de persianes','disponible','És una ordre de moviment diferent de la de pas/aturada.'],
 ['1.010','Inici / aturada (Start)','1','1 bit','0 = parar · 1 = iniciar','Ordres d’inici o aturada','consulta','No s’ha de confondre amb l’objecte específic de pas/aturada de persianes.'],
 ['2.001','Commutació amb control','2','2 bits','1 bit de control + 1 bit de valor','Ordres prioritàries','consulta','Només té efecte el valor de commutació quan el bit de control així ho indica.'],
 ['3.007','Regulació relativa (Control Dimming)','3','4 bits','1 bit de sentit + 3 bits de pas; codi 0 = aturar','Pulsació mantinguda sobre un dimmer','disponible','Indica augmentar o disminuir i el pas de regulació; no expressa directament un percentatge absolut.'],
 ['3.008','Control relatiu de persianes','3','4 bits','Sentit i pas de moviment','Control gradual de persianes','consulta','No confondre amb 1.008, que només transmet el sentit de moviment continu.'],
 ['4.001','Caràcter ASCII','4','1 byte','Un caràcter ASCII','Indicacions de text simples','consulta','Transporta un sol caràcter, no un text complet.'],
 ['5.001','Percentatge (Scaling)','5','1 byte','0–100 % ↔ 0–255 al telegrama','Posició de persiana i nivell de llum','disponible','La mateixa codificació serveix per a diverses magnituds escalades. TecLab la utilitza per a la posició de persianes i la intensitat del dimmer.'],
 ['5.003','Angle','5','1 byte','0–360°','Orientació o inclinació','consulta','El valor físic es representa escalat sobre un byte.'],
 ['5.010','Comptador sense signe','5','1 byte','0–255','Valors petits / comptadors','consulta','Tot i tenir un byte, no té la mateixa interpretació que 5.001.'],
 ['6.001','Comptador amb signe (8 bits)','6','1 byte','−128…127','Valors enters petits','consulta','A diferència de la família 5, pot representar valors negatius.'],
 ['7.001','Comptador sense signe (16 bits)','7','2 bytes','0–65.535','Comptadors i magnituds enteres','consulta','No és un DPT de temperatura ni un decimal.'],
 ['8.001','Comptador amb signe (16 bits)','8','2 bytes','−32.768…32.767','Valors enters amb signe','consulta',''],
 ['9.001','Temperatura','9','2 bytes','Temperatura expressada en °C','Sonda KNX de temperatura','consulta','Codificació KNX de coma flotant de 16 bits; el rang i la resolució no equivalen a un enter de 16 bits.'],
 ['9.004','Il·luminància','9','2 bytes','Valor en lux (lx)','Sensor de lluminositat ambiental','consulta','Mesura la llum rebuda per una superfície, no la potència d’una bombeta.'],
 ['9.005','Velocitat del vent','9','2 bytes','Valor en m/s','Estació meteorològica','consulta','Una estació pot ordenar mesures de protecció a les persianes.'],
 ['10.001','Hora del dia','10','3 bytes','Dia de setmana, hora, minuts i segons','Programacions horàries','consulta',''],
 ['11.001','Data','11','3 bytes','Dia, mes i any','Calendari','consulta',''],
 ['12.001','Comptador sense signe (32 bits)','12','4 bytes','0…4.294.967.295','Comptadors acumulats','consulta',''],
 ['13.001','Comptador amb signe (32 bits)','13','4 bytes','−2.147.483.648…2.147.483.647','Comptadors amb signe','consulta',''],
 ['14.056','Potència','14','4 bytes','Potència en W','Mesura de potència','consulta','Coma flotant IEEE 754 de 32 bits, diferent de la codificació de la família 9.'],
 ['15.000','Dades d’accés','15','4 bytes','Codi i indicadors de control','Control d’accés','consulta','Format compost; no és un enter ordinari de 32 bits.'],
 ['16.001','Text ISO 8859-1','16','14 bytes','14 caràcters com a màxim','Missatges en pantalla','consulta','Dada de longitud fixa.'],
 ['17.001','Número d’escena','17','1 byte','Escenes 0–63 (valor KNX intern)','Escenes d’il·luminació','consulta','A ETS la numeració mostrada a l’usuari pot començar per 1; la dada enviada conté 0–63.'],
 ['18.001','Control d’escena','18','1 byte','Cridar o memoritzar l’escena 0–63','Activació i aprenentatge d’escenes','consulta','El telegrama inclou un bit de crida/memorització.'],
 ['19.001','Data i hora','19','8 bytes','Data, hora i indicadors de validesa','Sincronització de temps','consulta',''],
 ['20.102','Mode HVAC','20','1 byte','Enumeració de modes','Climatització','consulta','El significat de cada valor depèn del subtipus, aquí mode HVAC.'],
 ['21.1010','Activació de 8 canals','21','1 byte','8 bits independents','Estats de diversos canals','consulta',''],
 ['22.1010','Activació de 16 canals','22','2 bytes','16 bits independents','Estats de diversos canals','consulta',''],
 ['23.001','Acció ON/OFF','23','2 bits','4 possibles codis d’acció','Ordres ON/OFF codificades','consulta',''],
 ['24.001','Text variable ISO 8859-1','24','variable','Cadena de longitud variable','Missatges i dades textuals','consulta',''],
 ['25.1000','Dobles nibbles','25','1 byte','Dues dades de 4 bits','Control compost','consulta',''],
 ['26.001','Informació d’escena','26','1 byte','Número i indicador d’escena','Consulta d’estats d’escena','consulta',''],
 ['27.001','Informació ON/OFF combinada','27','4 bytes','Màscares de valors i validesa','Estat de múltiples sortides','consulta',''],
 ['28.001','Text variable UTF-8','28','variable','Text codificat UTF-8','Etiquetes i missatges','consulta',''],
 ['29.010','Energia activa (64 bits)','29','8 bytes','Energia en Wh','Comptadors energètics','consulta',''],
 ['30.1010','Activació de 24 canals','30','3 bytes','24 bits independents','Estats multicanal','consulta',''],
 ['31.101','Acció ampliada HVAC','31','1 byte','Ordre de mode HVAC','Comandament de climatització','consulta',''],
 ['232.600','Color RGB','200–284','3 bytes','Components vermell, verd i blau (0–255)','Il·luminació LED de color','consulta','Tipus compost de l’interval especialitzat. Només s’ofereix com a referència.'],
 ['251.600','Color RGBW','200–284','6 bytes','Valors R, G, B, W i indicadors de validesa','Control de llum de color RGBW','consulta','Tipus compost de KNX amb més camps que RGB.'],
];
export const DPT_DETAILS=Object.freeze(raw.map(([id,name,family,size,range,use,status,note])=>Object.freeze({id,name,family,size,range,use,status,note})));
export const DPT_SIMULATED=Object.freeze(['1.001','1.007','1.008','3.007','5.001']);
export function filterDpt({query='',family='all',status='all',view='types'}={}){
 const q=String(query).toLocaleLowerCase('ca').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const norm=s=>String(s).toLocaleLowerCase('ca').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const entries=view==='families'?DPT_FAMILIES:DPT_DETAILS;
 return entries.filter(d=>(family==='all'||(view==='families'?d.id:d.family)===family)&& (status==='all'||(view==='types'&&d.status===status))&& (!q||norm([d.id,d.name,d.size,d.range,d.use,d.description].join(' ')).includes(q)));
}
