import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { resolve } from 'node:path';

const exe = resolve('Aplicatie Windows','Reality Builder 3D.exe');
const profile = await fs.mkdtemp(resolve('.desktop-test-'));
const port = 47833;
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));

async function run(check){
  const child=spawn(exe,['--remote-debugging-port='+port,'--user-data-dir='+profile],{stdio:'ignore'});
  let socket;
  try {
    let tab;
    for(let i=0;i<100&&!tab;i++){
      try {
        const response=await fetch('http://127.0.0.1:'+port+'/json/list');
        if(response.ok)tab=(await response.json()).find(t=>t.url==='reality-builder://app/');
      }catch{}
      if(!tab)await delay(150);
    }
    assert.ok(tab,'Fereastra executabilului este disponibilă');
    socket=new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
    let id=0;
    async function request(method,params={}){
      const request=++id;
      const response=await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error(method)),6000);
        const listener=event=>{
          const message=JSON.parse(event.data);
          if(message.id!==request)return;
          clearTimeout(timeout);socket.removeEventListener('message',listener);resolve(message);
        };
        socket.addEventListener('message',listener);
        socket.send(JSON.stringify({id:request,method,params}));
      });
      if(response.result?.exceptionDetails)throw Error(response.result.exceptionDetails.exception?.description);
      if(response.error)throw Error(response.error.message);
      return response.result;
    }
    const js=async (expression,userGesture=false)=>(await request('Runtime.evaluate',{expression,returnByValue:true,userGesture})).result.value;
    const screenshot=async path=>{
      const {data}=await request('Page.captureScreenshot',{format:'png'});
      await fs.writeFile(path,Buffer.from(data,'base64'));
    };
    const until=async expression=>{
      for(let i=0;i<120;i++){if(await js(expression))return;await delay(100);}
      throw Error(expression);
    };
    await until("document.getElementById('boot')?.textContent.includes('Explorează')");
    assert.equal(await js("typeof window.require"),'undefined');
    await check(js,until,screenshot);
    await js("setTimeout(()=>document.getElementById('exit').click(),200);true");
    const closed=await Promise.race([
      new Promise(resolve=>child.once('exit',code=>resolve(code))),
      delay(6000).then(()=>null)
    ]);
    assert.equal(closed,0,'Ieșire închide aplicația');
  } finally {
    socket?.close();if(child.exitCode===null)child.kill();
  }
}
try {
  await run(async(js,until,screenshot)=>{
    await js("document.getElementById('demo').click()",true);
    await until("document.getElementById('menu').hidden");
        await until("document.pointerLockElement===document.querySelector('main canvas')");
    await js("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS',ctrlKey:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'}))");
    const key=async code=>js("window.dispatchEvent(new KeyboardEvent('keydown',{code:"+JSON.stringify(code)+"}));window.dispatchEvent(new KeyboardEvent('keyup',{code:"+JSON.stringify(code)+"}))",true);
    const action=name=>js("Array.from(document.querySelectorAll('#panel button')).find(b=>b.textContent==="+JSON.stringify(name)+").click()",true);
    const click=()=>js("document.querySelector('main canvas').dispatchEvent(new MouseEvent('click',{bubbles:true}))",true);
    const saved=async()=>JSON.parse(await js("localStorage.getItem('rb.project.v1')"));
    const move=(x,y)=>js("document.querySelector('main canvas').dispatchEvent(new MouseEvent('mousemove',{movementX:"+x+",movementY:"+y+",bubbles:true}))");
    const {shed,slotItem}=await import('./construction.mjs');
    const sensitivity=.0024;
    async function aimAt(x,y,z){
      const p=(await saved()).position;
      const [yaw,pitch]=await js("[Number(document.getElementById('perf').dataset.yaw),Number(document.getElementById('perf').dataset.pitch)]");
      const dx=x-p[0],dz=z-p[2];
      const nextYaw=Math.atan2(dx,dz),nextPitch=Math.atan2(p[1]+1.78-y,Math.hypot(dx,dz));
      const delta=yaw-nextYaw;
      const mx=Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))/sensitivity),my=Math.round((nextPitch-pitch)/sensitivity);
      await move(mx,my);
      await delay(75);
    }
    await key('KeyB');
    await until("!document.getElementById('build-book').hidden");
    await delay(320);await screenshot('CARTE.png');
    await js("document.querySelector('[data-book=choose]').click()",true);
    await until("document.getElementById('build-book').hidden && !!document.pointerLockElement");
    await key('F3');
    await until("'yaw' in document.getElementById('perf').dataset");
    await aimAt(-3,0,4);await click();
    const anchor=(await saved()).guide;
    assert.ok(anchor,'Planul magaziei: '+await js("document.getElementById('status').textContent"));
    for(const [index,part] of shed.entries()){
      if(index===8){
        await key('Escape');await action('Cameră');await action('Third Person');
        await until("document.getElementById('panel').hidden");
      }
      const target=slotItem(anchor,part);
      await aimAt(target.x,target.y+target.h/2,target.z);
      await click();
      const mounted=(await saved()).edits.filter(o=>o.assembly===anchor.id);
      if(mounted.length!==index+1)throw Error(part.key+': '+await js("document.getElementById('status').textContent"));
    }
    const mounted=(await saved()).edits.filter(o=>o.assembly===anchor.id);
    const foundation=mounted.find(item=>item.slot==='fund-se');
    await aimAt(foundation.x,foundation.y+.09,foundation.z+.19);
    await key('KeyF');
    assert.match(await js("document.getElementById('status').textContent"),/Demontare blocată/);
    const roof=mounted.at(-1);
    await aimAt(roof.x,roof.y+.075,roof.z+roof.d*.46);
    await key('KeyF');
    assert.equal((await saved()).edits.filter(o=>o.assembly===anchor.id).length,shed.length-1,'Acoperiș demontat');
    await aimAt(roof.x,roof.y+roof.h/2,roof.z);await click();
    assert.equal((await saved()).edits.filter(o=>o.assembly===anchor.id).length,shed.length,'Acoperiș remontat');
    await delay(400);
    console.log('Magazie completă · '+await js("innerWidth+' × '+innerHeight+' · '+document.getElementById('perf').textContent"));
    console.log(await js("(()=>{const gl=document.querySelector('main canvas').getContext('webgl2');const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Renderer indisponibil';})()"));
    await key('F3');await screenshot('MAGAZIE.png');
    await key('Escape');await action('Meniu principal');
  });
  await run(async(js,until)=>{
    assert.equal(await js("document.getElementById('continue').disabled"),false);
    await js("document.getElementById('continue').click()");
    await until("document.getElementById('menu').hidden");
    assert.match(await js("document.getElementById('stats').textContent"),/Valea Stejarilor/);
    assert.equal(await js("JSON.parse(localStorage.getItem('rb.project.v1')).edits.filter(o=>o.assembly).length"),19);
    await js("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))");
    await js("Array.from(document.querySelectorAll('#panel button')).find(b=>b.textContent==='Meniu principal').click()");
  });
  console.log('Executabil Windows: pornire, lumea 3D, salvare între procese și ieșire verificate.');
} finally {
  await fs.rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:300}).catch(()=>{});
}