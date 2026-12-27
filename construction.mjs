import { object } from './model.mjs';

export const structuralTypes=['fundație','stâlp','grindă','podea','panou perete','ușă','acoperiș modular','trepte'];

const slot=(key,type,x,y,z,w,h,d,after=[],rotation=0)=>({key,type,x,y,z,w,h,d,after,rotation});
const quarter=Math.PI/2;
export const shed=[
  slot('fund-nv','fundație',-1.23,0,-1,.49,.24,.49),
  slot('fund-ne','fundație',1.23,0,-1,.49,.24,.49),
  slot('fund-sv','fundație',-1.23,0,1,.49,.24,.49),
  slot('fund-se','fundație',1.23,0,1,.49,.24,.49),
  slot('podea','podea',0,.24,0,3,.14,2.52,['fund-nv','fund-ne','fund-sv','fund-se']),
  slot('stâlp-nv','stâlp',-1.32,.38,-1.08,.16,2.08,.16,['podea']),
  slot('stâlp-ne','stâlp',1.32,.38,-1.08,.16,2.08,.16,['podea']),
  slot('stâlp-sv','stâlp',-1.32,.38,1.08,.16,2.08,.16,['podea']),
  slot('stâlp-se','stâlp',1.32,.38,1.08,.16,2.08,.16,['podea']),
  slot('grindă-n','grindă',0,2.46,-1.08,2.8,.18,.18,['stâlp-nv','stâlp-ne']),
  slot('grindă-s','grindă',0,2.46,1.08,2.8,.18,.18,['stâlp-sv','stâlp-se']),
  slot('perete-n','panou perete',0,.38,-1.08,2.48,2.08,.12,['podea','stâlp-nv','stâlp-ne']),
  slot('perete-v','panou perete',-1.32,.38,0,2,2.08,.12,['podea','stâlp-nv','stâlp-sv'],quarter),
  slot('perete-e','panou perete',1.32,.38,0,2,2.08,.12,['podea','stâlp-ne','stâlp-se'],quarter),
  slot('perete-sv','panou perete',-.855,.38,1.08,.77,2.08,.12,['podea','stâlp-sv']),
  slot('perete-se','panou perete',.855,.38,1.08,.77,2.08,.12,['podea','stâlp-se']),
  slot('ușă','ușă',0,.38,1.08,.92,2.08,.10,['podea','perete-sv','perete-se']),
  slot('trepte','trepte',0,0,1.66,1.12,.38,.80,['podea'],Math.PI),
  slot('acoperiș','acoperiș modular',0,2.64,0,3.19,.18,2.66,['grindă-n','grindă-s'])
];
export const shedAnchor=()=>object('podea',0,0,{w:3.2,h:2.82,d:3.8});
export function slotItem(anchor,part){
  const c=Math.cos(anchor.rotation),s=Math.sin(anchor.rotation);
  return object(part.type,anchor.x+part.x*c+part.z*s,anchor.z-part.x*s+part.z*c,
    {y:part.y,w:part.w,h:part.h,d:part.d,rotation:anchor.rotation+part.rotation});
}
export function assemblyState(anchor,items){
  const placed=new Map(items.filter(item=>item.assembly===anchor.id).map(item=>[item.slot,item]));
  return {placed,next:shed.find(part=>!placed.has(part.key)),count:placed.size};
}
export function dependents(id,items){
  return items.filter(item=>Array.isArray(item.supports)&&item.supports.includes(id));
}
function axes(angle){
  return [[Math.cos(angle),-Math.sin(angle)],[Math.sin(angle),Math.cos(angle)]];
}
function radius(item,[u,v]){
  const [[ax,az],[bx,bz]]=axes(item.rotation);
  return Math.abs(ax*u+az*v)*item.w/2+Math.abs(bx*u+bz*v)*item.d/2;
}
export function overlaps(a,b,epsilon=.009){
  if(Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=epsilon)return false;
  return [...axes(a.rotation),...axes(b.rotation)].every(axis=>
    radius(a,axis)+radius(b,axis)-Math.abs((b.x-a.x)*axis[0]+(b.z-a.z)*axis[1])>epsilon);
}
export function obstruction(item,items){
  return items.find(other=>other.id!==item.id&&other.h>.03&&overlaps(item,other));
}