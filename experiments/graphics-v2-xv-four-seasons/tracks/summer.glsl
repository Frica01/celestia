// SUMMER TRACK · lotus + lily pads · GLSL ES 3.00
// Deterministic SDF details. Integrate into mapWorld only when scene == 0.
float summerLotus(vec3 p,float t){
  float d=99.0;
  for(int i=0;i<7;i++){
    float k=float(i),a=k*2.399963;
    vec2 center=vec2(cos(a)*1.05,sin(a)*1.38);
    vec3 q=p-vec3(center.x,-.505,center.y);
    float radius=.25+.035*sin(k*7.1);
    float leaf=length(vec2(q.x*1.0,q.z*.88))-radius;
    leaf=max(leaf,abs(q.y)-.012);
    // Small radial notch and raised center vein make the pad legible.
    float notch=length(vec2(q.x-.19,q.z+.02))-.085;
    leaf=max(leaf,-notch);
    d=min(d,leaf);
    float vein=length(vec2(q.x,q.z))-.014;
    vein=max(vein,abs(q.y-.014)-.004);
    d=min(d,vein);
  }
  // A small open lotus, six individually readable petals.
  vec3 flower=p-vec3(-.55,-.39,.48);
  float bloom=99.0;
  for(int j=0;j<6;j++){
    float a=float(j)*1.0471976+t*.025;
    vec3 petal=flower-vec3(cos(a)*.105,.025,sin(a)*.105);
    bloom=min(bloom,length(petal/vec3(.105,.055,.052))-1.0);
  }
  float heart=length((flower-vec3(0.,.035,0.))/vec3(.055,.06,.055))-1.0;
  d=min(d,min(bloom,heart));
  return d;
}
