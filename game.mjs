import * as T from 'three';
import { assemblyState, dependents, obstruction, shed, shedAnchor, slotItem, structuralTypes } from './construction.mjs';
import { createBook } from './book.mjs';
import R from 'rapier';
import {catalog, object, demo, totals, footprint, validate, finishes} from './model.mjs';
import {visual, ground, person, loadAsset, rampGeometry} from './world.mjs';
const $=id=>document.getElementById(id);
const boot=$('boot'),world=$('world'),menu=$('menu'),hud=$('hud'),panel=$('panel');
let renderer, physics, playerBody, controller;
try {
  await R.init();
  renderer=new T.WebGLRenderer({antialias:true});
} catch(error){boot.textContent='Motorul 3D nu a pornit. Verifică suportul WebGL2. '+error.message;throw error;}
world.append(renderer.domElement);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.08,230), overhead=new T.OrthographicCamera(-20,20,20,-20,.1,220);
const sun=new T.DirectionalLight('#fff0d4',2.45), sky=new T.HemisphereLight('#e9f2ff','#697451',1.45);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;sun.shadow.camera.far=135;sun.shadow.normalBias=.09;
scene.add(sun,sun.target,sky);scene.fog=new T.FogExp2('#b8c5c6',.007);
const worldObjects=new T.Group(), actors=new T.Group(), player=person();
const distant=ground(400,400);distant.position.y=-.065;scene.add(distant,worldObjects,actors,player);
const ball=new T.Mesh(new T.SphereGeometry(.076,16,12),new T.MeshStandardMaterial({color:'#fffbed'}));
const aim=new T.ArrowHelper(new T.Vector3(0,0,-1),new T.Vector3(),1,'#ffb35e',.35,.2);
scene.add(ball,aim);
const golfPips=Array.from({length:12},()=>{
  const dot=new T.Mesh(new T.SphereGeometry(.037,8,6),new T.MeshBasicMaterial({color:'#ffdc9e',transparent:true,opacity:.8}));
  dot.visible=false;scene.add(dot);return dot;
});
const golfCamera=new T.Vector3(),golfLook=new T.Vector3();
const SETTINGS='rb.settings.v1', SAVE='rb.project.v1';
let settings={scale:1,shadows:true,sensitivity:.0024,fov:65,height:1.91};
try {settings={...settings,...JSON.parse(localStorage.getItem(SETTINGS))};} catch {}
let project=demo(), active=false, mode=0, build=false, original=false, selected=null, placement=null, gridStep=.25, yaw=Math.PI,pitch=.3, zoom=6, topZoom=34, drone=new T.Vector3(), gateOpen=false, grid, terrain;
let colliders=new Map(), vertical=0, gait=0, npcs=[], undo=[],redo=[], golf=null, measure=null, hudOff=false;
const bookRoot=$('build-book');
let guided=false, anchorPending=false;
const keys=new Set(), modes=['Third Person','First Person','Dronă','Satelit','Plan 2D'];
const raycaster=new T.Raycaster(), cursor=new T.Vector2(), groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
const center=new T.Vector3(), next=new T.Vector3();
const map=$('map').getContext('2d');
let mapExpanded=false;
const visibleItems=()=>original?project.base:[...project.base,...project.edits];
const position=()=>playerBody.translation();
const degrees=value=>value*180/Math.PI;
const radians=value=>value*Math.PI/180;
function notify(msg){$('status').textContent=msg; if(!active)boot.textContent=msg;}
function applySettings(){
  renderer.setPixelRatio(settings.scale);
  renderer.shadowMap.enabled=settings.shadows;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  camera.fov=settings.fov;
  player.scale.setScalar(settings.height/1.91);
  resize();
}
function resize(){
  renderer.setSize(innerWidth,innerHeight);
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();updateOrtho();
}
function updateOrtho(){
  const half=topZoom/2;overhead.left=-half*camera.aspect;overhead.right=half*camera.aspect;overhead.top=half;overhead.bottom=-half;overhead.updateProjectionMatrix();
}
function staticCollider(o){
  if(['start golf','gaură golf'].includes(o.type))return;
  let desc;
  if(o.type==='rampă golf'||o.type==='trepte'){
    const geo=rampGeometry();
    const verts=Float32Array.from(geo.attributes.position.array,(v,i)=>v*[o.w,o.h,o.d][i%3]);
    desc=R.ColliderDesc.trimesh(verts,Uint32Array.from(geo.index.array)).setTranslation(o.x,o.y,o.z);
  }else{
    const w=o.type==='copac'?.38:o.w,d=o.type==='copac'?.38:o.d,h=o.type==='copac'?2:o.h;
    desc=R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(o.x,o.y+h/2,o.z);
  }
  desc.setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),o.rotation)).setFriction(.42).setRestitution(.45);
  return physics.createCollider(desc);
}
function gate(o){
  if(o.type!=='poartă'||!gateOpen)return o;
  return {...o,x:o.x-o.w/2*Math.cos(o.rotation)+o.w/2*Math.cos(o.rotation+Math.PI/2),z:o.z+o.w/2*Math.sin(o.rotation)-o.w/2*Math.sin(o.rotation+Math.PI/2),rotation:o.rotation+Math.PI/2};
}
function rebuild(){
  worldObjects.clear();
  for(const collider of colliders.values())physics.removeCollider(collider,false);
  colliders=new Map();
  for(const o of visibleItems()){
    const item=gate(o);
    worldObjects.add(visual(item));
    const collider=staticCollider(item);
    if(collider)colliders.set(o.id,collider);
  }
  if(terrain){scene.remove(terrain,grid);terrain.geometry.dispose();terrain.material.dispose();grid.geometry.dispose();grid.material.dispose();}
  terrain=ground(project.width,project.depth);scene.add(terrain);
  grid=new T.GridHelper(Math.max(project.width,project.depth),Math.ceil(Math.max(project.width,project.depth)),0xd7ac72,0x939d7f);
  grid.position.y=.019;grid.material.transparent=true;grid.material.opacity=.32;scene.add(grid);
  refresh();
}
function makePhysics(){
  physics?.free();
  physics=new R.World({x:0,y:-9.81,z:0});
  colliders=new Map();
  physics.createCollider(R.ColliderDesc.cuboid(200,.1,200).setTranslation(0,-.1,0).setFriction(.55));
  const [x,y,z]=project.position;
  playerBody=physics.createCollider(R.ColliderDesc.capsule(.58,.27).setTranslation(x,Math.max(0,y)+.86,z));
  controller=physics.createCharacterController(.012);controller.enableAutostep(.28,.2,true);controller.enableSnapToGround(.25);
  physics.step();
}
async function enter(data){
  validate(data);
  captureMouse();
  await Promise.all([...data.base,...data.edits].filter(o=>o.asset).map(o=>loadAsset(o.asset)));
  cancelGolf();project=data;original=false;build=false;selected=null;placement=null;closePanel();book.close();guided=false;anchorPending=false;undo=[];redo=[];mode=1;yaw=Math.PI;pitch=.28;zoom=6;gateOpen=false;vertical=0;
  active=true;menu.hidden=true;hud.hidden=false;hudOff=false;
  mapExpanded=false;$('clock').hidden=true;$('stats').hidden=true;
  makePhysics();rebuild();spawnPeople();light();syncMap();drawMap();notify('WASD · deplasare    B · carte    Esc · meniu');
}
function captureMouse(){
  if(!document.pointerLockElement)renderer.domElement.requestPointerLock()?.catch(()=>{});
}
function resume(){
  book.close();closePanel();
  if(active&&(mode<3||golf))captureMouse();
}
function closePanel(){panel.hidden=true;panel.replaceChildren();}
function openPanel(title){
  book.close();panel.hidden=false;panel.classList.remove('game-menu');document.exitPointerLock();panel.replaceChildren();if(golf)golf.charge=null;
  const heading=document.createElement('h2');heading.textContent=title;panel.append(heading);btn('Închide',resume);return panel;
}
function btn(label,fn,root=panel){
  const element=document.createElement('button');element.textContent=label;element.onclick=fn;root.append(element);return element;
}
function field(name,type,value,change,options={},root=panel){
  const label=document.createElement('label');label.textContent=name;
  const input=document.createElement(type==='select'?'select':'input');
  if(type==='select')for(const text of options.choices){const option=document.createElement('option');option.value=text;option.textContent=text;input.append(option);}
  else {input.type=type;Object.assign(input,options);}
  if(type==='checkbox')input.checked=value;else input.value=value;
  input.onchange=()=>change(type==='checkbox'?input.checked:['number','range'].includes(type)?input.valueAsNumber:input.value);
  label.append(input);root.append(label);return input;
}
function note(text){const p=document.createElement('p');p.textContent=text;panel.append(p);}
function snapshot(){return structuredClone(project.edits);}
function edit(change){
  if(original)return;
  cancelGolf();
  undo.push(snapshot());if(undo.length>24)undo.shift();redo=[];change();
  syncGuide();rebuild();save(false);
}
function restore(from,to){
  if(original||!from.length)return;
  cancelGolf();to.push(snapshot());project.edits=from.pop();selected=null;placement=null;syncGuide();rebuild();save(false);if(build&&!panel.hidden)buildPanel();
}
function save(manual=true){
  if(!active)return;
  const p=position();
  project.position=[p.x,Math.max(0,p.y-.86),p.z];
  try {
    const old=localStorage.getItem(SAVE);
    if(manual && old && old.length<1300000)localStorage.setItem(SAVE+'.backup',old);
    localStorage.setItem(SAVE,JSON.stringify(project));
    if(manual)notify('Proiect salvat local.');
  } catch {notify('Spațiu local insuficient. Exportă proiectul din meniul de pauză.');}
}
function refresh(){
  grid && (grid.visible=mode===4);
  const t=totals(project,visibleItems());
  $('stats').textContent=project.name+'\n'+t.area.toFixed(1)+' m² total  ·  '+Math.max(0,t.area-t.occupied).toFixed(1)+' m² liberi\n'+t.occupied.toFixed(1)+' m² ocupați estimat\n'+t.cost.toLocaleString('ro-RO')+' RON · prețuri introduse';
  $('build-hint').textContent=placementLabel();
}
function changeView(){
  mode=(mode+1)%modes.length;
  if(mode===2){const p=position();drone.set(p.x,Math.max(p.y+6,7),p.z+5);pitch=.55;}
  if(mode>=3&&!golf)document.exitPointerLock();
  else if(panel.hidden)captureMouse();
  refresh();notify(modes[mode]);
}
let buildType='perete',buildFinish='Implicit';
function equip(type,finish){
  guided=false;anchorPending=false;
  buildType=type;buildFinish=finish;placement=object(type,0,0);selected=null;measure=null;
  if(Object.hasOwn(finishes,finish)){placement.finish=finish;placement.color=finishes[finish].color;}
  refresh();
  notify('Țintește și amplasează cu click stânga.');
}
function buildPanel(){
  openPanel('Construcție');
  const catalogField=field('Piesă','select',buildType,t=>buildType=t,{choices:catalog.map(o=>o.type)});
  const finishField=field('Material','select',buildFinish,t=>buildFinish=t,{choices:['Implicit',...Object.keys(finishes)]});
  btn('Amplasează',()=>{equip(catalogField.value,finishField.value);resume();}).classList.add('accent');
  btn('Ieși din construcție',toggleBuild);
  note('Click stânga amplasează. Click dreapta selectează o piesă pentru editare.');
  const tools=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Opțiuni de construcție';tools.append(summary);panel.append(tools);
  field('Grilă · metri','select',String(gridStep),v=>gridStep=Number(v),{choices:['0','0.01','0.05','0.1','0.25','0.5','1']},tools);
  btn('Măsoară două puncte',()=>{measure=[];placement=null;notify('Selectează două puncte pe sol.');resume();},tools);
  btn('Anulează',()=>restore(undo,redo),tools);btn('Reface',()=>restore(redo,undo),tools);
  const o=project.edits.find(item=>item.id===selected);
  if(!o)return;
  if(o.assembly||dependents(o.id,project.edits).length){
    note('Piesă conectată la structură. Demonteaz-o din modul de construcție.');
    btn('Demontează',remove);return;
  }
  for(const [key,label] of Object.entries({x:'X · m',y:'Y · m',z:'Z · m',w:'Lățime · m',h:'Înălțime · m',d:'Adâncime · m',rotation:'Rotire · grade',price:'Preț total · RON'})){
    field(label,'number',key==='rotation'?degrees(o[key]):o[key],n=>{
      if(!Number.isFinite(n)||(['w','h','d'].includes(key)&&n<=0)||key==='price'&&n<0)return buildPanel();
      edit(()=>o[key]=key==='rotation'?radians(n):n);
    },{step:'any'});
  }
  field('Culoare','color',o.color,v=>edit(()=>o.color=v));
  if(['start golf','gaură golf','traseu golf'].includes(o.type))field('Număr gaură','number',o.course||1,n=>{if(Number.isInteger(n)&&n>=1)edit(()=>o.course=n);},{min:1});
  btn('Mută cu mouse-ul',()=>{placement={...o};notify('Click pe noua poziție.');resume();});
  btn('Duplică',duplicate);btn('Șterge',remove);
}
function toggleBuild(){
  if(!build)return openBuild();
  build=false;guided=false;anchorPending=false;placement=null;selected=null;measure=null;
  resume();refresh();notify('');
}
function openBuild(){
  if(original)return notify('Revino la varianta modificată pentru a construi.');
  if(!bookRoot.hidden){resume();return;}
  cancelGolf();closePanel();build=true;keys.clear();
  book.open(project.guide?assemblyState(project.guide,project.edits).count+1:0);
  document.exitPointerLock();refresh();notify('');
}
const book=createBook(bookRoot,{
  close:resume,stop:toggleBuild,
  part(type,finish){equip(type,finish);resume();},
  plan(startNew){
    selected=null;measure=null;
    if(project.guide&&!startNew){
      anchorPending=false;guided=true;syncGuide();refresh();
      if(!placement)notify('Magazia este completă. Țintește o piesă pentru demontare.');
    }else{
      guided=false;anchorPending=true;placement=shedAnchor();refresh();
      notify('Alege locul magaziei. R rotește conturul.');
    }
    resume();
  }
});
function syncGuide(){
  if(!guided||!project.guide)return;
  const {next:part,placed}=assemblyState(project.guide,project.edits);
  placement=part?{
    ...slotItem(project.guide,part),assembly:project.guide.id,slot:part.key,
    supports:part.after.map(key=>placed.get(key)?.id).filter(Boolean)
  }:null;
}
function placementLabel(){
  if(anchorPending)return 'Locul magaziei · click pentru a fixa planul · R rotește';
  if(guided&&project.guide){
    const {count,next:part}=assemblyState(project.guide,project.edits);
    return part?'Magazie · '+(count+1)+'/'+shed.length+' · '+part.type:'Magazie completă · '+count+'/'+shed.length;
  }
  return placement?'Plasezi · '+placement.type:'B · cartea de construcție';
}
function duplicate(){
  const o=project.edits.find(item=>item.id===selected);
  if(!o)return;
  const {assembly,slot,supports,...copy}=o;
  guided=false;anchorPending=false;placement={...copy,id:crypto.randomUUID()};notify('Click pentru poziția copiei.');resume();
}
function remove(){
  if(!build||!selected)return;
  const blocked=dependents(selected,project.edits);
  if(blocked.length)return notify('Demontare blocată. Scoate întâi: '+blocked.map(o=>o.type).join(', ')+'.');
  const id=selected;selected=null;placement=null;
  edit(()=>project.edits=project.edits.filter(o=>o.id!==id));if(!panel.hidden)buildPanel();
}
function pointRay(event){
  const view=mode>=3?overhead:camera;
  view.updateMatrixWorld();
  cursor.set(0,0);
  if(mode>=3&&event){
    const rect=renderer.domElement.getBoundingClientRect();
    cursor.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
  }
  raycaster.setFromCamera(cursor,view);
}
function hitTerrain(){
  return raycaster.ray.intersectPlane(groundPlane,new T.Vector3());
}
function fits(o){
  const f=footprint(o);
  return Math.abs(o.x)+f.w/2<=project.width/2+.001 && Math.abs(o.z)+f.d/2<=project.depth/2+.001;
}
const preview=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:'#9fe48b',transparent:true,opacity:.36,depthWrite:false}));
scene.add(preview);preview.visible=false;
let lastBuildPointer;
function buildRay(){
  return new R.Ray(raycaster.ray.origin,raycaster.ray.direction);
}
function targetedItem(){
  const hit=physics.castRay(buildRay(),mode>=3?110:14+(mode===0?zoom:0),true,undefined,undefined,playerBody);
  if(!hit)return null;
  return project.edits.find(item=>colliders.get(item.id)?.handle===hit.collider.handle)??null;
}
function previewBox(item,color){
  preview.position.set(item.x,item.y+item.h/2,item.z);preview.rotation.y=item.rotation;
  preview.scale.set(item.w,item.h,item.d);preview.material.color.set(color);preview.visible=true;
}
function placementProblem(item){
  if(anchorPending){
    for(const part of shed){
      const piece=slotItem(item,part);
      if(!fits(piece))return 'Planul depășește proprietatea.';
      const blocked=obstruction(piece,visibleItems());
      if(blocked)return 'Loc ocupat de '+blocked.type+'.';
    }
    return '';
  }
  if(!fits(item))return 'Piesa depășește proprietatea.';
  if(!guided&&!structuralTypes.includes(item.type))return '';
  const blocked=obstruction(item,visibleItems());
  if(blocked)return 'Loc ocupat de '+blocked.type+'.';
  if(item.y>.025&&!item.supports?.length)return 'Piesa are nevoie de un sprijin.';
  return '';
}
function setPlacement(event){
  preview.visible=false;
  if(!placement)return false;
  pointRay(event);
  if(guided&&placement.slot){
    const target=new T.Vector3(placement.x,placement.y+placement.h/2,placement.z);
    const reach=mode>=3?105:14;
    const p=position();
    const aimed=Math.hypot(p.x-target.x,p.y-target.y,p.z-target.z)<=reach&&raycaster.ray.distanceToPoint(target)<Math.max(.43,Math.hypot(placement.w,placement.h,placement.d)*.34);
    previewBox(placement,placementProblem(placement)?'#fb765f':aimed?'#8fff8d':'#ffc37c');
    return aimed;
  }
  let point=hitTerrain();
  if(mode<3){
    const {origin,direction}=raycaster.ray;
    const support=physics.castRayAndGetNormal(new R.Ray(origin,direction),28,true,undefined,undefined,playerBody,undefined,
      collider=>collider.handle!==colliders.get(placement.id)?.handle);
    if(!anchorPending&&support?.normal.y>.55)point=raycaster.ray.at(support.timeOfImpact,new T.Vector3());
    if(!anchorPending&&structuralTypes.includes(placement.type)){
      const base=support?visibleItems().find(item=>colliders.get(item.id)?.handle===support.collider.handle):null;
      placement.supports=[];
      if(base&&support.normal.y>.55){
        placement.supports=[base.id];
        const localX=(point.x-base.x)*Math.cos(base.rotation)-(point.z-base.z)*Math.sin(base.rotation);
        const localZ=(point.x-base.x)*Math.sin(base.rotation)+(point.z-base.z)*Math.cos(base.rotation);
        const edgeX=Math.max(0,(base.w-placement.w)/2),edgeZ=Math.max(0,(base.d-placement.d)/2);
        const x=Math.abs(localX)>base.w*.23?Math.sign(localX)*edgeX:0;
        const z=Math.abs(localZ)>base.d*.23?Math.sign(localZ)*edgeZ:0;
        placement.x=base.x+x*Math.cos(base.rotation)+z*Math.sin(base.rotation);
        placement.z=base.z-x*Math.sin(base.rotation)+z*Math.cos(base.rotation);
        placement.y=Math.round(point.y*100)/100;
        previewBox(placement,placementProblem(placement)?'#fb765f':'#8fff8d');
        return true;
      }
    }
    if(!point||origin.distanceTo(point)>28)return false;
    placement.y=Math.max(0,Math.round(point.y*100)/100);
  }
  if(!point)return false;
  const snap=n=>gridStep?Math.round(n/gridStep)*gridStep:n;
  placement.x=snap(point.x);placement.z=snap(point.z);
  previewBox(placement,placementProblem(placement)?'#fb765f':'#8fff8d');
  return true;
}
renderer.domElement.addEventListener('pointermove',event=>{lastBuildPointer=event;});
renderer.domElement.addEventListener('click',event=>{
  if(active&&build&&panel.hidden&&bookRoot.hidden){
    pointRay(event);
    const point=hitTerrain();
    if(measure&&point){
      measure.push(point);
      if(measure.length===2){notify('Distanță calculată pe sol · '+measure[0].distanceTo(measure[1]).toFixed(2)+' m');measure=null;}
      else notify('Alege al doilea punct.');
      return;
    }
    if(placement){
      if(!setPlacement(event))return notify(guided?'Țintește marcajul piesei.':'Țintește o suprafață mai apropiată.');
      const problem=placementProblem(placement);
      if(problem)return notify(problem);
      const item=placement;
      if(anchorPending){
        project.guide={id:item.id,x:item.x,z:item.z,rotation:item.rotation};
        anchorPending=false;guided=true;syncGuide();save(false);refresh();
        return notify('Plan fixat. Montează prima fundație.');
      }
      selected=item.id;placement=null;
      const moving=project.edits.some(o=>o.id===item.id);
      edit(()=>{project.edits=project.edits.filter(o=>o.id!==item.id);project.edits.push(item);});
      if(!guided&&!moving)placement={...item,id:crypto.randomUUID()};
      notify(guided&&!placement?'Magazie completă.':'Montat · '+item.type);return;
    }
    selectBuildObject(event);
  }
});
function selectBuildObject(event){
  pointRay(event);
  const hit=raycaster.intersectObjects(worldObjects.children,true)[0];
  let child=hit?.object;
  while(child&&!child.userData.id)child=child.parent;
  const item=project.edits.find(o=>o.id===child?.userData.id);
  if(!item)return notify('Țintește un obiect adăugat.');
  if(!guided)placement=null;
  selected=item.id;refresh();notify(item.type+' selectat · F pentru demontare');
}
renderer.domElement.addEventListener('contextmenu',event=>{
  if(active&&build&&panel.hidden&&bookRoot.hidden){event.preventDefault();selectBuildObject(event);}
});
function changeTime(){
  openPanel('Timp și mediu');
  $('clock').hidden=false;
  field('Ora locală','range',project.time,n=>{project.time=n;light();save(false);},{min:0,max:23.95,step:.05});
  field('Vreme simulată','select',project.weather,v=>{project.weather=v;light();save(false);},{choices:['Senin','Înnorat','Ceață']});
}
function light(){
  const altitude=Math.sin((project.time-6)/24*Math.PI*2);
  const a=(project.time-6)/12*Math.PI;
  sun.position.set(Math.cos(a)*62,Math.max(3,altitude*68),Math.sin(a)*30+9);
  sun.intensity=Math.max(0,altitude)*2.65*(project.weather==='Înnorat'?.4:1);
  sky.intensity=.32+Math.max(0,altitude)*1.12;
  const day=new T.Color(project.weather==='Senin'?'#adc5d1':'#a0a9a8');
  const color=new T.Color('#19273a').lerp(day,Math.min(1,Math.max(0,altitude*2+.18)));
  scene.background=color;scene.fog.color.copy(color);scene.fog.density=project.weather==='Ceață'?.04:.008;
  const minutes=Math.floor((project.time%1)*60);
  $('clock').textContent=String(Math.floor(project.time)).padStart(2,'0')+':'+String(minutes).padStart(2,'0')+'  ·  '+project.weather;
}
function spawnPeople(){
  actors.clear();npcs=[];
  for(let i=0;i<project.people;i++){
    const avatar=person(['#aabf88','#bb886e','#a6b0bd'][i%3]);actors.add(avatar);
    const x=(i%5-2)*.8,z=project.depth*.3+Math.floor(i/5)*.8;
    avatar.position.set(x,0,z);
    npcs.push({avatar,angle:i*2.39,step:i,wait:0});
  }
}
function peopleTick(dt){
  for(const npc of npcs){
    const p=npc.avatar.position;
    if(npc.wait>0){npc.wait-=dt;npc.avatar.userData.walk(0,0);continue;}
    const x=p.x+Math.sin(npc.angle)*dt,z=p.z+Math.cos(npc.angle)*dt;
    const edge=Math.abs(x)>project.width/2-1.15||Math.abs(z)>project.depth/2-1.15;
    const obstacle=visibleItems().some(raw=>{
      const o=gate(raw), dx=x-o.x,dz=z-o.z,c=Math.cos(o.rotation),s=Math.sin(o.rotation);
      return o.h>.25&&Math.abs(dx*c-dz*s)<o.w/2+.24&&Math.abs(dx*s+dz*c)<o.d/2+.24;
    });
    const pedestrian=npcs.some(other=>other!==npc&&Math.hypot(x-other.avatar.position.x,z-other.avatar.position.z)<.55);
    if(edge||obstacle||pedestrian){npc.angle+=1.2+Math.random()*1.7;npc.wait=.25+Math.random()*.4;continue;}
    p.set(x,0,z);npc.avatar.rotation.y=npc.angle;npc.step+=dt*8;npc.avatar.userData.walk(npc.step,.52);
    if(Math.random()<dt*.12)npc.angle+=(Math.random()-.5)*1.4;
  }
}
function simPanel(){
  openPanel('Simulare');
  field('Vizitatori','select',String(project.people),n=>{project.people=Number(n);spawnPeople();save(false);},{choices:['0','1','5','10','20']});
  btn('Joacă minigolf',()=>startGolf());
  if(golf)btn('Oprește minigolful',()=>{cancelGolf();closePanel();});
  note('În apropierea unui start de golf, apasă F. Țintește cu mouse-ul, ține click stânga pentru putere și eliberează pentru lovitură.');
}
function courses(){
  const items=visibleItems();
  return items.filter(o=>o.type==='start golf'&&o.course).sort((a,b)=>a.course-b.course)
    .map(start=>({start,hole:items.find(o=>o.type==='gaură golf'&&o.course===start.course)})).filter(c=>c.hole);
}
let ballBody, aimYaw;
function startGolf(course){
  const list=courses();
  if(!list.length)return notify('Adaugă un start și o gaură cu același număr.');
  cancelGolf();build=false;placement=null;mode=0;resume();refresh();
  golf={list,index:Math.max(0,list.findIndex(c=>c.start.id===course?.start.id)),shots:0,all:0,charge:null,moving:false,done:false,results:[],trail:[],cameraReady:false};
  ballBody=physics.createRigidBody(R.RigidBodyDesc.dynamic().setCcdEnabled(true).setLinearDamping(.72).setAngularDamping(.8));
  physics.createCollider(R.ColliderDesc.ball(.076).setFriction(.67).setRestitution(.56).setDensity(2),ballBody);
  resetBall();ball.visible=true;notify('');
}
function resetBall(){
  const {start,hole}=golf.list[golf.index];
  const p={x:start.x,y:Math.max(.09,start.y+.09),z:start.z};
  ballBody.setTranslation(p,true);ballBody.setLinvel({x:0,y:0,z:0},true);ballBody.setAngvel({x:0,y:0,z:0},true);
  golf.moving=false;golf.charge=null;golf.startedAt=0;golf.trail=[];golf.cameraReady=false;
  aimYaw=Math.atan2(hole.x-start.x,hole.z-start.z);
}
function cancelGolf(){
  if(ballBody)physics.removeRigidBody(ballBody);
  ballBody=null;golf=null;ball.visible=false;aim.visible=false;$('golf').hidden=true;
  for(const dot of golfPips)dot.visible=false;
}
function golfTick(){
  if(!golf)return;
  if(!golf.moving)aimYaw+=.024*((keys.has('ArrowLeft')?1:0)-(keys.has('ArrowRight')?1:0));
  const p=ballBody.translation(),v=ballBody.linvel(),course=golf.list[golf.index];
  ball.position.copy(p);aim.position.set(p.x,p.y+.09,p.z);
  aim.setDirection(next.set(Math.sin(aimYaw),0,Math.cos(aimYaw)));aim.visible=!golf.moving&&!golf.done;
  if(golf.moving){
    const speed=Math.hypot(v.x,v.z);
    if(Math.hypot(p.x-course.hole.x,p.z-course.hole.z)<.135&&Math.abs(p.y-course.hole.y)<.2&&speed<2.8){
      golf.results.push({course:course.start.course,shots:golf.shots});
      if(golf.index===golf.list.length-1){golf.done=true;golf.moving=false;ball.visible=false;notify('Traseu terminat · '+golf.all+' lovituri');}
      else {notify('Gaura '+course.start.course+' încheiată · '+golf.shots+' lovituri');golf.index++;golf.shots=0;resetBall();}
    }else if(Math.abs(p.x)>project.width/2||Math.abs(p.z)>project.depth/2||p.y<-.3){
      resetBall();notify('Mingea a ieșit din teren. Repusă la start.');
    }else if(performance.now()-golf.startedAt>600&&speed<.13&&Math.abs(v.y)<.13){
      ballBody.setLinvel({x:0,y:0,z:0},true);golf.moving=false;
    }
  }
  if(golf.moving&&(!golf.trail.length||golf.trail.at(-1).distanceTo(ball.position)>.11)){
    golf.trail.push(ball.position.clone());if(golf.trail.length>golfPips.length)golf.trail.shift();
  }
}
function drawGolf(){
  if(!golf)return;
  $('golf').hidden=false;
  const charge=golf.charge===null?0:Math.min(100,(performance.now()-golf.charge)/12);
  const course=golf.list[golf.index],p=ball.position;
  $('golf-round').textContent=golf.done?'Traseu terminat':'Gaura '+course.start.course+' din '+golf.list.length;
  $('golf-score').textContent=golf.shots+' lovituri · total '+golf.all;
  $('golf-results').hidden=!golf.results.length;
  $('golf-results').textContent=golf.results.map(result=>'Gaura '+result.course+' · '+result.shots).join('   /   ');
  $('golf-hint').textContent=golf.done?'R pentru reluare':golf.moving?'Mingea rulează':golf.charge!==null?'Eliberează pentru lovitură':'Țintește cu mouse-ul · ține click pentru putere';
  $('golf-power').value=charge;
  const length=1.65+charge*.031;
  for(const [index,dot] of golfPips.entries()){
    if(golf.moving){
      const position=golf.trail.at(-1-index);
      dot.visible=!!position;
      if(position)dot.position.copy(position);
      dot.material.opacity=.6*(1-index/golfPips.length);
    }else{
      const distance=length*(index+1)/golfPips.length;
      dot.visible=!golf.done;
      dot.position.set(p.x+Math.sin(aimYaw)*distance,p.y+.065,p.z+Math.cos(aimYaw)*distance);
      dot.material.opacity=.82;
    }
  }
}
renderer.domElement.addEventListener('pointerdown',event=>{
  if(event.button===0&&golf&&panel.hidden&&!golf.done&&!golf.moving)golf.charge=performance.now();
});
window.addEventListener('pointerup',event=>{
  if(event.button!==0||!golf||golf.charge===null)return;
  const power=Math.min(1,(performance.now()-golf.charge)/1200);
  golf.charge=null;golf.trail=[];golf.moving=true;golf.startedAt=performance.now();golf.shots++;golf.all++;
  const speed=.7+power*7.7;
  ballBody.setLinvel({x:Math.sin(aimYaw)*speed,y:0,z:Math.cos(aimYaw)*speed},true);
});
function interact(){
  if(golf)return cancelGolf();
  const p=position();
  const near=courses().find(c=>Math.hypot(c.start.x-p.x,c.start.z-p.z)<2.7);
  if(near)return startGolf(near);
  const entrance=project.base.find(o=>o.type==='poartă'&&Math.hypot(o.x-p.x,o.z-p.z)<4);
  if(entrance){gateOpen=!gateOpen;rebuild();notify(gateOpen?'Poartă deschisă.':'Poartă închisă.');}
  else notify('Apropie-te de poartă sau de un start de minigolf.');
}
function changeCompare(){
  cancelGolf();original=!original;build=false;placement=null;closePanel();rebuild();notify(original?'Proprietatea originală':'Proprietatea modificată');
}
function keyboardSettings(){
  openPanel('Setări');
  field('Scară de randare','select',String(settings.scale),v=>update('scale',Number(v)),{choices:['0.5','0.67','0.83','1','1.25']});
  field('Umbre','checkbox',settings.shadows,v=>update('shadows',v));
  field('Câmp vizual','range',settings.fov,v=>update('fov',v),{min:45,max:95,step:1});
  field('Sensibilitate mouse','range',settings.sensitivity,v=>update('sensitivity',v),{min:.0008,max:.007,step:.0001});
  field('Înălțime jucător · m (aspect și cameră)','range',settings.height,v=>update('height',v),{min:1.45,max:2.2,step:.01});
  function update(key,value){settings[key]=value;applySettings();localStorage.setItem(SETTINGS,JSON.stringify(settings));}
}
function exportFile(name,content,type){
  const link=document.createElement('a');link.download=name;
  link.href=URL.createObjectURL(new Blob([content],{type}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function exportProject(){save(false);exportFile('proprietate.rb.json',JSON.stringify(project),'application/json');}
function exportPlan(){
  const {width,depth}=project;
  const shapes=visibleItems().map(o=>'<rect x="'+(o.x-o.w/2)+'" y="'+(o.z-o.d/2)+'" width="'+o.w+'" height="'+o.d+'" transform="rotate('+(-degrees(o.rotation))+' '+o.x+' '+o.z+')" fill="'+o.color+'" stroke="#2e3031" stroke-width=".08"/>').join('');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(-width/2-3)+' '+(-depth/2-4)+' '+(width+6)+' '+(depth+8)+'"><rect x="'+(-width/2)+'" y="'+(-depth/2)+'" width="'+width+'" height="'+depth+'" fill="#eeeade" stroke="#181b18" stroke-width=".14"/>'+shapes+'<g font-size="1.2" fill="#222"><text x="0" y="'+(-depth/2-1)+'" text-anchor="middle">'+width+' m · N ↑</text><text x="0" y="'+(depth/2+2)+'" text-anchor="middle">Adâncime '+depth+' m · '+(width*depth)+' m²</text></g></svg>';
  exportFile('plan-proprietate.svg',svg,'image/svg+xml');
}
function exportCosts(){
  exportFile('costuri.csv','Obiect;Latime m;Inaltime m;Adancime m;Pret RON\r\n'+visibleItems().map(o=>[o.type,o.w,o.h,o.d,o.price].join(';')).join('\r\n'),'text/csv;charset=utf-8');
}
const file=$('file');
function pick(extensions,handler){
  file.accept=extensions;file.value='';
  file.onchange=async()=>{if(!file.files[0])return;try{await handler(file.files[0]);}catch(error){notify(error.message);}};
  file.click();
}
function importPanel(){
  openPanel('Importă proprietate');
  btn('Proiect JSON',()=>pick('.json',async file=>enter(JSON.parse(await file.text()))));
  btn('Model GLB autonom',()=>pick('.glb',async file=>{
    if(!/\.glb$/i.test(file.name)||file.size>2_500_000)throw Error('Alege un GLB autonom de cel mult 2,5 MB.');
    const bytes=await file.arrayBuffer();
    if(bytes.byteLength<20||new DataView(bytes).getUint32(0,true)!==0x46546c67)throw Error('Fișierul nu este un GLB valid.');
    const view=new DataView(bytes);
    const jsonLength=view.getUint32(12,true);
    if(jsonLength>bytes.byteLength-20)throw Error('Structură GLB invalidă.');
    const descriptor=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,jsonLength)));
    if([...(descriptor.buffers||[]),...(descriptor.images||[])].some(item=>item.uri&&!item.uri.startsWith('data:')))throw Error('Modelul trebuie să includă toate resursele local în GLB.');
    const asset=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.replace(/^data:[^;]*;/,'data:application/octet-stream;'));reader.onerror=reject;reader.readAsDataURL(file);});
    const model=await loadAsset(asset);
    const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());
    if(!size.length())throw Error('Modelul nu conține geometrie.');
    if(menu.hidden===false)await enter({...demo(),name:file.name,width:Math.max(50,Math.min(250,size.x+4)),depth:Math.max(40,Math.min(250,size.z+4)),base:[],edits:[],position:[0,0,9]});
    edit(()=>project.edits.push(object('model GLB',0,0,{w:size.x||.02,h:size.y||.02,d:size.z||.02,color:'#ffffff',asset})));
    notify('Model GLB importat.');closePanel();
  }));
  note('Reconstrucția foto/video și importul KML/KMZ sunt indisponibile în acest prototip.');
}
function manual(){
  openPanel('Proprietate nouă');
  let name='Proprietatea mea',width=50,depth=40;
  field('Nume','text',name,v=>name=v);
  field('Lățime (m)','number',width,v=>width=v,{min:5,max:250});
  field('Adâncime (m)','number',depth,v=>depth=v,{min:5,max:250});
  btn('Creează',()=>enter({...demo(),name,width,depth,base:[],edits:[],position:[0,0,0]}).catch(e=>notify(e.message)));
}
function syncMap(){
  $('map-shell').hidden=!mapExpanded;
  $('map-shell').classList.toggle('expanded',mapExpanded);
  $('map-caption').hidden=!mapExpanded;

}
function toggleMap(){mapExpanded=!mapExpanded;syncMap();drawMap();}
function maps(){
  openPanel('Hartă și coordonate');
  let lat=project.coordinates?.lat??46,lon=project.coordinates?.lon??25;
  field('Latitudine','number',lat,v=>lat=v,{step:'any',min:-90,max:90});
  field('Longitudine','number',lon,v=>lon=v,{step:'any',min:-180,max:180});
  function valid(){return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;}
  btn('Salvează coordonate',()=>{if(!valid())return notify('Coordonate invalide.');project.coordinates={lat,lon};save(false);notify('Coordonate salvate.');});
  btn('Google Maps',()=>{if(valid())window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lon),'_blank','noopener');});
  btn('OpenStreetMap',()=>{if(valid())window.open('https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=17/'+lat+'/'+lon,'_blank','noopener');});
}
function cameraMenu(){
  openPanel('Cameră');
  for(const [index,name] of modes.entries()){
    const item=btn(name,()=>{mode=(index+modes.length-1)%modes.length;changeView();resume();});
    item.setAttribute('aria-pressed',String(index===mode));
  }
}
function projectMenu(){
  openPanel('Proiect');
  btn('Salvează',()=>save());btn('Suprafață și costuri',()=>{$('stats').hidden=!$('stats').hidden;resume();});
  btn(original?'Arată modificările':'Arată originalul',()=>{changeCompare();resume();});
  btn('Exportă proiectul',exportProject);btn('Exportă costuri CSV',exportCosts);
  btn('Exportă plan SVG',exportPlan);btn('Importă',importPanel);
}
function pause(){
  if(!active)return;
  openPanel('Meniu');
  panel.classList.add('game-menu');
  btn('Cartea de construcție',openBuild);
  if(build)btn('Unelte de editare',buildPanel);
  btn('Cameră',cameraMenu);
  btn('Minimapă',()=>{toggleMap();resume();});
  btn('Locație geografică',maps);
  btn('Timp și mediu',changeTime);
  btn('Minigolf și vizitatori',simPanel);
  btn('Proiect',projectMenu);
  btn('Setări',keyboardSettings);
  btn('Meniu principal',()=>{save(false);cancelGolf();active=false;menu.hidden=false;hud.hidden=true;closePanel();boot.textContent='Proiect salvat local.';$('continue').disabled=!localStorage.getItem(SAVE);});
}
const actions={KeyV:changeView,KeyB:openBuild,Tab:openBuild,KeyT:changeTime,KeyP:simPanel,KeyM:toggleMap,KeyG:()=>{if(mapExpanded)maps();},KeyF:()=>{
  if(!build)return interact();
  pointRay(lastBuildPointer);const item=targetedItem();
  if(!item)return notify('Țintește o piesă montată.');
  selected=item.id;remove();
},Delete:remove,F3:()=>{$('perf').hidden=!$('perf').hidden;},KeyH:()=>{hudOff=!hudOff;hud.hidden=hudOff;if(hudOff)closePanel();},Escape:()=>panel.hidden?pause():resume(),KeyR:()=>{
  if(golf){startGolf();return;}
  if(placement){if(!guided)placement.rotation+=anchorPending?Math.PI/2:Math.PI/12;return;}
  const item=project.edits.find(o=>o.id===selected);
  if(item&&build){
    if(item.assembly||dependents(item.id,project.edits).length)return notify('Piesa montată nu poate fi rotită cât timp este conectată.');
    edit(()=>item.rotation+=Math.PI/12);if(!panel.hidden)buildPanel();
  }
}};
window.addEventListener('keydown',event=>{
  if(!active)return;
  if(!bookRoot.hidden){
    if(['KeyB','Escape','ArrowLeft','ArrowRight'].includes(event.code)){
      event.preventDefault();
      if(!event.repeat){if(event.code==='ArrowLeft'||event.code==='ArrowRight')book.turn(event.code==='ArrowLeft'?-1:1);else resume();}
    }
    return;
  }
  const editing=/INPUT|SELECT|TEXTAREA/.test(event.target.tagName);
  if(editing&&!['Escape','Tab'].includes(event.code))return;
  if(event.ctrlKey){
    const shortcuts={KeyS:()=>save(),KeyD:()=>{if(build)duplicate();},KeyZ:()=>restore(undo,redo),KeyY:()=>restore(redo,undo)};
    if(shortcuts[event.code]){event.preventDefault();if(!event.repeat)shortcuts[event.code]();}return;
  }
  keys.add(event.code);
  if(actions[event.code]){event.preventDefault();if(!event.repeat)actions[event.code]();}
  if(event.code==='Space'||golf&&['ArrowLeft','ArrowRight'].includes(event.code))event.preventDefault();
});
window.addEventListener('keyup',event=>keys.delete(event.code));
window.addEventListener('blur',()=>keys.clear());
document.addEventListener('pointerlockchange',()=>{
  if(!document.pointerLockElement&&golf)golf.charge=null;
  if(!document.pointerLockElement&&active&&panel.hidden&&bookRoot.hidden&&(mode<3||golf)&&document.hasFocus())pause();
});
document.addEventListener('mousemove',event=>{
  if(!active||!panel.hidden||!bookRoot.hidden||mode>=3&&!golf)return;
  if(!document.pointerLockElement&&event.target!==renderer.domElement)return;
  if(golf){if(!golf.moving)aimYaw-=event.movementX*settings.sensitivity;return;}
  yaw-=event.movementX*settings.sensitivity;pitch=T.MathUtils.clamp(pitch+event.movementY*settings.sensitivity,-1.35,1.35);
});
renderer.domElement.addEventListener('wheel',event=>{
  if(!active)return;
  event.preventDefault();
  if(mode>=3){topZoom=T.MathUtils.clamp(topZoom+Math.sign(event.deltaY)*topZoom*.1,5,280);updateOrtho();}
  else if(mode===0)zoom=T.MathUtils.clamp(zoom+Math.sign(event.deltaY)*.45,2,12);
  else if(mode===2)camera.fov=T.MathUtils.clamp(camera.fov+Math.sign(event.deltaY)*4,30,95);
  if(mode===2)camera.updateProjectionMatrix();
},{passive:false});
$('demo').onclick=()=>enter(demo()).catch(e=>notify(e.message));
$('continue').onclick=async()=>{
  for(const key of [SAVE,SAVE+'.backup']){
    try {const saved=localStorage.getItem(key);if(saved){await enter(JSON.parse(saved));return;}}catch{}
  }
  notify('Salvarea nu a putut fi deschisă.');
};
$('continue').disabled=!localStorage.getItem(SAVE);
$('new').onclick=manual;$('import').onclick=importPanel;$('settings').onclick=keyboardSettings;
$('tutorial').onclick=()=>{openPanel('Tutorial');note('Intră în lumea demonstrativă și folosește direct mouse-ul și WASD. B deschide cartea, M deschide minimapa, iar Esc deschide meniul lateral. P deschide minigolful. Ctrl+S salvează proiectul local.');};
$('exit').onclick=()=>{if(window.realityDesktop)window.realityDesktop.close();else {openPanel('Ieșire');note('Închide fila și oprește serverul de dezvoltare.');}};
$('open-menu').onclick=pause;
function step(dt){
  if(active){
    const input=code=>keys.has(code)?1:0;
    const x=input('KeyD')-input('KeyA'),z=input('KeyW')-input('KeyS');
    const running=keys.has('ShiftLeft')||keys.has('ShiftRight');
    const speed=running?7.2:4.25, magnitude=Math.max(1,Math.hypot(x,z));
    const dx=(-Math.cos(yaw)*x+Math.sin(yaw)*z)/magnitude;
    const dz=(Math.sin(yaw)*x+Math.cos(yaw)*z)/magnitude;
    if(mode===2&&!golf&&panel.hidden&&bookRoot.hidden){
      drone.x+=dx*dt*speed*2;drone.z+=dz*dt*speed*2;
      drone.y=T.MathUtils.clamp(drone.y+(input('KeyE')-input('KeyQ'))*dt*speed*2,.4,100);
    }
    const walk=mode<2&&!golf&&panel.hidden&&bookRoot.hidden;
    if(walk&&controller.computedGrounded()&&keys.has('Space'))vertical=5.1;
    vertical=Math.max(-20,vertical-9.81*dt);
    controller.computeColliderMovement(playerBody,{x:walk?dx*dt*speed:0,y:vertical*dt,z:walk?dz*dt*speed:0},undefined,undefined,c=>!ballBody||c.parent()?.handle!==ballBody.handle);
    const p=position(),m=controller.computedMovement();
    playerBody.setTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});
    if(controller.computedGrounded()||vertical>0&&m.y<vertical*dt*.2)vertical=0;
    if(walk&&(x||z)){const heading=Math.atan2(dx,dz), turn=heading-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*18);gait+=dt*(running?16:11);player.userData.walk(gait,running?.85:.57);}
    else player.userData.walk(0,0);
    peopleTick(dt);
  }
  physics.timestep=dt;physics.step();golfTick();
}
function renderView(now,dt){
  const p=position();
  player.position.set(p.x,p.y-.86,p.z);
  player.visible=active&&!golf&&mode!==1;
  preview.visible=false;
  if(!active){
    const t=now*.000075;
    camera.position.set(25+Math.cos(t)*6,18,26+Math.sin(t)*5);camera.lookAt(-5,0,-4);
  }else if(golf){
    const b=ball.position;
    const distance=golf.moving?3.5:2.55, height=golf.moving?2.45:1.55;
    golfCamera.set(b.x-Math.sin(aimYaw)*distance,b.y+height,b.z-Math.cos(aimYaw)*distance);
    golfLook.set(b.x+Math.sin(aimYaw)*1.05,b.y-.045,b.z+Math.cos(aimYaw)*1.05);
    if(!golf.cameraReady){camera.position.copy(golfCamera);golf.cameraReady=true;}
    else camera.position.lerp(golfCamera,1-Math.exp(-9*dt));
    camera.lookAt(golfLook);
    drawGolf();
  }else if(mode>=3){
    overhead.position.set(0,85,0);overhead.up.set(0,0,-1);overhead.lookAt(0,0,0);
  }else {
    const look=next.set(Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    if(mode===2){camera.position.copy(drone);camera.lookAt(center.copy(drone).add(look));}
    else{
      center.set(p.x,p.y-.86+settings.height-.13,p.z);
      camera.position.copy(center);
      if(mode===0){
        const back=new T.Vector3(-look.x,-look.y,-look.z);
        const hit=physics.castRay(new R.Ray(center,back),zoom,true,undefined,undefined,playerBody);
        camera.position.addScaledVector(back,hit?Math.max(.15,hit.timeOfImpact-.2):zoom);
        camera.lookAt(center);
      }else camera.lookAt(camera.position.clone().add(look));
    }
  }
  const showBuild=active&&build&&panel.hidden&&bookRoot.hidden;
  if(showBuild&&placement&&(mode<3||lastBuildPointer))setPlacement(lastBuildPointer);
  if(showBuild){
    pointRay(lastBuildPointer);
    const item=targetedItem();
    const label=placementLabel()+(item?'  ·  F demontează '+item.type:'');
    if($('build-hint').textContent!==label)$('build-hint').textContent=label;
  }
  $('aim').hidden=!active||!panel.hidden||!bookRoot.hidden||!!golf||mode>=3||!(build||mode===1);
  $('build-hint').hidden=!showBuild;
  if(!$('perf').hidden){$('perf').dataset.yaw=String(yaw);$('perf').dataset.pitch=String(pitch);}
  renderer.render(scene,active&&mode>=3&&!golf?overhead:camera);
}
function drawMap(){
  const w=map.canvas.width,h=map.canvas.height,s=w*.73/Math.max(project.width,project.depth),p=position();
  const cx=w/2,cz=h/2;
  map.clearRect(0,0,w,h);map.fillStyle='#19241b';map.fillRect(0,0,w,h);
  map.strokeStyle='#b8c2a6';map.strokeRect(cx-project.width*s/2,cz-project.depth*s/2,project.width*s,project.depth*s);
  map.fillStyle='#9fac83';
  for(const o of visibleItems()){map.save();map.translate(cx+o.x*s,cz+o.z*s);map.rotate(-o.rotation);map.fillRect(-o.w*s/2,-o.d*s/2,o.w*s,o.d*s);map.restore();}
  map.save();map.translate(cx+p.x*s,cz+p.z*s);map.rotate(Math.PI-yaw);
  map.fillStyle='#ff9c5e';map.beginPath();map.moveTo(0,-11);map.lineTo(7,8);map.lineTo(0,5);map.lineTo(-7,8);map.closePath();map.fill();map.restore();
  map.font='bold 20px system-ui';map.textAlign='center';map.fillText('N',cx,27);
}
let last=performance.now(),accumulator=0,lastInfo=last,frames=0;
function frame(now){
  const dt=Math.min(.07,(now-last)/1000);last=now;accumulator+=dt;frames++;
  while(accumulator>=1/60){step(1/60);accumulator-=1/60;}
  renderView(now,dt);
  if(now-lastInfo>=350){
    drawMap();
    const ms=(now-lastInfo)/frames;
    $('perf').textContent=(1000/ms).toFixed(0)+' FPS · '+ms.toFixed(1)+' ms\n'+renderer.info.render.triangles.toLocaleString('ro-RO')+' triunghiuri · '+renderer.info.render.calls+' apeluri\n'+visibleItems().length+' obiecte · '+npcs.length+' NPC';
    lastInfo=now;frames=0;
  }
  requestAnimationFrame(frame);
}
window.addEventListener('resize',resize);
window.addEventListener('pagehide',()=>save(false));
setInterval(()=>{if(active)save(false);},20000);
makePhysics();rebuild();light();applySettings();boot.textContent='Explorează, construiește și joacă minigolf pe proprietatea demonstrativă.';
requestAnimationFrame(frame);
