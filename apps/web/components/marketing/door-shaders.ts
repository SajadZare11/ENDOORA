import { studyRoom } from "./door-study";

export const vertexShader = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float surface;
layout(location=3) in float moving;
uniform vec3 eye;
uniform float angle, aspect, zoom;
uniform float passage;
uniform bool mirror;
out vec3 localPos, world, worldNormal;
flat out int material;

void main(){
  localPos = position;
  material = int(surface);
  vec3 p=position;
  vec3 n=normalize(normal);
  if(moving>0.5){
    mat2 hinge=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    p.xz=hinge*(p.xz+vec2(.555,0.))+vec2(-.555,.038);
    n.xz=hinge*n.xz;
  }
  world=p;
  worldNormal=n;
  if(mirror) p.y=-p.y;
  // Off-axis perspective preserves verticals as the camera moves past the jamb.
  float d=eye.z-p.z;
  vec2 shift=vec2(.34*smoothstep(.15,2.06,angle)*(1.-passage),-.81);
  vec2 screen=(p.xy-eye.xy)*eye.z+(eye.xy+shift)*d;
  gl_Position=vec4(screen*zoom*vec2(1./aspect,1.),d-2.,d);
}`;

export const fragmentShader = `#version 300 es
precision highp float;
in vec3 localPos,world,worldNormal;
flat in int material;
uniform vec3 eye, accent;
uniform float angle, night;
uniform bool mirror;
out vec4 fragColor;

float grain(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}
float bell(float x,float width){return exp(-x*x/(width*width));}

${studyRoom}

// Strip softboxes and a warm, low key light reflected in the brushed metal.
vec3 studio(vec3 r){
  float u=r.x+.27*r.y;
  float v=r.y-.26*r.z;
  float key=bell(u+.45,.15)+.85*bell(u-.26,.055)+.62*bell(v-.5,.2);
  float strip=bell(u-.76,.035)+bell(v+.19,.065);
  return vec3(.24,.26,.33)+key*vec3(.95,1.,1.12)+strip*vec3(1.45,1.14,.91);
}
vec4 floorLight(){
  vec2 p=world.xz;
  vec2 axis=vec2(cos(angle),sin(angle));
  vec2 hinge=p-vec2(-.555,.038);
  float under=length(hinge-axis*clamp(dot(axis,hinge),0.,1.106));
  float contact=length(vec2(max(0.,abs(p.x)-.61),p.y));
  float shade=.56*exp(-contact*15.)+.48*exp(-under*18.)+.31*exp(-under*4.);
  float opening=smoothstep(.08,1.55,angle);
  float beam=p.x+.23*p.y;
  float spill=smoothstep(.56-opening*1.12-.065,.56-opening*1.12+.05,beam)*(1.-smoothstep(.49,.61,beam));
  float light=spill*opening*(.26+.74*bell(beam-.21,.19))*bell(p.y,1.48)*(.55+.45*smoothstep(1.7,3.,clockTime));
  float fade=(1.-smoothstep(1.12,1.87,abs(p.x)))*(1.-smoothstep(1.,1.95,p.y))*smoothstep(-.55,-.12,p.y);
  return vec4(mix(vec3(.035,.075,.15),vec3(1.,.64,.28),sqrt(light)),min(.9,shade+light*.71)*fade);
}
void main(){
  if(material==6){fragColor=floorLight();return;}
  vec3 p=localPos;
  vec3 N=normalize(worldNormal);
  vec3 V=normalize(eye-world);
  vec3 R=reflect(-V,N);
  float noise=grain(gl_FragCoord.xy);
  vec3 col;
  if(material==0){
    // The blurred reflection only needs the warm colours at the foot of the desk.
    col=mirror?textureLod(study,vec2(.5+.75*p.x,.5*p.y),4.).rgb:throughDoor(p.xy);
  }else if(material==2){
    col=mirror?vec3(.84,.69,.48):accent;
  }else{
    vec3 env=studio(R);
    float fresnel=pow(1.-abs(dot(N,V)),4.);
    float key=clamp(dot(N,normalize(vec3(.65,.58,.52))),0.,1.);
    float brush=grain(vec2(floor(p.x*145.),floor(p.y*1600.)));
    float x=p.x,y=p.y;
    if(material==3){
      // Matte midnight lacquer with a soft reflection of the warm room.
      float rib=abs(x);
      float sheen=bell(x+.35*(y-1.)+R.x*.26,.31);
      float ao=smoothstep(.0,.062,min(.524-rib,min(y-.039,1.969-y)));
      float pull=bell(x-.397,.021)*smoothstep(.64,.69,y)*(1.-smoothstep(1.24,1.29,y));
      float mounts=bell(x-.425,.034)*(bell(y-.79,.021)+bell(y-1.19,.021));
      col=mix(vec3(.016,.043,.094),vec3(.065,.17,.312),.17+.47*y*.5+.2*key);
      col+=vec3(.08,.14,.21)*(sheen*.56+fresnel*.87);
      col+=vec3(.23,.18,.12)*bell(x+.51,.05)*(.45+.55*key);
      col*=mix(.55,1.,ao);
      if(p.z>0.) col*=(1.-.64*pull)*(1.-.7*mounts);
      else col+=vec3(1.,.48,.21)*bell(y-1.10,.57)*(.035+.22*bell(x+.49,.122))*smoothstep(.65,1.9,angle);
      col+=noise*.018;
    }else if(material==4 || material==7){
      vec3 gold=vec3(1.,.813,.555);
      col=gold*(.27+.54*env+.22*key+.05*brush)+.14*fresnel;
      if(material==7){
        col=gold*(.89+.14*sin(y*25.+x*14.)+.17*brush)+vec3(.09,.08,.07);
        col+=vec3(.48,.54,.63)*bell(x+.35*(y-1.10)+.21-.84*clockTime,.048);
        if(distance(vec2(-sign(p.z)*x,y),vec2(.038,1.093))<.008)col=vec3(.045,.1,.17);
      }
    }else{
      col=vec3(.043,.079,.13)+env*vec3(.062,.084,.109)+.08*key+.035*brush;
      if(material==1){
        float occlusion=clamp(1.+6.*p.z,.35,1.);
        col*=occlusion;
        col+=vec3(.45,.255,.11)*bell(p.z+.093,.03);
      }
    }
    col*=1.-night*.1;
  }
  if(mirror){
    float fade=exp(-world.y*7.3);
    fragColor=vec4(col,fade*mix(.24,.43,night));
  }else{
    fragColor=vec4(col,1.);
  }
}`;
