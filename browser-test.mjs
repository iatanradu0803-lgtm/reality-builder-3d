import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import {resolve} from 'node:path';
const edge=process.env.REALITY_EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const port=47831, debug=47832;
const profile=await fs.mkdtemp(resolve('.edge-test-'));
const server=spawn(process.execPath,['server.mjs','--no-browser'],{env:{...process.env,REALITY_PORT:String(port)},stdio:'ignore'});
const browser=spawn(edge,['--headless=new','--disable-extensions','--no-first-run','--disable-background-networking',...(process.env.REALITY_TEST_GPU?[]:['--enable-unsafe-swiftshader','--use-angle=swiftshader']),'--remote-debugging-port='+debug,'--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let socket;
try{
  const http=async(url)=>{
    for(let i=0;i<100;i++){
      try {const response=await fetch(url);if(response.ok)return response;}catch{}
      await new Promise(r=>setTimeout(r,150));
    }
    throw Error('Endpoint indisponibil: '+url);
  };
  await http('http://127.0.0.1:'+port);
  const tabs=await (await http('http://127.0.0.1:'+debug+'/json/list')).json();
  socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  let id=0;const calls=new Map(),errors=[];
  socket.onmessage=event=>{
    const response=JSON.parse(event.data);
    if(response.method==='Runtime.exceptionThrown') errors.push(response.params.exceptionDetails.exception?.description||response.params.exceptionDetails.text);
    const callback=calls.get(response.id);
    if(callback){calls.delete(response.id);callback(response);}
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const callId=++id;
    const timeout=setTimeout(()=>{calls.delete(callId);reject(Error('Timeout '+method));},25000);
    calls.set(callId,result=>{clearTimeout(timeout);if(result.error)reject(Error(result.error.message));else resolve(result.result);});
    socket.send(JSON.stringify({id:callId,method,params}));
  });
  const js=async expression=>{
    const value=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(value.exceptionDetails)throw Error(value.exceptionDetails.exception?.description||value.exceptionDetails.text);
    return value.result.value;
  };
  const until=async(expression)=>{
    for(let i=0;i<85;i++){
      if(await js(expression))return;
      if(errors.length)throw Error(errors.join('\n'));
      await new Promise(resolve=>setTimeout(resolve,150));
    }
    throw Error('Condiție neîndeplinită: '+expression);
  };
  const click=id=>js('document.getElementById('+JSON.stringify(id)+').click()');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,screenWidth:1280,screenHeight:800,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port});
  await until("document.getElementById('boot')?.textContent.includes('Explorează')");
  assert.equal(await js("document.querySelectorAll('nav button').length"),7);
  const menuShot=await send('Page.captureScreenshot',{format:'png'});
  await fs.writeFile('MENIU.png',Buffer.from(menuShot.data,'base64'));
  await click('demo');await until("document.getElementById('menu').hidden");
  const key=(type,code,extra={})=>js('window.dispatchEvent(new KeyboardEvent('+JSON.stringify(type)+',{code:'+JSON.stringify(code)+','+Object.entries(extra).map(([k,v])=>k+':'+JSON.stringify(v)).join(',')+'}))');
  const press=async(code,extra)=>{await key('keydown',code,extra);await key('keyup',code,extra);};
  const action=name=>js("Array.from(document.querySelectorAll('#panel button')).find(b=>b.textContent==="+JSON.stringify(name)+").click()");
  const save=()=>press('KeyS',{ctrlKey:true});
  for(const name of ['First Person','Dronă','Satelit','Plan 2D','Third Person']){
    await click('open-menu');await action('Cameră');await action(name);
    await click('open-menu');await action('Cameră');
    assert.equal(await js("document.querySelector('#panel button[aria-pressed=true]').textContent"),name);
    await action('Închide');
  }
  await press('KeyM');
  assert.equal(await js("document.getElementById('map-shell').hidden"),false);
  await press('KeyM');
  assert.equal(await js("document.getElementById('map-shell').hidden"),true);
  await save();
  const position=()=>js("JSON.parse(localStorage.getItem('rb.project.v1')).position");
  const walk=async code=>{
    const before=await position();
    await key('keydown',code);await new Promise(resolve=>setTimeout(resolve,560));await key('keyup',code);
    await save();return [before,await position()];
  };
  const [beforeW,afterW]=await walk('KeyW');
  assert.ok(afterW[2]<beforeW[2]-.1,'W deplasează jucătorul înainte');
  const [beforeD,afterD]=await walk('KeyD');
  assert.ok(afterD[0]>beforeD[0]+.1,'D deplasează jucătorul spre dreapta');
  const [beforeS,afterS]=await walk('KeyS');
  assert.ok(afterS[2]>beforeS[2]+.1&&Math.abs(afterS[0]-beforeS[0])<.1,'S deplasează jucătorul înapoi');
  for(const [view,count,type] of [['Third Person',25,'perete'],['First Person',26,'bancă']]){
    await click('open-menu');await action('Cameră');await action(view);
    await press('KeyB');
    assert.equal(await js("document.getElementById('build-book').hidden"),false);
    await js("document.querySelector('[data-section=extras]').click()");
    await js("Array.from(document.querySelectorAll('[data-book=library] button')).find(b=>b.textContent==="+JSON.stringify(type)+").click()");
    await js("document.querySelector('[data-book=finish]').value='Metal';document.querySelector('[data-book=choose]').click()");
    await until("document.getElementById('build-book').hidden");
    await js("document.querySelector('main canvas').dispatchEvent(new MouseEvent('click',{clientX:644,clientY:686,bubbles:true}))");
    await until("JSON.parse(localStorage.getItem('rb.project.v1')).edits.length==="+count);
    assert.equal(await js("JSON.parse(localStorage.getItem('rb.project.v1')).edits.at(-1).finish"),'Metal');
  }
  await save();
  await click('open-menu');await action('Timp și mediu');
  await js("document.querySelector('#panel input').value=0;document.querySelector('#panel input').onchange()");
  assert.match(await js("document.getElementById('clock').textContent"),/^00:00/);
  await js("document.querySelector('#panel input').value=15;document.querySelector('#panel input').onchange()");
  await click('open-menu');await action('Minigolf și vizitatori');
  await js("document.querySelector('#panel select').value='5';document.querySelector('#panel select').onchange()");
  await js("Array.from(document.querySelectorAll('#panel button')).find(b=>b.textContent==='Joacă minigolf').click()");
  await until("!document.getElementById('golf').hidden");
  const sendMouse=(type)=>send('Input.dispatchMouseEvent',{type,x:640,y:400,button:'left',clickCount:1});


  await sendMouse('mousePressed');
  await new Promise(resolve=>setTimeout(resolve,1100));
  await sendMouse('mouseReleased');
  await until("document.getElementById('golf').textContent.includes('total 1')");
  if(process.env.REALITY_TEST_GPU)await until("document.getElementById('golf').textContent.includes('Gaura 2')");
  console.log('Rezultat prima lovitură '+JSON.stringify(await js("document.getElementById('golf').textContent+' · '+document.getElementById('status').textContent")));
  await js("document.exitPointerLock()");
  await key('keydown','F3');await key('keyup','F3');
  await until("document.getElementById('perf').textContent.includes('FPS')");
  console.log(await js("(()=>{const gl=document.querySelector('main canvas').getContext('webgl2');const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Renderer indisponibil';})()"));
  console.log('Edge MINIGOLF '+JSON.stringify(await js("document.getElementById('perf').textContent")));
  await key('keydown','F3');await key('keyup','F3');
  const shot=await send('Page.captureScreenshot',{format:'png'});
  await fs.writeFile('MINIGOLF.png',Buffer.from(shot.data,'base64'));
  await save();
  assert.equal(await js("JSON.parse(localStorage.getItem('rb.project.v1')).people"),5);
  await send('Page.reload');await until("document.getElementById('boot')?.textContent.includes('Explorează')");
  await click('continue');await until("document.getElementById('menu').hidden");
  assert.equal(await js("JSON.parse(localStorage.getItem('rb.project.v1')).edits.length"),26);
  assert.deepEqual(errors,[]);
  console.log('Edge: meniu, demo, camere, amplasare, mediu, NPC, pornire minigolf și reluare salvare verificate.');
}finally{
  socket?.close();browser.kill();server.kill();
  await new Promise(resolve=>setTimeout(resolve,700));
  await fs.rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:300}).catch(()=>{});
}