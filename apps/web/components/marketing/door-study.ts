// The furnishings and skyline use separate camera projections. Coordinates for
// the window reveal, lamp and book are measured on the 1122 by 1402 study plate.
export const studyRoom = `
uniform float clockTime, passage, approach, zoom, aspect;
uniform sampler2D study,horizon;

float bird(vec2 uv,vec2 centre,float phase){
  vec2 wing=(uv-centre)*vec2(.8,1.);
  float r=abs(wing.x)/.009;
  float span=.006*sin(phase)*r+.002*sin(r*3.14);
  float aa=max(fwidth(wing.y),.0008);
  return (1.-smoothstep(.0,aa,abs(wing.y-span)))*(1.-smoothstep(.4,1.,r));
}

vec3 skyline(vec2 uv){
  // Cloud drift is confined to clear sky on either side of the spire.
  float sky=smoothstep(.57,.72,uv.y)*smoothstep(.07,.15,abs(uv.x-.341));
  vec2 pos=uv+vec2(.022*sin(clockTime*.24)*sky,0.);
  vec3 c=texture(horizon,pos,-.32).rgb;
  float windows=smoothstep(.52,.78,c.r)*(1.-smoothstep(.32,.44,c.b))*(1.-smoothstep(.045,.054,abs(uv.x-.341)));
  float seed=grain(floor(uv*vec2(420.,350.)));
  c+=vec3(.105,.079,.04)*windows*smoothstep(.87,1.,sin(clockTime*.92+seed*34.));
  vec2 flight=vec2(.98-.065*mod(clockTime,19.),.72+.025*sin(clockTime*.84));
  float wings=bird(uv,flight,clockTime*8.)+
    bird(uv,flight+vec2(.038,.018),clockTime*7.7+1.)+
    bird(uv,flight+vec2(.061,-.012),clockTime*8.15+3.);
  return c*(1.-.55*wings);
}

float glazing(vec2 pixel){
  float x=pixel.x,y=pixel.y;
  float curtain=998.-.026*y;
  float shade=clamp(204.+.55*(y-526.),204.,268.);
  float lamp=mix(170.,shade,smoothstep(522.,527.,y)*(1.-smoothstep(635.,641.,y)));
  float left=mix(152.,lamp,smoothstep(507.,518.,y));
  float book=17.*max(bell(x-492.,58.),bell(x-593.,61.));
  float chair=clamp((x-908.)*.28,0.,45.);
  float sill=829.-max(book,chair);
  float edge=min(min(x-left,curtain-x),sill-y);
  return smoothstep(-1.3,1.3,edge);
}

vec3 throughDoor(vec2 p){
  // Intersect the eye ray with the aperture. The window is further behind
  // the threshold than the table, so its view shifts more on a lateral move.
  vec2 ray=(p-eye.xy)/(eye.z+.098);
  vec2 hit=eye.xy+ray*eye.z;
  vec2 lateral=eye.xy-vec2(.18,1.15);
  vec2 framing=hit-vec2(0.,1.);
  vec2 room=vec2(.5,.501)+framing*vec2(.755,.479);
  vec2 full=(hit-vec2(0.,.81))*zoom;
  vec2 closeUp=vec2(.5,.52)+full*vec2(.472,.378)/max(aspect,.8);
  room=mix(room,closeUp,passage);
  vec2 view=lateral*vec2(.755,.479);
  // A floor plane meets the foot of the desk. Depth falls toward the viewer.
  float floorDepth=clamp(room.y/.185,0.,1.);
  vec2 uv=room-view*mix(.018,.11,floorDepth);
  vec2 city=room-view*.29;
  float wide=smoothstep(.85,1.3,aspect)*passage;
  city=(city-vec2(.5,.408))*mix(vec2(.90,.96),vec2(1.04,1.22),wide)+vec2(.5,.411);
  city+=vec2(.032*(1.-approach)-.016*passage,.013*passage+.062*wide);
  // Pendulum modes of the linen, pinned to the rail.
  float hem=1.-uv.y;
  float breeze=sin(2.15*clockTime-4.*hem)+.33*sin(3.1*clockTime-9.*hem);
  float linen=smoothstep(.82,.88,uv.x)*smoothstep(.416,.46,uv.y);
  uv.x+=.028*linen*breeze*hem;
  vec3 interior=texture(study,uv,-.28).rgb;
  vec2 pixel=vec2(uv.x,1.-uv.y)*vec2(1122.,1402.);
  float windowMask=glazing(pixel);
  vec3 outside=skyline(city);
  float sunset=smoothstep(1.7,3.05,clockTime);
  float sun=bell(city.x-.714,.091)*bell(city.y-.543,.066);
  outside+=vec3(1.,.61,.22)*sun*(.04+sunset*.15);
  float stripe=uv.x+hem*.29-.035*breeze;
  float shade=.56+.44*sin(15.*stripe+1.);
  float shaft=bell(stripe-.83,.37)*smoothstep(.0,.08,.46-uv.y);
  interior*=.79+.16*sunset+.09*shade*shaft+.054*linen*breeze;
  interior+=vec3(1.,.54,.18)*shaft*sunset*(.042+.09*shade);
  vec3 c=mix(interior,outside,windowMask);
  // The door casts a moving penumbra as it clears the opening.
  float reveal=smoothstep(.18,1.98,angle);
  float shadow=smoothstep(.53-1.42*reveal,.91-1.42*reveal,p.x);
  return c*(.62+.38*shadow)*(1.-night*.065);
}
`;
