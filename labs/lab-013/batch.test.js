import test from 'node:test';
import assert from 'node:assert/strict';
import {MODEL_ORDER,MODEL_GROUPS,PROGRAMMABLE} from './catalog.js';
import {createProject,addDevice,connect,toggleProtection,toggleProgram,downloadAddress,downloadApplications,objectConfig,saveProject,loadProject} from './engine.js';
import {readFileSync} from 'node:fs';

test('la descàrrega per lots no evita validacions i retorna resultats per equip',()=>{
 const p=createProject(),ids={};
 for(const m of ['mains','mcb','rcd','psu','button','button2','act'])ids[m]=addDevice(p,m).id;
 const link=(am,ap,bm,bp)=>assert.equal(connect(p,`${ids[am]}:${ap}`,`${ids[bm]}:${bp}`).ok,true);
 for(const c of ['l','n']){link('mains',c,'mcb',c+'i');link('mcb',c+'o','rcd',c+'i');link('rcd',c+'o','psu',c);}
 for(const m of ['button','button2','act'])for(const c of ['p','m'])link('psu',c,m,c);
 toggleProtection(p,ids.mcb);toggleProtection(p,ids.rcd);
 for(const [m,ad] of [['button','1.1.10'],['act','1.1.20']]){
  const d=p.devices[ids[m]];d.config.draft.address=ad;
  assert.equal(toggleProgram(p,d.id).ok,true);assert.equal(downloadAddress(p,d.id).ok,true);
  objectConfig(d,0).draft.ga='2/0/1';
 }
 objectConfig(p.devices[ids.button2],0).draft.ga='2/0/2';
 const result=downloadApplications(p,[ids.button,ids.button2,ids.act,ids.button]);
 assert.equal(result.ok,2);assert.equal(result.failed,1);assert.equal(result.results.length,3,'no descarregar el mateix dispositiu dues vegades');
 assert.equal(result.results.find(r=>r.id===ids.button2).ok,false);
 assert.equal(p.devices[ids.button2].config.loaded.address,'');
 assert.equal(objectConfig(p.devices[ids.button2],0).loaded.ga,'');
 assert.equal(objectConfig(p.devices[ids.button],0).loaded.ga,'2/0/1');
 assert.equal(objectConfig(p.devices[ids.act],0).loaded.ga,'2/0/1');
 const clone=loadProject(saveProject(p));assert.equal(objectConfig(clone.devices[ids.act],0).loaded.ga,'2/0/1');
});
test('les categories i la seqüència d inserció defineixen l’ordre de programació',()=>{
 const p=createProject();const insertion=['act','button4','button','act','button','dimmer','blindAct'];
 const ids=insertion.map(model=>addDevice(p,model).id);
 const byModel=new Map(MODEL_ORDER.map((key,i)=>[key,i]));
 const actual=p.order.filter(id=>PROGRAMMABLE.has(p.devices[id].model)).sort((a,b)=>(byModel.get(p.devices[a].model)??999)-(byModel.get(p.devices[b].model)??999)||p.order.indexOf(a)-p.order.indexOf(b));
 const pos=(id)=>actual.indexOf(id);
 assert.ok(pos(ids[2])<pos(ids[0]),'primer comandaments, després actuadors');
 assert.ok(pos(ids[0])<pos(ids[3]),'dos actuadors del mateix tipus en ordre d inserció');
 assert.ok(pos(ids[2])<pos(ids[4]),'dos polsadors del mateix tipus en ordre d inserció');
 const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
 assert.match(app,/MODEL_GROUPS\.map\(g=>\(\{g,items:/);
 assert.match(app,/data-program-batch="selected"/);
 assert.match(app,/data-program-batch="all"/);
 assert.match(app,/room-montage-decor/);
 assert.match(app,/>1 canal<\/text>/);
});
