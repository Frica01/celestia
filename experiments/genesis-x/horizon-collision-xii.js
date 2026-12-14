// Original Horizon predicates verbatim from pinned game.js; original obstacle construction.
const cz=10.5,obstacles=[];for(const x of [-1.38,1.38])for(const z of [11.42,13.02])obstacles.push([x,z,.18]);for(const [x,z] of [[-2.7,9.25],[2.75,11.6]])obstacles.push([x,z,.38]);for(const x of [-2.65,2.65])for(const z of [12.8,13.5])obstacles.push([x,z,.12]);
function onIsland(x,z){return (x/4.08)**2+((z-cz)/3.98)**2<=1&&!obstacles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r)}
function onStar(x,z){return x>=3.25&&x<=9.1&&Math.abs(z-9)<=1.24}
function onHome(x,z){return z>=3.46&&z<=7.18&&Math.abs(x)<=1.24}
function surface(x,z){if(Math.abs(x)>1.50||z<9.65||z>13.45)return 0;return z<10.15?.12:z<10.65?.24:.36}

export {onIsland,onStar,onHome,surface};
export const walkable=(x,z)=>onIsland(x,z)||onStar(x,z)||onHome(x,z);
export function move(p,vel,dx,dz,dt){const mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag}for(let t=dt;t>1e-8;){const h=Math.min(t,1/120);t-=h;const k=1-Math.exp(-(mag?22:35)*h);vel[0]+=(dx*2.7-vel[0])*k;vel[1]+=(dz*2.7-vel[1])*k;if(!mag&&Math.hypot(...vel)<.035)vel[0]=vel[1]=0;if(walkable(p[0]+vel[0]*h,p[1]))p[0]+=vel[0]*h;else vel[0]=0;if(walkable(p[0],p[1]+vel[1]*h))p[1]+=vel[1]*h;else vel[1]=0;}return p}
