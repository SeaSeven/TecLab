/** TecLab LAB-013 · original didactic SVG illustrations (not manufacturer's artwork). */
const ink='#244957',line='#356477',soft='#ecf5f5',blue='#0b7278',accent='#c68b39';
const svgIcon=(path)=>`<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
export function navIcon(name){
 const shapes={
  muntatge:'<path d="M4 3v5l4 2v4l-4 2v5M20 3v5l-4 2v4l4 2v5M8 7h8M8 17h8"/><circle cx="12" cy="12" r="2"/>',
  programacio:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M8 13h4M16 13h0M8 17h8"/>',
  simulacio:'<path d="M8 5.5 19 12 8 18.5z"/><circle cx="12" cy="12" r="10"/>',
  diagnosi:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5M7 11l2 2 4-5"/>',
  ajuda:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.1 1.9c-1.1.9-1.6 1.3-1.6 2.6M12 17h.01"/>',
  afegir:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>',
  cataleg:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M11 3v18M3 9h18M3 15h8"/>',
  tancar:'<path d="M5 5 19 19M19 5 5 19"/>'
 };return svgIcon(shapes[name]||shapes.ajuda);
}
export function familyIcon(key){
 if(['mains','mcb','rcd','psu'].includes(key))return navIcon('muntatge');
 if(['button','button2','button4','blindButton'].includes(key))return svgIcon('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="12" r="3"/>');
 if(['act','act4','blindAct','blindAct2','dimmer'].includes(key))return svgIcon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h5l5 4M7 15h10"/>');
 return svgIcon('<path d="M5 6h14v12H5zM8 18v3m8-3v3M8 10h8"/>');
}
const t=(x,y,value,size=11,weight=700)=>`<text x="${x}" y="${y}" fill="${ink}" font-size="${size}" font-weight="${weight}" text-anchor="middle" font-family="Arial, sans-serif">${value}</text>`;
const path=(d,stroke=line,w=2.5)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
function functionSymbol(key){
 switch(key){
  case 'mains': return `${path('M17 56 Q25 33 33 56 T49 56 T65 56')} ${t(43,79,'230 V~',12)}`;
  case 'mcb': return `${path('M17 55H30M43 55H69M31 52L43 38')}<circle cx="30" cy="55" r="3" fill="white" stroke="${line}"/><circle cx="43" cy="55" r="3" fill="white" stroke="${line}"/>${t(45,81,'1P+N')}`;
  case 'rcd': return `${path('M15 43H25M25 43L46 29M46 43H65M17 60H63')}<circle cx="44" cy="56" r="9" fill="none" stroke="${line}" stroke-width="2"/>${t(43,80,'ΔI')}`;
  case 'psu': return `${t(43,33,'~',22)}${path('M15 50H71M19 64H32M42 64H69M37 58V70')} ${t(43,82,'30 V DC',9)}`;
  case 'button':case 'button2':case 'button4': {
    const n=key==='button'?1:key==='button2'?2:4;
    const w=n===4?21:n===2?25:34,g=5,x0=(86-(n===4?2*w+g:n*w+(n-1)*g))/2;
    return Array.from({length:n},(_,i)=>{const col=n===4?i%2:i,row=n===4?Math.floor(i/2):0,x=x0+col*(w+g),y=38+row*28;
     return `<rect x="${x}" y="${y}" width="${w}" height="${n===4?22:32}" rx="4" fill="${soft}" stroke="${line}" stroke-width="2"/><circle cx="${x+w/2}" cy="${y+(n===4?11:16)}" r="4" fill="white" stroke="${blue}" stroke-width="2"/>`;}).join('');
  }
  case 'blindButton':return `${path('M25 49V30M25 30l-7 7M25 30l7 7M61 30v19M61 49l-7-7M61 49l7-7')}${path('M17 63H69')}${t(44,77,'↑ / ↓',11)}`;
  case 'act':return `${path('M15 44H27M45 44H70M29 42L46 30')}<circle cx="27" cy="44" r="3" fill="white" stroke="${line}"/><circle cx="45" cy="44" r="3" fill="white" stroke="${line}"/>${t(44,73,'1 CANAL',10)}`;
  case 'act4':return Array.from({length:4},(_,i)=>{const y=27+i*16;return `${path(`M17 ${y}H29M47 ${y}H70M30 ${y-2}L46 ${y-10}`,line,1.8)}`;}).join('');
  case 'blindAct':case 'blindAct2': {
    const n=key==='blindAct'?1:2;
    return Array.from({length:n},(_,i)=>{const y=i?58:27;return `${path(`M15 ${y+9}H30M30 ${y+9}L47 ${y-1}M47 ${y+9}H70`,line,1.8)}${t(22,y+28,i?'B':'A',9)}${t(54,y+28,'↑ ↓',11)}`;}).join('');
  }
  case 'shutter':return `<rect x="17" y="22" width="51" height="53" rx="3" fill="${soft}" stroke="${line}" stroke-width="2.4"/>${Array.from({length:6},(_,i)=>path(`M19 ${31+i*7}H66`,line,1.4)).join('')}<rect x="14" y="18" width="57" height="8" rx="3" fill="${blue}"/>`;
  case 'dimmer':return `${path('M13 50H28M28 50l18-20M46 50h26')}${t(43,78,'~ 0–100 %',10)}`;
  case 'lampDim':case 'lamp':return `<circle cx="43" cy="49" r="22" fill="${soft}" stroke="${line}" stroke-width="2.5"/>${path('M27 34L59 64M59 34L27 64')}`;
  default:return `${t(43,55,'KNX')}`;
 }
}
export function deviceSymbol(key){
 const knx=['psu','button','button2','button4','blindButton','act','act4','blindAct','blindAct2','dimmer'].includes(key);
 const body=`<rect x="5" y="8" width="76" height="${knx?73:81}" rx="4" fill="#fff" stroke="${blue}" stroke-width="2"/>`;
 const coupler=knx?`<rect x="5" y="81" width="76" height="14" rx="2" fill="${soft}" stroke="${blue}" stroke-width="1.5"/><circle cx="21" cy="88" r="4" fill="#d5484f"/><circle cx="35" cy="88" r="4" fill="#415661"/>${t(60,92,'KNX',9)}`:'';
 const title=`${key==='mains'?'Simbol de xarxa elèctrica':key==='mcb'?'Magnetotèrmic':key==='rcd'?'Diferencial':key==='psu'?'Font KNX':key.startsWith('blind')?'Equip KNX de persiana':key==='shutter'?'Motor de persiana':key==='lamp'||key==='lampDim'?'Llum LED':key.startsWith('button')?'Pulsador KNX':'Actuador KNX'}`;
 return `<svg class="knx-symbol" viewBox="0 0 86 99" role="img" aria-label="Símbol funcional didàctic: ${title}" xmlns="http://www.w3.org/2000/svg">${body}${functionSymbol(key)}${key==='lampDim'?'<path d="M25 25a18 18 0 0 1 36 0" stroke="#168b82" stroke-width="3" fill="none"/><text x="43" y="89" text-anchor="middle" fill="#146d75" font-family="sans-serif" font-weight="700" font-size="8">DIMMABLE</text>':''}${coupler}</svg>`;
}
export function specLines(key,m){
 const names={mains:['230 V CA','L · N · PE'],mcb:['1P+N · 10 A','Carril DIN'],rcd:['2P · 30 mA','Carril DIN'],psu:['230 V / KNX TP','30 V CC'],button:['1 tecla · KNX TP','DPT configurables'],button2:['2 tecles · KNX TP','DPT configurables'],button4:['4 tecles · KNX TP','DPT configurables'],blindButton:['Pujar / baixar','DPT 1.008 · 5.001'],act:['1 canal · relé','Contacte L / OUT'],act4:['4 canals · relés','230 V auxiliar'],blindAct:['1 canal · persiana','DPT 1.008 · 5.001'],blindAct2:['2 canals · persiana','8 objectes KNX'],shutter:['Motor 230 V','↑ · ↓ · N · PE'],lamp:['LED E27 · 230 V','No regulable'],lampDim:['LED E27 · 230 V','DIMMABLE · 0–100 %'],dimmer:['1 canal · KNX TP','DPT 1.001 · 3.007 · 5.001']};
 return names[key]||[m.subtitle,m.mount];
}
function miniaturePanel(key,model){
 const n=key==='button4'?4:key==='button2'?2:1;
 if(['button','button2','button4','blindButton'].includes(key))return `<rect x="82" y="23" width="96" height="103" rx="12" fill="#fff" stroke="#9ab0b8" stroke-width="2"/>`+(key==='blindButton'?`${path('M110 55V38M110 38l-6 6M110 38l6 6M151 38v17M151 55l-6-6M151 55l6-6')}${t(130,95,'KNX')}`:Array.from({length:n},(_,i)=>{const x=100+(n===4?i%2:i)* (n===4?35:n===2?35:0),y=52+(n===4?Math.floor(i/2)*36:0);return `<rect x="${x}" y="${y}" width="${n===1?57:27}" height="${n===4?26:40}" rx="5" fill="#e2eef0" stroke="#aac5c9"/>`;}).join(''))+`<circle cx="165" cy="32" r="3.4" fill="#9a303c"/>`;
 if(key==='lamp'||key==='lampDim')return `<circle cx="130" cy="72" r="45" fill="#fff6d7" stroke="#b2a16e" stroke-width="3"/><path d="M120 91V105H141V91M120 100H141" stroke="#71818b" stroke-width="3" fill="none"/><path d="M121 87Q103 63 124 47Q145 36 151 61Q156 76 137 88" fill="none" stroke="#e7b652" stroke-width="4"/>`;
 if(key==='shutter')return `<rect x="67" y="23" width="127" height="109" rx="5" fill="#f8fcfc" stroke="#8baab4" stroke-width="3"/>${Array.from({length:10},(_,i)=>`<rect x="75" y="${34+i*9}" width="111" height="7" rx="1" fill="${i%2?'#d7e2e5':'#e5eff1'}" stroke="#9fb3bc"/>`).join('')}<rect x="65" y="18" width="131" height="12" rx="4" fill="#516d79"/>`;
 const count=key==='blindAct2'?2:key==='act4'?4:1;
 const front=`<rect x="70" y="30" width="120" height="101" rx="5" fill="#e3eaed" stroke="#8ca3ae" stroke-width="2"/><rect x="83" y="42" width="94" height="14" rx="3" fill="#f8fbfb"/>${t(130,53,key==='mains'?'230 V ~':key==='mcb'?'1P+N':key==='rcd'?'ΔI 30 mA':key==='psu'?'KNX 30 V':'KNX TP',10)}<circle cx="85" cy="74" r="4" fill="#a93541"/>`;
 const channels=Array.from({length:count},(_,i)=>{const w=92/count,x=84+i*w;return `<rect x="${x}" y="87" width="${w-5}" height="25" rx="3" fill="#f6faf9" stroke="#a3bec5"/>${t(x+(w-5)/2,103,count===4?'CH'+(i+1):count===2?'↑↓ '+(i?'B':'A'):key==='mcb'?'I / O':key==='rcd'?'T':key==='psu'?'30 V':key==='mains'?'230 V':'CH1',count===4?9:10)}`;}).join('');
 return front+channels+`<rect x="65" y="18" width="130" height="7" rx="3" fill="#71909c"/><rect x="65" y="133" width="130" height="8" rx="3" fill="#71909c"/><g fill="#3c5763">${Array.from({length:6},(_,i)=>`<circle cx="${76+i*21}" cy="21" r="2"/>`).join('')}</g>`;
}
export function equipmentIllustration(key,model){
 const title=String(model?.title||key).replace(/[&<>"']/g,'');
 const ports=(model?.ports||[]).length;
 return `<svg class="knx-equipment-illustration" viewBox="0 0 260 165" role="img" aria-label="Dibuix didàctic de ${title}, amb ${ports} borns" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="5" width="248" height="155" rx="12" fill="#f5fafb" stroke="#d5e5e8"/>${miniaturePanel(key,model)}${key==='lampDim'?`<path d="M108 43a22 22 0 0 1 44 0" stroke="#0d8683" stroke-width="3" fill="none"/>${t(130,123,'DIMMABLE',10)}`:''}<path d="M35 145H225" stroke="#b2ced3" stroke-width="2" stroke-dasharray="3 5"/><rect x="176" y="13" width="65" height="22" rx="6" fill="#e4f3f1"/>${t(209,28,key==='lamp'||key==='lampDim'||key==='mains'||key==='mcb'||key==='rcd'||key==='shutter'?'ELÈCTRIC':'KNX',9)}${t(130,154,'REPRESENTACIÓ DIDÀCTICA',9,500)}</svg>`;
}
