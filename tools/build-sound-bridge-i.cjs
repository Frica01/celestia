'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=(n,f)=>{const s=fs.readFileSync(n,'utf8'),lines=s.split('\n').filter(x=>x.startsWith('function '+f+'('));assert.equal(lines.length,1,n);return {code:lines[0],sha256:crypto.createHash('sha256').update(s).digest('hex')}};
const rain=read('jiangnan/world.js','rainBuffer'),sea=read('moonsea/world.js','noiseBuffer');
fs.writeFileSync('lab/sound-bridge/pcm.mjs','let rainStats,surfRms,surfPeak,splashRms,splashPeak;\n'+rain.code+'\n'+sea.code+'\nexport {rainBuffer,noiseBuffer};\n');
fs.writeFileSync('lab/sound-bridge/source-manifest.json',JSON.stringify({jiangnan:rain.sha256,moonsea:sea.sha256},null,2));