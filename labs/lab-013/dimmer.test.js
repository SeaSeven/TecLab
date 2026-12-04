import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG,DEVICE_GUIDES,MODEL_GROUPS,allowedDpt} from './catalog.js';
import {createProject,addDevice,connect,installed,downloadAddress,downloadApplication,toggleProgram,toggleProtection,pressButton,releaseDimming,advanceDimmers,evaluate,issues,objectConfig,loadProject,saveProject,dimmerStepPercent} from './engine.js';

function setup(loadModel='lampDim'){
 const p=createProject(),ids={};for(const model of ['mains','mcb','rcd','psu','button4','dimmer',loadModel]){const r=addDevice(p,model);assert.equal(r.ok,true,r.msg);ids[model]=r.id;}
 const port=(model,key)=>`${ids[model]}:${key}`;
 const wire=(a,ak,b,bk)=>assert.equal(connect(p,port(a,ak),port(b,bk)).ok,true,`${a}:${ak}->${b}:${bk}`);
 for(const c of ['l','n'])wire('mains',c,'mcb',c+'i');
 for(const c of ['l','n'])wire('mcb',c+'o','rcd',c+'i');
 for(const c of ['l','n'])wire('rcd',c+'o','psu',c);
 for(const device of ['button4','dimmer'])for(const c of ['p','m'])wire('psu',c,device,c);
 wire('rcd','lo','dimmer','l');wire('rcd','no','dimmer','n');
 wire('dimmer','out',loadModel,'l');wire('rcd','no',loadModel,'n');
 toggleProtection(p,ids.mcb);toggleProtection(p,ids.rcd);
 for(const [model,addr] of [['button4','1.1.30'],['dimmer','1.1.31']]){const d=p.devices[ids[model]];d.config.draft.address=addr;assert.equal(toggleProgram(p,d.id).ok,true);assert.equal(downloadAddress(p,d.id).ok,true);}
 const button=p.devices[ids.button4],act=p.devices[ids.dimmer];
 const settings=[['1/1/1','1.001','0'],['1/1/2','3.007','4'],['1/1/2','3.007','-4'],['1/1/3','5.001','37']];
 for(let i=0;i<4;i++){const c=objectConfig(button,i);c.draft.ga=settings[i][0];c.draft.dpt=settings[i][1];c.draft.value=settings[i][2];}
 assert.equal(downloadApplication(p,button.id).ok,true);
 for(let i=0;i<4;i++){const c=objectConfig(act,i);c.draft.ga=['1/1/1','1/1/2','1/1/3','1/1/4'][i];}
 assert.equal(downloadApplication(p,act.id).ok,true);
 return {p,ids,button,act,loadId:ids[loadModel]};
}
test('dimmer KNX i LED regulable apareixen en catàleg, guies i famílies diferenciades',()=>{
 for(const k of ['dimmer','lampDim']){assert.ok(CATALOG[k]);assert.ok(DEVICE_GUIDES[k]);assert.ok(MODEL_GROUPS.some(g=>g.models.includes(k)));}
 assert.deepEqual(CATALOG.dimmer.ports.map(p=>p.id),['p','m','l','n','out']);
 assert.deepEqual(CATALOG.dimmer.objects.map(o=>o.dpt),['1.001','3.007','5.001','5.001']);
 assert.deepEqual(CATALOG.lampDim.ports.map(p=>p.id),['l','n']);
 assert.equal(allowedDpt('button4',1,'3.007'),true);
 assert.equal(allowedDpt('dimmer',1,'1.001'),false);
});
test('el LED regulable comença apagat i els grups són introduïts per l’alumne',()=>{
 const {p,ids,act}=setup(),e=evaluate(p);
 assert.equal(e.psuPowered,true);assert.equal(e.status[ids.dimmer].auxPowered,true);
 assert.equal(e.status[ids.lampDim].on,false);
 assert.equal(e.status[ids.lampDim].brightness,0);
 assert.equal(objectConfig(act,3).loaded.ga,'1/1/4');
 assert.equal(e.dimmerLamps.has(ids.lampDim),true);
 assert.equal(e.ready,true);
});
test('DPT 1.001 controla ON/OFF amb memòria de la intensitat',()=>{
 const {p,ids,act}=setup();
 assert.equal(pressButton(p,ids.button4,0).ok,true);
 assert.equal(act.dimLevel,100);assert.equal(evaluate(p).status[ids.lampDim].brightness,100);
 assert.equal(pressButton(p,ids.button4,0).ok,true);assert.equal(act.dimLevel,0);
});
test('DPT 5.001 fixa percentatges i genera retorn independent',()=>{
 const {p,ids,act}=setup();
 assert.equal(pressButton(p,ids.button4,3).ok,true);assert.equal(act.dimLevel,37);
 assert.equal(evaluate(p).status[ids.lampDim].brightness,37);
 assert.ok(p.logs.some(l=>l.ga==='1/1/4'&&l.service.includes('Estat DPT 5.001')));
});
test('DPT 3.007 aplica passos relatius, 0 és break',()=>{
 const {p,ids,act}=setup();
 assert.equal(dimmerStepPercent(4),12.5);
 assert.equal(pressButton(p,ids.button4,1).ok,true);assert.equal(act.dimLevel,12.5);
 assert.equal(pressButton(p,ids.button4,2).ok,true);assert.equal(act.dimLevel,0);
});
test('pulsació mantinguda: increment continu fins a alliberar',()=>{
 const {p,ids,act}=setup();
 assert.equal(pressButton(p,ids.button4,1,true).ok,true);assert.equal(act.dimDirection,1);
 assert.equal(advanceDimmers(p,.5),true);assert.equal(act.dimLevel,20);
 assert.equal(releaseDimming(p,ids.button4,1),true);assert.equal(act.dimDirection,0);
 assert.equal(advanceDimmers(p,.4),false);assert.equal(act.dimLevel,20);
});
test('la programació rebutja passos DPT 3.007 impossibles',()=>{
 const {p,button}=setup();const c=objectConfig(button,1);
 c.draft.value='12';assert.equal(downloadApplication(p,button.id).ok,false);
 c.draft.value='-5';assert.equal(downloadApplication(p,button.id).ok,true);
});
test('sense neutre o alimentació KNX el regulador no alimenta la LED',()=>{
 for(const missing of [`n`,`p`]){
  const {p,ids}=setup();p.wires=p.wires.filter(w=>![w.a,w.b].includes(`${ids.dimmer}:${missing}`));
  const r=pressButton(p,ids.button4,3);assert.equal(r.ok,false);
  assert.equal(evaluate(p).status[ids.lampDim].brightness,0);
  assert.equal(evaluate(p).ready,false);
 }
});
test('una LED NO regulable connectada al dimmer és incompatible i genera diagnosi',()=>{
 const {p,ids}=setup('lamp');pressButton(p,ids.button4,3);
 const e=evaluate(p);assert.equal(e.incompatibleLamps.has(ids.lamp),true);
 assert.equal(e.status[ids.lamp].incompatible,true);
 assert.equal(e.ready,false);
 assert.ok(issues(p,e).some(i=>/LED no regulable/.test(i.text)));
});
test('cal neutre al receptor LED, fins i tot si el dimmer és correcte',()=>{
 const {p,ids}=setup();p.wires=p.wires.filter(w=>![w.a,w.b].includes(`${ids.lampDim}:n`));
 pressButton(p,ids.button4,3);assert.equal(evaluate(p).status[ids.lampDim].brightness,0);
});
test('guardar i importar conserva models, cablejat i intensitat',()=>{
 const {p,ids}=setup();pressButton(p,ids.button4,3);
 const restored=loadProject(saveProject(p));assert.equal(restored.devices[ids.dimmer].dimLevel,37);
 assert.equal(evaluate(restored).status[ids.lampDim].brightness,37);
 assert.equal(restored.wires.length,p.wires.length);
});
test('els projectes antics continuen interpretant lamp com a LED no regulable',()=>{
 const p=createProject(),id=addDevice(p,'lamp').id,restored=loadProject(saveProject(p));
 assert.equal(restored.devices[id].model,'lamp');assert.match(CATALOG.lamp.title,/LED/);
});
