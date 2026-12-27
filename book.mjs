import { catalog, finishes } from './model.mjs';
import { shed, structuralTypes } from './construction.mjs';
const instructions={
  'fundație':'Așaz-o pe sol. Partea de sus primește podeaua.',
  'stâlp':'Așază-l pe podea sau fundație. Marginea superioară susține o grindă.',
  'grindă':'Îmbină grinda cu partea de sus a unui stâlp.',
  'podea':'Așaz-o pe fundație. Marginea liberă primește următorul panou.',
  'panou perete':'Așază-l pe conturul podelei între stâlpi.',
  'ușă':'Lasă o deschidere liberă și fixeaz-o la nivelul podelei.',
  'acoperiș modular':'Sprijină panoul pe grinzi sau pereți.',
  'trepte':'Așază treptele la intrare, cu capătul înalt spre podea.'
};
const parts=structuralTypes.map(type=>catalog.find(item=>item.type===type));
const extras=catalog.filter(item=>!structuralTypes.includes(item.type));
const lists={plans:[{type:'Magazie',color:'#956740'}],parts,extras};

function diagram(canvas,items){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const corners=items.map(o=>{
    const angle=o.rotation||0,c=Math.cos(angle),s=Math.sin(angle);
    return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([x,z])=>[0,1].map(top=>{
      const localX=x*o.w/2,localZ=z*o.d/2;
      const X=(o.x||0)+localX*c+localZ*s,Z=(o.z||0)-localX*s+localZ*c,Y=(o.y||0)+top*o.h;
      return [(X-Z)*.86,(X+Z)*.42-Y];
    }));
  });
  const all=corners.flat(),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const scale=Math.min(275/(maxX-minX||1),185/(maxY-minY||1));
  const project=([x,y])=>[canvas.width/2+(x-(minX+maxX)/2)*scale,canvas.height/2+(y-(minY+maxY)/2)*scale];
  const order=items.map((o,i)=>({i,depth:(o.x||0)+(o.z||0)+(o.y||0)*1.6})).sort((a,b)=>a.depth-b.depth);
  for(const {i} of order){
    for(const [index,face] of [[1,3,5,7],[3,2,4,5],[5,4,6,7]].entries()){
      ctx.beginPath();face.forEach((key,j)=>ctx[j?'lineTo':'moveTo'](...project(corners[i][key])));
      ctx.closePath();ctx.fillStyle=items.length>1?['#cba77a','#ab8057','#8d6447'][index]:items[i].color;
      ctx.fill();ctx.strokeStyle='#553e2d';ctx.lineWidth=1.6;ctx.stroke();
    }
  }
}

export function createBook(root,actions){
  let section='plans',page=0,progress=0;
  const get=id=>root.querySelector('[data-book="'+id+'"]');
  const tabs=[...root.querySelectorAll('[data-section]')];
  function draw(){
    const items=lists[section],item=items[page],plan=section==='plans';
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.section===section));
    get('title').textContent=item.type;
    get('copy').textContent=plan?'Ridică structura de la fundații la acoperiș. După alegerea terenului, jocul îți arată câte o piesă.':instructions[item.type]||'Alege finisajul și așază obiectul direct în proprietate.';
    get('sequence').hidden=!plan;
    get('material').hidden=plan;
    get('material-note').textContent=plan?shed.length+' piese · lemn și piatră':'Dimensiuni · '+item.w+' × '+item.h+' × '+item.d+' m';
    get('choose').textContent=plan?(progress?'Reia montajul':'Alege locul magaziei'):'Alege piesa';
    get('new').hidden=!plan||!progress;
    get('pages').textContent=(page+1)+' / '+items.length;
    get('prev').disabled=page===0;get('next').disabled=page===items.length-1;
    get('library').replaceChildren(...items.map((entry,index)=>{
      const option=document.createElement('button');option.type='button';option.textContent=entry.type;
      option.setAttribute('aria-pressed',String(index===page));
      option.onclick=()=>{page=index;draw();};return option;
    }));
    diagram(get('drawing'),plan?shed.filter(o=>!['perete-n','perete-e','acoperiș'].includes(o.key)):[item]);
  }
  for(const tab of tabs)tab.onclick=()=>{section=tab.dataset.section;page=0;draw();};
  function turn(delta){page=Math.max(0,Math.min(lists[section].length-1,page+delta));draw();}
  get('prev').onclick=()=>turn(-1);get('next').onclick=()=>turn(1);
  get('choose').onclick=()=>section==='plans'?actions.plan(false):actions.part(lists[section][page].type,get('finish').value);
  get('new').onclick=()=>actions.plan(true);
  get('close').onclick=actions.close;
  get('stop').onclick=actions.stop;
  get('finish').replaceChildren(...['Implicit',...Object.keys(finishes)].map(name=>new Option(name,name)));
  return {open(count){progress=count;root.hidden=false;draw();get('choose').focus();},close(){root.hidden=true;},turn};
}