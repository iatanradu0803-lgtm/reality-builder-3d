export const finishes={
  Lemn:{color:'#9b6946',roughness:.78,metalness:0},
  Piatră:{color:'#a39d8d',roughness:.94,metalness:0},
  Beton:{color:'#aaa9a1',roughness:.91,metalness:0},
  Metal:{color:'#8c999d',roughness:.37,metalness:.64},
  Cărămidă:{color:'#a9553c',roughness:.9,metalness:0}
};
export const catalog = [
['fundație',.5,.24,.5,'#989486'],['stâlp',.16,2.08,.16,'#9b714d'],['grindă',2.8,.18,.18,'#8e6241'],['podea',1.45,.14,2.52,'#b08961'],['panou perete',2.48,2.08,.12,'#a87951'],['ușă',.92,2.08,.1,'#845e40'],['acoperiș modular',3.19,.18,2.66,'#454e45'],['trepte',1.12,.38,.8,'#977455'],
['casă',9,5,7,'#d7c6a9'],['garaj',5,3,5,'#c7c1ad'],['foișor',4,3,4,'#a97b52'],['terasă',5,.22,4,'#ad815c'],['magazie',3,2.4,2,'#907152'],['perete',3,2.4,.2,'#c8b7a0'],
['gard',3,1.4,.16,'#a98161'],['poartă',3,1.5,.18,'#61544c'],['alee',2,.04,4,'#adaba0'],['pavaj',3,.05,3,'#9b8c81'],['parcare',3,.045,5,'#5f6262'],['pergolă',4,2.9,3,'#af835f'],['piscină',5,.2,3,'#53b8c7'],
['copac',2.8,5,2.8,'#5b8049'],['arbust',1.25,1.1,1.25,'#4e783c'],['flori',.9,.45,.9,'#db8767'],['gazon',4,.035,4,'#4b7f47'],['piatră',.85,.55,.65,'#8e8f81'],
['masă',1.6,.8,.9,'#946747'],['scaun',.5,.9,.55,'#986d50'],['bancă',1.6,.85,.58,'#9b6c48'],['umbrelă',2.3,2.5,2.3,'#e1ba7d'],['grătar',.9,1.1,.65,'#484c4a'],
['felinar',.48,2.6,.48,'#444a41'],['proiector',.45,1.8,.4,'#484b49'],['lumini decorative',1.5,1.15,.3,'#bca875'],
['traseu golf',3,.14,9,'#458455'],['bordură golf',.16,.33,3,'#9a7354'],['rampă golf',1.2,.36,1.6,'#679965'],['obstacol golf',.65,.45,.65,'#b67247'],['start golf',.36,.018,.36,'#eee0a1'],['gaură golf',.24,.018,.24,'#1c2821'],
['fileu',4,2.15,.25,'#eeead7'],['cort',4,3,4,'#e9ddbd'],['scenă',5,.55,3,'#565150'],['barieră',2,1,.4,'#a76d47'],['mașină',2,1.45,4.35,'#52706c'],['bicicletă',.48,1.05,1.75,'#bf754f']
].map(([type,w,h,d,color])=>({type,w,h,d,color}));
export const byType = Object.fromEntries(catalog.map(item=>[item.type,item]));
export const object = (type,x,z,extra={}) => ({...byType[type],id:crypto.randomUUID(),x,y:0,z,rotation:0,price:0,...extra});
export function demo() {
  const base = [
    object('casă',-12,-9),object('garaj',-19,-7),object('terasă',-9,-3),object('pergolă',-9,-3),
    object('masă',-9,-3,{y:.23}),object('bancă',-6,-3),object('alee',-15,7,{d:23,w:3}),object('mașină',-15,0),
    object('parcare',-15,0),object('poartă',-16,19.7,{w:6}),
    ...[-20,0,20].map(z=>object('copac',-22,z*.8)),
    ...[-16,-8,2,10,19].map(x=>object('copac',x,-17)),
    ...[-18,-9,0,19].map(x=>object('arbust',x,16)),
    ...[-18,-12].map(x=>object('felinar',x,11)),object('felinar',1,-5),object('felinar',21,7)
  ];
  for (const z of [-19.7,19.7]) for(let x=-23.5;x<25;x+=3) {
    if(z>0 && x>=-18 && x<=-12) continue;
    base.push(object('gard',x,z,{w:Math.min(3,25-x+.5)}));
  }
  for(const x of [-24.8,24.8]) for(let z=-18.5;z<20;z+=3) base.push(object('gard',x,z,{rotation:Math.PI/2,w:Math.min(3,20-z+1.5)}));
  const edits = [];
  [5,11,17].forEach((x,index)=>{
    const course=index+1;
    edits.push(object('traseu golf',x,4,{course}),object('start golf',x,7.6,{y:.145,course}),object('gaură golf',x,.4,{y:.145,course}));
    for(const dx of [-1.46,1.46]) edits.push(object('bordură golf',x+dx,4,{d:9,y:.12}));
    for(const z of [-.42,8.42]) edits.push(object('bordură golf',x,z,{rotation:Math.PI/2,d:3,y:.12}));
    if(index) edits.push(object('obstacol golf',x-.35,3.8,{y:.14}));
    if(index===2) edits.push(object('rampă golf',x+.6,5,{y:.14,rotation:Math.PI}));
  });
  return {version:1,name:'Valea Stejarilor',width:50,depth:40,base,edits,time:16.5,weather:'Senin',people:0,position:[1,0,10],coordinates:null};
}
export function footprint(item){
  const c=Math.abs(Math.cos(item.rotation)),s=Math.abs(Math.sin(item.rotation));
  return {w:item.w*c+item.d*s,d:item.d*c+item.w*s};
}
export function totals(project,items){
  const eligible=items.filter(o=>!['start golf','gaură golf'].includes(o.type));
  const area=project.width*project.depth;
  const rectangles=eligible.map(o=>{
    const {w,d}=footprint(o);
    return {l:Math.max(-project.width/2,o.x-w/2),r:Math.min(project.width/2,o.x+w/2),t:Math.max(-project.depth/2,o.z-d/2),b:Math.min(project.depth/2,o.z+d/2)};
  }).filter(r=>r.l<r.r && r.t<r.b);
  const edges=[...new Set(rectangles.flatMap(r=>[r.l,r.r]))].sort((a,b)=>a-b);
  let occupied=0;
  for(let i=1;i<edges.length;i++){
    const ranges=rectangles.filter(r=>r.l<edges[i] && r.r>edges[i-1]).sort((a,b)=>a.t-b.t);
    let end=-Infinity;
    for(const range of ranges){
      occupied+=(edges[i]-edges[i-1])*Math.max(0,range.b-Math.max(end,range.t));
      end=Math.max(end,range.b);
    }
  }
  return {area,occupied,cost:items.reduce((sum,o)=>sum+o.price,0)};
}
export function validate(data){
  const finite = value=>typeof value==='number' && Number.isFinite(value);
  if(data?.version!==1 || typeof data.name!=='string' || ![data.width,data.depth].every(n=>finite(n)&&n>=5&&n<=250) || !Array.isArray(data.base) || !Array.isArray(data.edits) || !Array.isArray(data.position) || data.position.length!==3 || !data.position.every(finite) || !finite(data.time)) throw Error('Format de proiect incompatibil.');
  if(data.guide!=null&&(!data.guide||typeof data.guide.id!=='string'||![data.guide.x,data.guide.z,data.guide.rotation].every(finite))) throw Error('Plan de construcție incompatibil.');
  const ids=new Set();
  for(const o of [...data.base,...data.edits]){
    if(!o || typeof o.id!=='string' || ids.has(o.id) || !(Object.hasOwn(byType,o.type) || (o.type==='model GLB' && typeof o.asset==='string' && /^data:application\/octet-stream;base64,/.test(o.asset))) || ![o.x,o.y,o.z,o.w,o.h,o.d,o.rotation,o.price].every(finite) || Math.min(o.w,o.h,o.d)<=0 || typeof o.color!=='string' || !/^#[0-9a-f]{6}$/i.test(o.color)) throw Error('Un obiect are date incompatibile.');
    ids.add(o.id);
  }
  return data;
}