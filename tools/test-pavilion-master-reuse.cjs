'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const roof=s=>{const i=s.indexOf('function pavilionRoof(B,scene,name,x,z,profile){'),j=s.indexOf('\n}',i);assert(i>=0&&j>i);return s.slice(i,j+2)};
const home=fs.readFileSync('game.js','utf8'),autumn=fs.readFileSync('autumn/world.js','utf8');assert.equal(roof(home),roof(autumn));assert(home.includes('[[2.65,3.78,2.56],[2.76,4.05,2.78],[2.99,2.72,1.91],[3.28,1.57,1.10],[3.50,.24,.20]]'));assert(autumn.includes('[[2.65,3.78,2.56],[2.76,4.05,2.78],[2.99,2.72,1.91],[3.28,1.57,1.10],[3.50,.24,.20]].map'));console.log(JSON.stringify({result:'pass',roofSHA:crypto.createHash('sha256').update(roof(home)).digest('hex'),profile:'HORIZON five levels',runtimeChanged:false}));
