import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,demo,object,totals,validate} from './model.mjs';
import {assemblyState,dependents,obstruction,shed,slotItem} from './construction.mjs';
test('Catalog și trei găuri demonstrative',()=>{
  const project=validate(demo());
  assert.equal(catalog.length,46);
  assert.equal(totals(project,[]).area,2000);
  assert.deepEqual(project.edits.filter(o=>o.type==='gaură golf').map(o=>o.course),[1,2,3]);
});
test('Suprafața suprapusă este numărată o singură dată',()=>{
  const p={width:10,depth:10};
  const items=[object('alee',0,0,{w:2,d:2,price:200}),object('alee',1,0,{w:2,d:2,price:100})];
  assert.deepEqual(totals(p,items),{area:100,occupied:6,cost:300});
});
test('Salvarea supraviețuiește serializării și importul invalid este respins',()=>{
  const p=demo();p.edits.push(object('bancă',2,3));
  assert.deepEqual(validate(JSON.parse(JSON.stringify(p))),p);
  assert.throws(()=>validate({...p,version:2}),/incompatibil/);
  assert.throws(()=>validate({...p,edits:[p.edits[0],p.edits[0]]}),/incompatibile/);
});test('Planul rotit al magaziei montează fiecare slot prin suporturi valide',()=>{
  const project=demo(), anchor={id:'shed',x:0,z:-5,rotation:Math.PI/2};
  project.guide=anchor;
  const items=[];
  for(const part of shed){
    const state=assemblyState(anchor,items);
    assert.equal(state.next,part);
    const supports=part.after.map(key=>state.placed.get(key).id);
    const item={...slotItem(anchor,part),assembly:anchor.id,slot:part.key,supports};
    assert.equal(obstruction(item,items),undefined,'Suprapunere la '+part.key);
    items.push(item);
  }
  assert.equal(assemblyState(anchor,items).next,undefined);
  assert.ok(dependents(items[0].id,items).length);
  assert.equal(dependents(items.at(-1).id,items).length,0);
  assert.equal(assemblyState(anchor,items.slice(0,-1)).next.key,'acoperiș');
  project.edits.push(...items);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(project))),project);
});
