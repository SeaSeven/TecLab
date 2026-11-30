import test from 'node:test';
import assert from 'node:assert/strict';
import {MODEL_ORDER,CATALOG} from './catalog.js';
import {deviceSymbol,equipmentIllustration,navIcon,familyIcon,specLines} from './visual.js';

test('els 14 models disposen d’un símbol SVG funcional amb text alternatiu',()=>{
 assert.equal(MODEL_ORDER.length,14);
 for(const key of MODEL_ORDER){const svg=deviceSymbol(key);assert.match(svg,/class="knx-symbol"/);assert.match(svg,/role="img"/);assert.match(svg,/aria-label=/);assert.match(svg,/<svg/);assert.match(svg,/<\/svg>/);}
});
test('els equips KNX presenten acoblador de bus i els elèctrics no en porten',()=>{
 for(const key of ['button','button2','button4','blindButton','act','act4','blindAct','blindAct2','psu'])assert.match(deviceSymbol(key),/KNX/);
 for(const key of ['mains','mcb','rcd','lamp','shutter'])assert.doesNotMatch(deviceSymbol(key),/>KNX</);
});
test('les il·lustracions del catàleg són locals i tenen la quantitat correcta de borns',()=>{
 for(const key of MODEL_ORDER){const picture=equipmentIllustration(key,CATALOG[key]);assert.match(picture,/class="knx-equipment-illustration"/);assert.match(picture,new RegExp(`${CATALOG[key].ports.length} borns`));assert.doesNotMatch(picture,/<image\b|<script\b|xlink:href=/);}
});
test('les dades resumides existeixen per als 14 models',()=>{
 for(const key of MODEL_ORDER){const specs=specLines(key,CATALOG[key]);assert.equal(specs.length,2);assert.ok(specs.every(x=>typeof x==='string'&&x.length>0));assert.match(familyIcon(key),/<svg/);}
});
test('les quatre pestanyes i les dues accions de les fitxes tenen icones',()=>{
 for(const name of ['muntatge','programacio','simulacio','diagnosi','ajuda','afegir']){assert.match(navIcon(name),/<svg/);assert.match(navIcon(name),/aria-hidden="true"/);}
});
