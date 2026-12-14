import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
import {build} from 'esbuild';
import crypto from 'node:crypto';
const root=process.cwd(),out='art-reset-x-tree-output';
fs.mkdirSync(out,{recursive:true});
const entry=`
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
r.setSize(512,512);r.setPixelRatio(1);r.setClearColor(0,0);
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;
document.body.appendChild(r.domElement);
const scene=new T.Scene(),g=(await new GLTFLoader().loadAsync('/tree-source/source.gltf')).scene;
scene.add(g);
const b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
const radius=Math.max(size.x,size.y,size.z)*0.59;
const camera=new T.OrthographicCamera(-radius,radius,radius,-radius,.01,radius*12);
scene.add(new T.HemisphereLight(0xffffff,0x889060,2.3));
const light=new T.DirectionalLight(0xfff1dc,2.5);light.position.set(4,8,5);scene.add(light);
window.bake=(angle)=>{camera.position.copy(center).add(new T.Vector3(Math.sin(angle)*radius*4,0,Math.cos(angle)*radius*4));camera.lookAt(center);r.render(scene,camera);return {data:r.domElement.toDataURL('image/png'),bounds:size.toArray(),center:center.toArray(),span:radius*2,triangles:r.info.render.triangles}};
window.ready=true;
`;
const bundle=await build({stdin:{contents:entry,resolveDir:root,loader:'js'},bundle:true,write:false,format:'esm',target:'es2022'});
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  if(u.pathname==='/'){res.setHeader('Content-Type','text/html');res.end('<body style="margin:0"><script type="module" src="/bake.js"></script>');return;}
  if(u.pathname==='/bake.js'){res.setHeader('Content-Type','text/javascript');res.end(bundle.outputFiles[0].contents);return;}
  const p=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(!p.startsWith(path.join(root,'tree-source')+path.sep)){res.writeHead(403);res.end();return;}
  if(!fs.existsSync(p)){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',p.endsWith('.jpg')?'image/jpeg':p.endsWith('.gltf')?'model/gltf+json':'application/octet-stream');
  fs.createReadStream(p).pipe(res);
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let browser;
try {
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:512,height:512}});
 page.on('pageerror',e=>console.error(e));
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.waitForFunction(()=>window.ready===true,{},{timeout:120000});
 const views=[];
 for(let i=0;i<4;i++){
  const angle=i*Math.PI/4;
  const row=await page.evaluate(a=>window.bake(a),angle);
  const raw=Buffer.from(row.data.split(',')[1],'base64');
  fs.writeFileSync(out+'/view-'+i+'.png',raw);
  views.push({angle,bytes:raw.length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),bounds:row.bounds,center:row.center,span:row.span,sourceTriangles:row.triangles});
 }
 fs.writeFileSync(out+'/views.json',JSON.stringify(views,null,2));
} finally {if(browser)await browser.close();server.close();}
