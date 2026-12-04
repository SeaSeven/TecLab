import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DPT_DETAILS,DPT_FAMILIES,DPT_SIMULATED,filterDpt,DPT_SOURCE} from './dpt-library.js';

test('la biblioteca enumera les famílies bàsiques 1–31 i els DPT compostos',()=>{
 assert.equal(DPT_FAMILIES.length,32);
 assert.deepEqual(DPT_FAMILIES.slice(0,31).map(f=>Number(f.id)),Array.from({length:31},(_,i)=>i+1));
 assert.equal(DPT_FAMILIES[31].id,'200–284');
});
test('subtipus amb codi únic, família existent i estat documentat',()=>{
 assert.ok(DPT_DETAILS.length>=35);
 assert.equal(new Set(DPT_DETAILS.map(d=>d.id)).size,DPT_DETAILS.length);
 for(const d of DPT_DETAILS){assert.ok(DPT_FAMILIES.find(f=>f.id===d.family),d.id);assert.ok(['disponible','consulta','previst'].includes(d.status),d.id);assert.ok(d.range&&d.size&&d.name,d.id);}
});
test('els DPT realment simulats queden diferenciats dels previstos',()=>{
 assert.deepEqual(DPT_DETAILS.filter(x=>x.status==='disponible').map(d=>d.id).sort(),[...DPT_SIMULATED].sort());
 assert.equal(DPT_DETAILS.find(x=>x.id==='3.007').status,'disponible');
 assert.equal(DPT_DETAILS.find(x=>x.id==='9.001').status,'consulta');
});
test('el percentatge 5.001 és d’un byte i el 3.007 de quatre bits',()=>{
 assert.equal(DPT_DETAILS.find(x=>x.id==='5.001').size,'1 byte');
 assert.equal(DPT_DETAILS.find(x=>x.id==='3.007').size,'4 bits');
 assert.equal(DPT_DETAILS.find(x=>x.id==='1.008').size,'1 bit');
});
test('cerca per codi, nom i accent català',()=>{
 assert.deepEqual(filterDpt({query:'1.007'}).map(x=>x.id),['1.007']);
 assert.ok(filterDpt({query:'regulacio'}).some(x=>x.id==='3.007'));
 assert.ok(filterDpt({query:'temperatura'}).some(x=>x.id==='9.001'));
});
test('filtres de família i implementació funcionen de manera combinada',()=>{
 assert.ok(filterDpt({family:'1',status:'disponible'}).every(x=>x.family==='1'&&x.status==='disponible'));
 assert.ok(filterDpt({family:'5',status:'previst'}).length===0);
 assert.ok(filterDpt({view:'families',query:'coma flotant'}).some(x=>x.id==='9'));
});
test('els exemples de consulta no s’incorporen als selectors de programació',async()=>{
 const app=await readFile(new URL('./app.js',import.meta.url),'utf8');
 assert.match(app,/data-dpt-open/);
 assert.match(app,/dptEntryPoint\('fonaments'\)/);
 assert.match(app,/dptEntryPoint\(\)/);
 assert.match(app,/data-dpt-backdrop/);
 assert.match(app,/DPT concrets/);
 assert.match(app,/data-dpt-search/);
 assert.match(app,/data-dpt-family/);
 assert.match(app,/if\(dptOpen&&ev\.key==='Escape'\)/);
 assert.doesNotMatch(app,/<option value="9\.001"/);
});
test('les fonts tècniques s’enllacen a KNX Association',()=>{
 assert.match(DPT_SOURCE,/^https:\/\/support\.knx\.org/);
});
