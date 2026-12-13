// Original deterministic sky radiance; no downloaded textures or postprocess.
import {DataTexture,RGBAFormat,FloatType,EquirectangularReflectionMapping,LinearFilter} from 'three';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const hash=(x,y,z)=>{let n=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295};
function noise(x,y,z){let i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,y-j),w=smooth(0,1,z-k);let a=mix(hash(i,j,k),hash(i+1,j,k),u),b=mix(hash(i,j+1,k),hash(i+1,j+1,k),u),c=mix(hash(i,j,k+1),hash(i+1,j,k+1),u),d=mix(hash(i,j+1,k+1),hash(i+1,j+1,k+1),u);return mix(mix(a,b,v),mix(c,d,v),w)}
export function makeSkyRadiance(){
 const w=512,h=256,data=new Float32Array(w*h*4),len=Math.hypot(-7,12,6),sd=[-7/len,12/len,6/len];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const theta=(y+.5)*Math.PI/h,phi=(x+.5)*2*Math.PI/w;
  const dx=-Math.sin(theta)*Math.cos(phi),dy=Math.cos(theta),dz=Math.sin(theta)*Math.sin(phi),alt=Math.max(0,dy),zen=Math.pow(alt,.65),below=smooth(-.22,.04,dy);
  const d=Math.max(0,dx*sd[0]+dy*sd[1]+dz*sd[2]),glow=Math.pow(d,14)*.24,disc=Math.pow(d,1500)*3.8;
  // Directional, seamless cloud field on the sphere. Clamped to high sky,
  // soft thin wisps above broad horizon haze; no repeating 2D tile.
  const n=.60*noise(dx*5,dy*9,dz*5)+.26*noise(dx*12+7,dy*16,dz*12)+.14*noise(dx*28,dy*36,dz*28-3);
  const cloud=smooth(.48,.72,n)*smooth(.03,.18,dy)*(1-.5*smooth(.72,1,dy));
  const horizon=[.63,.76,.81],upper=[.16,.39,.62],low=[.24,.38,.44],cream=[.98,.93,.82],i=(y*w+x)*4;
  for(let k=0;k<3;k++){const air=mix(horizon[k],upper[k],zen),lit=mix(air,cream[k]*(.66+.34*n),cloud*.82);data[i+k]=mix(low[k],lit,below)+(glow+disc)*[1,.82,.52][k]*below}data[i+3]=1;
 }
 const tex=new DataTexture(data,w,h,RGBAFormat,FloatType);tex.mapping=EquirectangularReflectionMapping;tex.magFilter=LinearFilter;tex.minFilter=LinearFilter;tex.needsUpdate=true;return tex;
}
