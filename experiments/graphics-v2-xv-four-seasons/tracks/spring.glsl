// SPRING TRACK · peach blossom clusters + river shimmer · GLSL ES 3.00
// Deterministic blossom geometry and layered reflection helpers.
float springBlossoms(vec3 p,float t){
  float d=99.0;
  for(int i=0;i<9;i++){
    float k=float(i);
    vec3 tree=vec3((mod(k,3.0)-1.0)*2.7,1.9,-2.8-floor(k/3.0)*2.5);
    vec3 q=p-tree;
    // Branch forks are slender capsules, not spherical tree placeholders.
    vec3 a=vec3(0.,-.9,0.),b=vec3(.0,.2,0.);
    vec3 ba=b-a,pa=q-a;
    float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
    float trunk=length(pa-ba*h)-.045;
    float canopy=99.0;
    for(int j=0;j<5;j++){
      float ang=float(j)*1.256637+t*.012;
      vec3 petal=q-vec3(cos(ang)*.34,.58+sin(ang*2.)*.08,sin(ang)*.34);
      canopy=min(canopy,length(petal/vec3(.22,.25,.19))-1.0);
    }
    d=min(d,min(trunk,canopy));
  }
  return d;
}
float springRiverGlint(vec3 p,float t){
  float bands=sin(p.x*8.0+p.z*1.6+t*.8)*sin(p.z*3.2-t*.35);
  float moonPath=exp(-abs(p.x-.35*sin(p.z*.22)) * 2.8);
  return max(0.0,bands)*moonPath;
}
