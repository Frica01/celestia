// SNOW TRACK · alpine strata + wind-carved cornices · GLSL ES 3.00
// Deterministic terrain and surface detail helpers.
float snowRidge(vec2 x){
  float broad=2.2*exp(-abs(x.x+1.4*sin(x.y*.17))*.48)
             +1.55*exp(-abs(x.x-2.5)*.62)
             +.7*exp(-abs(x.x+4.5)*.7);
  float shoulders=.28*exp(-abs(x.x+3.2*sin(x.y*.31))*.95)
                 +.18*exp(-abs(x.x-4.1)*1.1);
  float windCut=sin(x.y*1.7+x.x*.63)*.045
               +sin(x.y*.57-x.x*1.3)*.028;
  return broad+shoulders+windCut;
}
float snowMicro(vec3 p){
  float strata=sin(p.x*8.0+sin(p.z*1.7)*2.0+fbm(p*1.8)*4.0);
  float windRipple=sin(p.z*13.0+p.x*2.0)*sin(p.x*4.0);
  return strata*.012+windRipple*.006;
}
float snowCloudBand(vec3 rd,float t){
  float n=fbm(vec3(rd.xz*4.0+vec2(t*.012,-t*.006),rd.y*2.0));
  return smoothstep(.55,.79,n)*smoothstep(.02,.38,rd.y);
}
