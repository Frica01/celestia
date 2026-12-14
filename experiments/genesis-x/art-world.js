// Original Yunmeng art study: fixed footprint, authored silhouette and surface detail.
export function refinedWorld(landscape=false,natural=false){
 const groups=new Map(),seed0=719;let seed=seed0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const add=(m,a,b,c,na,nb,nc,uv)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...cross);if(len<1e-9)return;const n=cross.map(x=>x/len);let q=groups.get(m);if(!q)groups.set(m,q={name:m,p:[],n:[],uv:[],indices:[]});for(const [i,p] of [a,b,c].entries()){q.indices.push(q.p.length/3);q.p.push(...p);q.n.push(...([na,nb,nc][i]||n));q.uv.push(...(uv?.[i]||(Math.abs(n[1])>.72?[p[0]*.55,p[2]*.55]:Math.abs(n[0])>Math.abs(n[2])?[p[2]*.55,p[1]*.55]:[p[0]*.55,p[1]*.55])))}};
 const quad=(m,a,b,c,d)=>{add(m,a,b,c);add(m,a,c,d)};
 const box=(m,x,y,z,w,h,d)=>{const p=[];for(const Y of [-1,1])for(const Z of [-1,1])for(const X of [-1,1])p.push([x+X*w/2,y+Y*h/2,z+Z*d/2]);for(const f of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])quad(m,...f.map(i=>p[i]))};
 const unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function limb(m,a,b,r0,r1,n=12){const dir=unit(b.map((v,i)=>v-a[i])),u=unit(cross(dir,Math.abs(dir[1])>.9?[1,0,0]:[0,1,0])),v=cross(dir,u),rings=[a,b].map((p,j)=>Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n,nn=u.map((x,k)=>x*Math.cos(t)+v[k]*Math.sin(t));return {p:p.map((x,k)=>x+nn[k]*(j?r1:r0)),nn}}));for(let i=0;i<n;i++){const j=(i+1)%n,A=rings[0][i],B=rings[0][j],C=rings[1][j],D=rings[1][i];add(m,A.p,B.p,C.p,A.nn,B.nn,C.nn,[[i/n,0],[j/n,0],[j/n,1]]);add(m,A.p,C.p,D.p,A.nn,C.nn,D.nn,[[i/n,0],[j/n,1],[i/n,1]]);add(m,a,B.p,A.p);add(m,b,D.p,C.p)}}
 function ell(m,x,y,z,rx,ry,rz,n=12,k=7,w=.0){const rings=Array.from({length:k+1},(_,j)=>Array.from({length:n},(_,i)=>{const a=j*Math.PI/k,b=i*2*Math.PI/n,s=Math.sin(a),r=1+w*s*(.55*Math.sin(3*b+2*a)+.45*Math.sin(5*b-a));const p=[x+rx*r*s*Math.cos(b),y+ry*Math.cos(a),z+rz*r*s*Math.sin(b)];return {p,nn:unit([(p[0]-x)/(rx*rx),(p[1]-y)/(ry*ry),(p[2]-z)/(rz*rz)])}}));for(let j=0;j<k;j++)for(let i=0;i<n;i++){const h=(i+1)%n,A=rings[j][i],B=rings[j+1][i],C=rings[j+1][h],D=rings[j][h];add(m,A.p,C.p,B.p,A.nn,C.nn,B.nn,[[i/n,j/k],[(i+1)/n,(j+1)/k],[i/n,(j+1)/k]]);add(m,A.p,D.p,C.p,A.nn,D.nn,C.nn,[[i/n,j/k],[(i+1)/n,j/k],[(i+1)/n,(j+1)/k]])}}
 const radius=t=>5.72+.26*Math.sin(3*t+.4)+.17*Math.sin(7*t-1);
 const edge=(t,r,y)=>[Math.cos(t)*radius(t)*r,y,Math.sin(t)*radius(t)*r];
 // Organic silhouette inside original radius 6.2, flat safe terrace interior.
 const N=72,rings=[[-1.55,.53],[-1.19,.82],[-.65,.95],[-.13,1],[.025,.99]].map(([y,r],j)=>Array.from({length:N},(_,i)=>{let a=i*2*Math.PI/N;return edge(a,r,y+(j<4?.11*Math.sin(a*9+j)+.08*Math.sin(a*13-j):0))}));
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){let k=(i+1)%N;quad('stone',rings[j][i],rings[j+1][i],rings[j+1][k],rings[j][k])}
 for(let i=0;i<N;i++){const j=(i+1)%N;add('jade',[0,.025,0],rings[4][j],rings[4][i]);add('stone',[0,-1.55,0],rings[0][i],rings[0][j])}
 // Sculpted stepped stone terrace, visible tile joints and trim.
 box('stone',0,.13,0,4.6,.26,3.5);box('ivory',0,.28,0,4.42,.08,3.34);
 for(let ix=0;ix<8;ix++)for(let iz=0;iz<6;iz++)box('ivory',-1.925+ix*.55,.333,-1.375+iz*.55,.542,.028,.542);
 for(let j=0;j<3;j++)box('stone',0,.061+j*.057,2.15-j*.24,2.35,.12+j*.114,.42);
 for(let x of [-1.48,1.48])for(let z of [-.91,.91]){
  for(const [y,r0,r1,h,m] of [[.41,.20,.20,.12,'stone'],[.50,.17,.125,.08,'gold'],[1.39,.105,.078,1.70,'ivory'],[2.26,.095,.16,.12,'gold']])limb(m,[x,y-h/2,z],[x,y+h/2,z],r0,r1,16);
  for(const dx of [-1,1])for(const dz of [-1,1])if(dx*x<0||dz*z<0){const e=[x+dx*.21,2.35,z+dz*.18];limb('wood',[x,2.04,z],e,.038,.045,6)}
 }
 // Roof: curved five-section silhouette and individual convex tile ridges.
 const profile=[[2.55,3.78,2.56],[2.66,4.05,2.78],[2.89,2.72,1.91],[3.18,1.57,1.10],[3.40,.24,.20]];
 const corners=[[-1,-1],[-1,1],[1,1],[1,-1]],rp=(side,t,j)=>{const [y,w,d]=profile[j],a=corners[side],b=corners[(side+1)%4];return [w*(a[0]+(b[0]-a[0])*t)/2,y+.15*Math.pow(Math.abs(2*t-1),3)*(w/4.05),d*(a[1]+(b[1]-a[1])*t)/2]};
 box('wood',0,2.43,0,3.32,.19,2.15);
 for(let side=0;side<4;side++){const cols=side%2?22:16;for(let i=0;i<cols;i++){let t=i/cols,s=(i+1)/cols;for(let j=0;j<4;j++){quad('roof',rp(side,t,j),rp(side,s,j),rp(side,s,j+1),rp(side,t,j+1));const a=rp(side,(i+.5)/cols,j),b=rp(side,(i+.5)/cols,j+1);a[1]+=.022;b[1]+=.022;limb('roof',a,b,.027,.016,5)}const a=rp(side,t,1),b=rp(side,s,1);limb('gold',a,b,.025,.025,5);add('wood',[0,2.53,0],rp(side,s,0),rp(side,t,0))}}
 for(let side=0;side<4;side++)for(let j=0;j<4;j++)limb('gold',rp(side,0,j),rp(side,0,j+1),.048,.025,8);
 limb('gold',[0,3.39,0],[0,3.58,0],.11,.06,16);ell('gold',0,3.61,0,.075,.10,.075,12,6);
 for(let x of [-1.15,1.15]){limb('wood',[x,2.42,.75],[x,2.19,.75],.014,.014,6);ell('gold',x,2.01,.75,.14,.19,.14,16,8);for(let j=0;j<8;j++){let a=j*Math.PI/4;limb('wood',[x+.135*Math.cos(a),1.99,.75+.135*Math.sin(a)],[x+.07*Math.cos(a),1.83,.75+.07*Math.sin(a)],.008,.008,5)}}
 for(let x of [-1.52,1.52]){box('wood',x,.73,0,.29,.12,1.18);for(let z of [-.42,.42])box('wood',x,.52,z,.14,.34,.15)}
 // Asymmetric pine silhouette, branched trunks, overlapping flattened crowns.
 for(const [x,z,h,lean] of [[-3.6,-2.7,2.7,-.45],[3.8,-2.8,3.1,.45],[-4.2,.4,2.5,-.35],[4.45,.45,2.15,.30],[-2.95,-4.15,2.2,.15],[1.85,-4.5,2.4,.3]]){
  const mid=[x+lean*.4,h*.52,z+.13],top=[x+lean,h*.93,z-.16];limb('wood',[x,.02,z],mid,.18,.105,12);limb('wood',mid,top,.105,.045,12);
  for(let j=0;j<6;j++){const a=j*2.399+rand()*.35,r=.55+rand()*.38,y=h*(.48+j*.085),end=[x+lean*.5+Math.cos(a)*r,y+.16,z+Math.sin(a)*r],root=[x+lean*.45,y-.13,z];limb('wood',root,end,.055,.018,7);
   if(!natural){for(let k=0;k<3;k++){const ang=a+(k-1)*.8;ell('pine',end[0]+Math.cos(ang)*.25,end[1]+.10+k*.045,end[2]+Math.sin(ang)*.25,.45,.14,.31,10,5,.17)}}
   else{const scale=.88+.14*Math.sin(x*2+z+j);
    for(let k=0;k<5;k++){const ang=a+(k-2)*.46,rr=.17+.075*(k%2),cy=end[1]+.09+.07*Math.sin(k*1.8+j),xx=end[0]+Math.cos(ang)*rr,zz=end[2]+Math.sin(ang)*rr;
     ell('pine',xx,cy,zz,(.26+.04*Math.sin(k+j))*scale,.095+.025*(k%2),(.19+.045*Math.cos(k*2+j))*scale,8,4,.28);
     for(let l=0;l<7;l++){const t=ang+(l-3)*.38,ux=Math.cos(t),uz=Math.sin(t),p=[xx+ux*.17*scale,cy+.025*Math.sin(l+j),zz+uz*.15*scale],q=[p[0]+ux*(.075+.025*Math.sin(l+k)),p[1]+.055+.016*Math.cos(l+j),p[2]+uz*.09];add('pine',[p[0]-uz*.018,p[1],p[2]+ux*.018],q,[p[0]+uz*.018,p[1]+.012,p[2]-ux*.018]);}
    }
   }
  }
  if(!natural)ell('pine',top[0],top[1]+.05,top[2],.41,.19,.39,14,6,.15);
  else for(let k=0;k<5;k++){const t=k*2.399+x;ell('pine',top[0]+.16*Math.cos(t),top[1]+.055+.04*Math.sin(k),top[2]+.16*Math.sin(t),.22,.105,.19,8,4,.25);}
 }
 // Path-side rock and flowering clusters, not uniform scatter.
 for(const [x,z] of [[-3.15,2.3],[3.6,1.7],[-3.8,-.9],[2.9,-3.4],[-1.9,-4.7],[4.6,-1.3]])for(let i=0;i<4;i++){let a=rand()*6.283,r=rand()*.53,rx=.15+rand()*.28;ell('stone',x+Math.cos(a)*r,.09,z+Math.sin(a)*r,rx,.13+rand()*.15,rx*.8,9,5,.24)}
 for(const [x,z] of [[-2,2.8],[2.1,2.8],[-3,1.6],[3.25,.8],[-3.2,-2.3],[2.5,-3]])for(let i=0;i<9;i++){let a=rand()*6.283,r=rand()*.48,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,h=.12+rand()*.18;limb('jade',[X,.026,Z],[X+.025,h,Z],.009,.006,5);for(let j=0;j<5;j++){let b=j*6.283/5;ell('rose',X+.025+Math.cos(b)*.045,h,Z+Math.sin(b)*.045,.047,.023,.036,6,3)}ell('gold',X+.025,h+.02,Z,.023,.016,.023,6,3)}
 for(let j=0;j<9;j++){const z=2.58+j*.30;box('stone',Math.sin(j*.15)*.18,.04,z,1.65,.07,.27)}
 // Layered distant ridges rather than isolated identical rounded mountains.
 if(!landscape){
 for(let i=0;i<15;i++){const a=i*6.283/15,r=19+rand()*21,x=Math.cos(a)*r,z=Math.sin(a)*r;const h=3.5+rand()*7,rx=2.8+rand()*3.4;const levels=7,N=22;const p=Array.from({length:levels},(_,j)=>Array.from({length:N},(_,k)=>{let t=k*6.283/N,u=j/(levels-1),rr=Math.pow(1-u,.73)*(1+.21*Math.sin(3*t+i)+.12*Math.sin(7*t+i));return [x+Math.cos(t)*rx*rr+u*u*Math.sin(i)*1.4,-2.8+h*u+.35*Math.sin(4*t+i)*Math.sin(u*Math.PI),z+Math.sin(t)*rx*.72*rr]}));for(let j=0;j<levels-1;j++)for(let k=0;k<N;k++)quad('mountain',p[j][k],p[j+1][k],p[j+1][(k+1)%N],p[j][(k+1)%N])}
 }else{
 // Same 15 centers, seeded radii and height ranges, no change to playable island.
 // Multi-peak continuous ridgelines, sampled normals rather than planar cone facets.
 for(let i=0;i<15;i++){
  const a=i*6.283/15,r=19+rand()*21,x=Math.cos(a)*r,z=Math.sin(a)*r,h=3.5+rand()*7,rx=2.8+rand()*3.4,rz=rx*.72,angle=a+Math.PI*.5,cs=Math.cos(angle),sn=Math.sin(angle),N=24,M=18;
  const peak=(u,v,cx,cy,sx,sy)=>Math.exp(-((u-cx)**2/sx+(v-cy)**2/sy));
  const shift=.15*Math.sin(i*2.1);
  const height=(u,v)=>{const edge=Math.max(0,1-u*u-v*v),ridges=.86*peak(u,v,-.36,shift,.13,.25)+.98*peak(u,v,.32,-shift,.09,.20)+.35*peak(u,v,.02,.30,.38,.09);return -2.8+h*edge**.48*ridges*(.93+.07*Math.cos(u*19+v*9+i))};
  const point=(u,v)=>[x+cs*u*rx-sn*v*rz,height(u,v),z+sn*u*rx+cs*v*rz];
  const normal=(u,v)=>{const e=.002,du=(height(u+e,v)-height(u-e,v))/(2*e*rx),dv=(height(u,v+e)-height(u,v-e))/(2*e*rz);return unit([-cs*du+sn*dv,1,-sn*du-cs*dv])};
  for(let j=0;j<M;j++)for(let k=0;k<N;k++){const u=k/N*2-1,v=j/M*2-1,U=(k+1)/N*2-1,V=(j+1)/M*2-1,A=point(u,v),B=point(u,V),C=point(U,V),D=point(U,v),na=normal(u,v),nb=normal(u,V),nc=normal(U,V),nd=normal(U,v);add('mountain',A,B,C,na,nb,nc);add('mountain',A,C,D,na,nc,nd)}
 }
 }
 box('water',0,-1.7,0,85,.02,85);
 return [...groups.values()];
}
