import { cp, mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import electron from 'electron';
import { rcedit } from 'rcedit';

if (process.platform !== 'win32') throw Error('Distribuția portabilă se generează pe Windows.');
const source = join(electron, '..');
const destination = 'Aplicatie Windows';
const app = join(destination, 'resources', 'app');
await mkdir(app, { recursive: true });

for (const name of await import('node:fs/promises').then(fs => fs.readdir(source))) {
  if (name === 'resources' || name === 'electron.exe') continue;
  await cp(join(source,name),join(destination,name),{recursive:true,force:true});
}
for(const name of ['desktop.cjs','desktop-preload.cjs','index.html','style.css','game.mjs','world.mjs','model.mjs','construction.mjs','book.mjs','LICENSES.md','LICENSE-Three.js.txt','LICENSE-Rapier.txt','reality-builder.ico']){
  await cp(name,join(app,name),{force:true});
}
for(const name of ['three/build','three/examples/jsm','@dimforge/rapier3d-compat/rapier.mjs']){
  const target=join(app,'node_modules',name);
  await mkdir(join(target,'..'),{recursive:true});
  await cp(join('node_modules',name),target,{recursive:true,force:true});
}
await writeFile(join(app,'package.json'),JSON.stringify({
  name:'reality-builder-3d', productName:'Reality Builder 3D', version:'1.0.0', main:'desktop.cjs'
},null,2));
const executable=join(destination,'Reality Builder 3D.exe');
const staging=join(destination,'Reality Builder 3D.exe.new');
await cp(electron,staging,{force:true});
await rcedit(staging,{icon:'reality-builder.ico','product-version':'1.0.0','file-version':'1.0.0','version-string':{FileDescription:'Reality Builder 3D',ProductName:'Reality Builder 3D',OriginalFilename:'Reality Builder 3D.exe'}});
await rename(staging,executable);
console.log(executable+' ('+(await stat(executable)).size+' octeți)');