import * as T from 'three';
import { finishes } from './model.mjs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const materials=new Map(), geometries=new Map();
export const assets=new Map();
export async function loadAsset(url){
  if(!assets.has(url)){
    const pending=new GLTFLoader().loadAsync(url);
    assets.set(url,pending);
    try {const gltf=await pending;assets.set(url,gltf.scene);} catch(e){assets.delete(url);throw e;}
  }
  return await assets.get(url);
}
function surface(color,finish){
  const preset=Object.hasOwn(finishes,finish)?finishes[finish]:null;
  const key=preset?color+'/'+finish:color;
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:preset?.roughness??.83,metalness:preset?.metalness??0}));
  return materials.get(key);
}
function mesh(g,shape,c,x,y,z,w,h,d,finish){
  if(!geometries.has(shape)){
    geometries.set(shape,shape==='box'?new T.BoxGeometry():shape==='ball'?new T.IcosahedronGeometry(.5,2):shape==='cone'?new T.ConeGeometry(.5,1,7):new T.CylinderGeometry(.5,.5,1,10));
  }
  const m=new T.Mesh(geometries.get(shape),surface(c,finish));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
}
export function visual(o){
  const g=new T.Group();
  const finish=c=>c===o.color?o.finish:undefined;
  const b=(c,x,y,z,w,h,d)=>mesh(g,'box',c,x,y,z,w,h,d,finish(c));
  const ball=(c,x,y,z,w,h,d)=>mesh(g,'ball',c,x,y,z,w,h,d,finish(c));
  const cyl=(c,x,y,z,w,h,d)=>mesh(g,'cylinder',c,x,y,z,w,h,d,finish(c));
  const {type,color:c}=o;
  if(type==='model GLB'){
    const asset=assets.get(o.asset);
    if(asset?.isObject3D){
      const clone=asset.clone(true);
      const box=new T.Box3().setFromObject(clone), size=box.getSize(new T.Vector3()), center=box.getCenter(new T.Vector3());
      clone.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});
      const normal=new T.Group();normal.add(clone);normal.scale.set(1/(size.x||1),1/(size.y||1),1/(size.z||1));clone.position.sub(new T.Vector3(center.x,box.min.y,center.z));g.add(normal);
    }
  }else if(type==='fundație'){
    b(c,0,.5,0,1,1,1);b('#aaa699',0,.91,0,.96,.14,.96);
  }else if(type==='stâlp'||type==='grindă'){
    b(c,0,.5,0,1,1,1);
    if(type==='stâlp')for(const y of [.045,.94])b('#56564f',0,y,0,1,.065,1);
    else for(const x of [-.42,.42])b('#56564f',x,.5,0,.04,1,1);
  }else if(type==='podea'||type==='panou perete'||type==='acoperiș modular'){
    const wall=type==='panou perete',count=wall?10:8;
    for(let i=0;i<count;i++){
      const offset=(i+.5)/count-.5;
      const tint=i%3===0?c:new T.Color(c).multiplyScalar(i%3===1?.83:.92).getStyle();
      if(wall)b(tint,offset,.5,0,.985/count,1,1);
      else b(tint,0,.5,offset,1,1,.985/count);
    }
    if(wall)b('#795338',0,.1,0,1,.06,.98);
  }else if(type==='ușă'){
    b(c,0,.5,0,1,1,1);
    for(const y of [.23,.76])b('#64472f',0,y,.49,.93,.055,.12);
    ball('#e5b46b',.32,.52,.57,.085,.043,.19);
  }else if(type==='trepte'){
    for(let i=0;i<4;i++){const height=(i+1)/4;b(c,0,height/2,(i+.5)/4-.5,1,height,.25);}
  }else if(['casă','garaj','magazie'].includes(type)){
    b(c,0,.33,0,1,.66,1);
    const roof=new T.Shape();roof.moveTo(-.55,0);roof.lineTo(0,.35);roof.lineTo(.55,0);roof.closePath();
    const m=new T.Mesh(new T.ExtrudeGeometry(roof,{depth:1.09,bevelEnabled:false}),surface('#49443c'));m.position.set(0,.65,-.545);m.castShadow=true;g.add(m);
    b('#49362c',0,.21,.507,type==='garaj'?.68:.16,.42,.025);
    for(const x of [-.32,.32]){
      b('#f0e2cc',x,.43,.509,.2,.24,.026);b('#637e84',x,.43,.526,.16,.19,.018);
      b('#eee5d7',x,.43,.54,.016,.19,.008);
    }
    if(type==='casă') b('#797465',.29,.87,-.25,.1,.24,.14);
  }else if(type==='copac'||type==='arbust'||type==='flori'){
    if(type==='copac') cyl('#72553c',0,.32,0,.1,.64,.1);
    const y=type==='copac'?.72:.46;
    for(const [x,z,r] of [[0,0,.72],[-.23,.1,.52],[.23,-.12,.53],[.08,.24,.48],[-.08,-.24,.49]]) ball(c,x,y+(x+z)*.12,z,r,.55,r);
    if(type==='flori') for(const x of [-.25,0,.25]) ball('#ffe0ac',x,.85,.08,.14,.24,.18);
  }else if(type==='gard'||type==='poartă'){
    for(const x of [-.48,.48]) b('#645346',x,.49,0,.06,.98,1);
    for(const y of [.26,.68]) b(c,0,y,0,1,.13,.63);
    for(let i=0;i<10;i++) b(c,i/10-.45,.47,0,.055,.88,.68);
  }else if(['foișor','pergolă','cort'].includes(type)){
    for(const x of [-.44,.44]) for(const z of [-.44,.44]) b('#796551',x,.46,z,.055,.92,.07);
    if(type==='pergolă') for(let i=0;i<8;i++) b(c,i/7-.5,.94,0,.045,.09,1);
    else mesh(g,'cone',c,0,.88,0,1.35,.27,1.35).rotation.y=Math.PI/4;
  }else if(['masă','scaun','bancă','grătar'].includes(type)){
    const seat=type==='masă'||type==='grătar'?.88:.51;
    for(const x of [-.38,.38]) for(const z of [-.39,.39]) b('#5d5040',x,seat*.46,z,.09,seat*.92,.1);
    b(c,0,seat,0,1,.12,1);
    if(type==='scaun'||type==='bancă') b(c,0,.77,-.44,1,.39,.11);
    if(type==='grătar') b('#4f5551',0,.88,0,.86,.23,.9);
  }else if(type==='mașină'){
    b(c,0,.36,0,.92,.37,.98);
    ball(c,0,.64,-.03,.82,.59,.79);
    b('#293d42',0,.68,.235,.77,.24,.055).rotation.x=.38;
    for(const x of [-.44,.44]) for(const z of [-.31,.31]) cyl('#292a28',x,.22,z,.34,.12,.19).rotation.z=Math.PI/2;
    for(const x of [-.31,.31]) b('#f4dfa5',x,.37,.496,.22,.11,.015);
  }else if(type==='felinar'||type==='proiector'||type==='lumini decorative'){
    cyl(c,0,.45,0,.19,.9,.19);b(c,0,.91,0,.7,.15,.7);
    const lamp=b('#ffe8a6',0,.88,0,.54,.1,.54);lamp.material=lamp.material.clone();lamp.material.emissive.set('#ff9f3c');lamp.material.emissiveIntensity=.9;
  }else if(type==='umbrelă'){
    cyl('#6c5a45',0,.48,0,.045,.96,.045);mesh(g,'cone',c,0,.86,0,1,.28,1);
  }else if(type==='piatră') ball(c,0,.47,0,1,1,1);
  else if(type==='rampă golf'){
    const geometry=rampGeometry();
    const mesh=new T.Mesh(geometry,surface(c,o.finish));mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
  }else if(type==='gaură golf'){
    cyl(c,0,.4,0,1,.8,1);
    b('#eee3c1',.08,30,0,.07,60,.06);b('#f28649',.58,56,0,1,.4*18,.18);
  }else if(type==='fileu'){
    for(const x of [-.48,.48]) b('#4c5450',x,.5,0,.025,1,.5);
    for(let i=0;i<14;i++) b(c,i/14-.47,.73,0,.004,.46,.13);
    for(let i=0;i<6;i++) b(c,0,.51+i*.086,0,1,.008,.13);
  }else if(type==='bicicletă'){
    for(const z of [-.33,.33]){
      const wheel=new T.Mesh(new T.TorusGeometry(.23,.035,6,14),surface('#272c28'));
      wheel.rotation.y=Math.PI/2;wheel.position.set(0,.27,z);g.add(wheel);
    }
    b(c,0,.5,0,.24,.12,.65);b(c,0,.57,.23,.18,.43,.095);b('#48413b',0,.78,-.18,.37,.08,.19);
  }else{
    b(c,0,.5,0,1,1,1);
    if(['alee','pavaj'].includes(type)){
      for(let i=0;i<10;i++) b(i%2?'#bcb7a8':'#8c8e86',0,1.01,i/10-.45,.99,.05,.016);
    }
    if(type==='piscină') for(const x of [-.48,.48]) b('#d5c7aa',x,1.02,0,.08,.15,1);
  }
  g.position.set(o.x,o.y,o.z);g.rotation.y=o.rotation;g.scale.set(o.w,o.h,o.d);
  g.userData.id=o.id;return g;
}
export function rampGeometry(){
  if(!geometries.has('ramp')){
    const positions=new Float32Array([-.5,0,-.5,.5,0,-.5,-.5,0,.5,.5,0,.5,-.5,1,.5,.5,1,.5]);
    const geom=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(positions,3));
    geom.setIndex([0,1,3,0,3,2,0,4,5,0,5,1,2,3,5,2,5,4,0,2,4,1,5,3]);geom.computeVertexNormals();geometries.set('ramp',geom);
  }
  return geometries.get('ramp');
}
export function person(color='#f5eee2'){
  const g=new T.Group();
  ballAt('#b98062',0,1.73,0,.24,.32,.23);
  ballAt('#362c25',0,1.85,-.02,.246,.13,.23);
  ballAt(color,0,1.35,0,.49,.59,.29);
  ballAt('#416786',0,1.02,0,.41,.26,.27);
  const limbs=[];
  for(const side of [-1,1]){
    const leg=new T.Group();leg.position.set(side*.114,1.04,0);g.add(leg);
    mesh(leg,'ball','#416786',0,-.43,0,.183,.94,.18);
    mesh(leg,'box','#e3ded1',0,-.95,.045,.17,.095,.28);
    const arm=new T.Group();arm.position.set(side*.26,1.52,0);g.add(arm);
    mesh(arm,'ball','#b98062',side*.045,-.27,0,.125,.58,.13);
    limbs.push({leg,arm,side});
  }
  g.userData.walk=(phase,speed)=>{
    for(const {leg,arm,side} of limbs){
      leg.rotation.x=Math.sin(phase)*side*speed;
      arm.rotation.x=-leg.rotation.x*.8;
    }
  };
  return g;
  function ballAt(c,x,y,z,w,h,d){mesh(g,'ball',c,x,y,z,w,h,d);}
}
export function ground(w,d){
  const geometry=new T.PlaneGeometry(w,d,Math.min(64,Math.ceil(w)),Math.min(64,Math.ceil(d)));
  const colors=[],v=geometry.attributes.position;
  for(let i=0;i<v.count;i++){
    const variation=.95+.047*Math.sin(v.getX(i)*27.1+v.getY(i)*17.3)+.025*Math.cos(v.getX(i)*.56);
    const c=new T.Color('#73845c').multiplyScalar(variation);colors.push(c.r,c.g,c.b);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const g=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
  g.rotation.x=-Math.PI/2;g.receiveShadow=true;return g;
}