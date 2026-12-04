import test from 'node:test';
import assert from 'node:assert/strict';
import {createProject,addDevice,loadProject,saveProject,objectConfig} from './engine.js';
import {DPT_BITS,blankStructure,addArea,addLine,assignDeviceAddress,topologyTree,allGroupAddresses,upsertGroup,bindObjectToGroup,unbindObject,removeGroup,hydrateStructure,objectRows,registerAddressLine} from './structure.js';

const withDevices=()=>{const p=createProject();const b=addDevice(p,'button4');const a=addDevice(p,'dimmer');assert.ok(b.ok&&a.ok);return {p,button:b.id,dimmer:a.id};};

test('la topologia comença buida i les adreces físiques no tenen valors predeterminats',()=>{
 const {p,button}=withDevices();assert.deepEqual(p.structure,blankStructure());assert.equal(p.devices[button].config.draft.address,'');assert.equal(topologyTree(p).unassigned.length,2);
});
test('les àrees i línies es poden crear i anomenar',()=>{
 const p=createProject();assert.equal(addArea(p,'2','Edifici A').ok,true);assert.equal(addLine(p,'2','3','Planta primera').ok,true);
 assert.equal(topologyTree(p).areas[0].lines[0].name,'Planta primera');
});
test('topologia rebutja números fora de rang i línies sense àrea',()=>{
 const p=createProject();assert.equal(addArea(p,'16','No').ok,false);assert.equal(addArea(p,'0','No').ok,false);
 assert.equal(addLine(p,1,1,'Sense àrea').ok,false);assert.equal(addArea(p,1,'P').ok,true);
 assert.equal(addLine(p,1,16,'No').ok,false);
});
test('assignar adreça des de Topologia prepara sense descarregar',()=>{
 const {p,button}=withDevices();addArea(p,1,'Sector 1');addLine(p,1,2,'Aules');const result=assignDeviceAddress(p,button,1,2,10);
 assert.equal(result.ok,true);assert.equal(p.devices[button].config.draft.address,'1.2.10');assert.equal(p.devices[button].config.loaded.address,'');
 assert.equal(topologyTree(p).areas[0].lines[0].devices[0].unsaved,true);
});
test('no admet adreces físiques duplicades a dos equips',()=>{
 const {p,button,dimmer}=withDevices();addArea(p,1,'Sector 1');addLine(p,1,1,'Línia');
 assert.equal(assignDeviceAddress(p,button,1,1,10).ok,true);
 assert.equal(assignDeviceAddress(p,dimmer,1,1,10).ok,false);
});
test('admet grups validats i retorna les mides de DPT',()=>{
 const p=createProject();assert.equal(upsertGroup(p,'1/0/1','Llum principal','1.001').ok,true);
 assert.equal(upsertGroup(p,'1.0.1','Mal escrit','1.001').ok,false);
 assert.equal(upsertGroup(p,'1/0/2','Altres','7.001').ok,false);
 assert.equal(DPT_BITS['3.007'],4);assert.equal(DPT_BITS['5.001'],8);
});
test('grups de 3 nivells connecten objectes compatibles sense descarregar-los',()=>{
 const {p,button}=withDevices();upsertGroup(p,'2/0/5','Control','5.001');const result=bindObjectToGroup(p,'2/0/5',button,2);
 assert.equal(result.ok,true);const cfg=objectConfig(p.devices[button],2);
 assert.equal(cfg.draft.ga,'2/0/5');assert.equal(cfg.draft.dpt,'5.001');assert.equal(cfg.loaded.ga,'');
 assert.equal(allGroupAddresses(p)[0].objects.length,1);
});
test('els objectes amb DPT fix rebutgen vinculacions incompatibles',()=>{
 const {p,dimmer}=withDevices();upsertGroup(p,'1/1/1','Percentatge','5.001');assert.equal(bindObjectToGroup(p,'1/1/1',dimmer,0).ok,false);
});
test('un mateix grup amb DPT no coincidents queda identificat',()=>{
 const {p,button}=withDevices();upsertGroup(p,'1/1/2','Commutació','1.001');objectConfig(p.devices[button],0).draft={ga:'1/1/2',dpt:'3.007',value:'0'};
 assert.equal(allGroupAddresses(p)[0].conflict,true);
 assert.equal(upsertGroup(p,'1/1/2','Editat','1.001').ok,false);
});
test('la desvinculació modifica només la configuració en preparació',()=>{
 const {p,button}=withDevices();upsertGroup(p,'1/1/2','Commutació','1.001');bindObjectToGroup(p,'1/1/2',button,0);
 const cfg=objectConfig(p.devices[button],0);cfg.loaded.ga='1/1/2';assert.equal(unbindObject(p,button,0).ok,true);
 assert.equal(cfg.draft.ga,'');assert.equal(cfg.loaded.ga,'1/1/2');
});
test('no es pot esborrar un grup mentre hi hagi objectes vinculats',()=>{
 const {p,button}=withDevices();upsertGroup(p,'1/1/2','Commutació','1.001');bindObjectToGroup(p,'1/1/2',button,0);
 assert.equal(removeGroup(p,'1/1/2').ok,false);unbindObject(p,button,0);assert.equal(removeGroup(p,'1/1/2').ok,true);
});
test('la gestió de topologia i grups es conserva en projectes exportats i importats',()=>{
 const {p,button}=withDevices();addArea(p,1,'Edifici T');addLine(p,1,1,'Laboratori');assignDeviceAddress(p,button,1,1,20);upsertGroup(p,'2/0/3','Persiana aula','5.001');bindObjectToGroup(p,'2/0/3',button,2);
 const imported=loadProject(saveProject(p));assert.equal(imported.structure.areas['1'],'Edifici T');assert.equal(imported.structure.lines['1.1'],'Laboratori');assert.equal(imported.structure.groups['2/0/3'].name,'Persiana aula');assert.equal(imported.devices[button].config.draft.address,'1.1.20');
});
test('la importació de projectes previs sense estructura conserva compatibilitat',()=>{
 const {p}=withDevices();const exported=saveProject(p);delete exported.structure;const restored=loadProject(exported);
 assert.deepEqual(restored.structure,blankStructure());
});
test('es descarten dades no vàlides de topologia i grups en una importació',()=>{
 const s=hydrateStructure({areas:{1:'A',19:'No'},lines:{'1.1':'L','1.18':'No'},groups:{'2/0/1':{name:'Llum',dpt:'1.001'},'999/3/8':{name:'No',dpt:'5.001'}}});
 assert.deepEqual(Object.keys(s.areas),['1']);assert.deepEqual(Object.keys(s.lines),['1.1']);assert.deepEqual(Object.keys(s.groups),['2/0/1']);
});
test('la vista d’objectes inclou els quatre canals de teclat i dimmer',()=>{
 const {p,button,dimmer}=withDevices();const rows=objectRows(p);assert.equal(rows.length,8);
 assert.equal(rows.filter(x=>x.id===button).length,4);assert.equal(rows.filter(x=>x.id===dimmer).length,4);
});

test('una adreça física vàlida crea automàticament àrea i línia, sense assignar-la per defecte',()=>{
 const p=createProject();assert.equal(registerAddressLine(p,'1.2.10'),true);assert.equal(p.structure.areas['1'],'Àrea 1');assert.equal(p.structure.lines['1.2'],'Línia 1.2');assert.equal(registerAddressLine(p,'2/0/1'),false);
});
