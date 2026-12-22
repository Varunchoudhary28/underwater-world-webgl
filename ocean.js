const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(52,1,.1,100),R=new T.WebGLRenderer({antialias:true}),canvas=R.domElement
document.body.append(canvas)
R.setPixelRatio(Math.min(devicePixelRatio,1.6))
onresize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};onresize()
S.fog=new T.FogExp2(0x025383,.056)
const sun=new T.DirectionalLight(0xfff7df,2.25)
sun.position.set(6,15,5);S.add(sun,new T.HemisphereLight(0xbcffff,0x7087bd,1.85))
let seed=348,t=0
const rand=()=> (seed=seed*16807%2147483647)/2147483647,r=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)],sin=Math.sin,cos=Math.cos,pi=Math.PI,V=T.Vector3,time={value:0}
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const ball=new T.SphereGeometry(1,20,14),stone=new T.DodecahedronGeometry(1,0),mats={}
function mesh(p,g,c,x,y,z,a=1,b=a,d=a){let o=add(p,new T.Mesh(g,c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c})),x,y,z);o.scale.set(a,b,d);return o}
const sky=mesh(S,new T.SphereGeometry(65,40,24),new T.ShaderMaterial({side:T.BackSide,uniforms:{t:time},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float t;
void main(){vec3 d=normalize(v);float h=smoothstep(-.24,.56,d.y);
vec3 col=mix(vec3(.006,.15,.34),vec3(.02,.76,.84),h);
float x=(d.x-.34)/(1.03-d.y);float a=x*34.+sin(x*17.+t*.23);
float ray=pow(.5+.5*sin(a),4.)+.5*pow(.5+.5*cos(x*112.+t*.4),5.);
col+=vec3(.41,.9,1.)*(.26*ray+.46*exp(-6.*abs(x)))*h;
gl_FragColor=vec4(col,1.);}`}))
const sand=new T.MeshStandardMaterial({color:0x87c1bf})
sand.onBeforeCompile=s=>{s.uniforms.t=time;s.fragmentShader='uniform float t;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec2 p=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz*3.;
for(int i=1;i<4;i++)p+=sin(p.yx*1.3+t*.46+float(i));
diffuseColor.rgb*=.78+.34*pow(1.-abs(sin(p.x)+cos(p.y))*.5,7.);`)}
mesh(S,new T.PlaneGeometry(100,100),sand).rotation.x=-pi/2
const batches=new Map(),dummy=new T.Object3D()
function piece(g,c,x,y,z,a,b,d){dummy.position.set(x,y,z);dummy.scale.set(a,b,d);dummy.rotation.set(0,0,0);return ()=>{dummy.updateMatrix();if(!batches.has(g))batches.set(g,[]);batches.get(g).push([dummy.matrix.clone(),new T.Color(c)])}}
const stem=new T.CylinderGeometry(.68,1,1,7),bud=new T.SphereGeometry(1,7,5)
function branch(p,angle,L,w,n,c){
let v=new V(sin(angle)*L,cos(angle)*L,r(-.32,.32)*L),q=p.clone().add(v),m=p.clone().lerp(q,.5)
let save=piece(stem,c,...m,w,v.length(),w);dummy.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());save()
piece(bud,c,...q,w*.78,w*.85,w*.78)()
if(n)for(let sign of [-1,1])branch(q,angle*.64+sign*r(.24,.98),L*r(.59,.86),w*.74,n-1,c)}
let shade=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.0,.13,.24,.58*pow(max(0.,1.-length(u-.5)*2.),1.6));}'})
const weed=[]
function reef(x,z,k){
mesh(S,new T.PlaneGeometry(1,1),shade,x-.3,.012,z,7*k,5*k,1).rotation.x=-pi/2
for(let j=0;j<12;j++){let a=r(.24,1)*k,save=piece(stone,pick([0x314b68,0x43637b,0x294565,0x557988]),x+r(-1,1)*k,.08,z+r(-.7,.7)*k,a,a*r(.55,1.1),a*.87);dummy.rotation.set(rand(),rand(),rand());save()}
branch(new V(x,.42*k,z),r(-.35,.35),k*.62,.136*k,4,pick([0xff476d,0xff7741,0xff459e,0xffb131,0xbd69ff]))
for(let j=0;j<9;j++){let a=r(.13,.44)*k,save=piece(bud,j%2?0xed609b:0xff9175,x+.68*k,.28*k+j*.073*k,z+.64*k,a,.085*k,a);dummy.rotation.z=r(-.45,.45);save()}
let group=add(S,new T.Group(),x-k*.88,0,z+.22)
weed.push(group)
for(let j=0;j<8;j++){let g=new T.PlaneGeometry(1,1,1,10),pos=g.attributes.position,h=r(.9,2.8)*k
for(let i=0;i<pos.count;i++){let u=pos.getY(i)+.5;pos.setXYZ(i,pos.getX(i)*.24*k*sin(pi*u)**.6+.12*sin(7*u+j)*k,u*h,0)}
let o=mesh(group,g,pick([0x00c695,0x18a787,0x73d65e,0x009899]),r(-.23,.23),0,r(-.36,.36));o.material.side=T.DoubleSide;o.rotation.z=r(-.52,.52);o.rotation.y=r(-1,1)}
}
for(let a of [[-4,3,1.38],[4.3,3.4,1.55],[-2.6,4.7,.68],[2.4,5,.75],[-5,-1,1.8],[5,-2,1.9],[-2,-4,1],[2,-6,1.35]])reef(...a)
for(let i=0;i<38;i++){let a=i*2.4,l=r(9,21);reef(l*sin(a),l*cos(a),r(.7,2.4))}
for(let i=0;i<350;i++){let a=r(.04,.32);piece(stone,0x548691,r(-14,14),0,r(-14,14),a,.52*a,a)()}
for(let [g,list] of batches){let o=add(S,new T.InstancedMesh(g,new T.MeshStandardMaterial(),list.length));list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})}
const fish=[]
for(let i=0;i<45;i++){
let f=add(S,new T.Group()),type=i%4,[c,b]=[[0xff6814,0xfff9e6],[0xffcc09,0x212440],[0x1960ff,0xffeb22],[0xff5582,0xffad42]][type],h=[.32,.44,.31,.27][type]
let body=mesh(f,ball,c,0,0,0,.69,h,.22)
let tail=add(f,new T.Group(),-.56)
for(let s of [-1,1]){
mesh(tail,ball,b,-.19,s*.106,0,.26,.099,.045).rotation.z=-s*.64
mesh(f,ball,c,-.1,s*h*.83,0,.34,.118,.055).rotation.z=-s*.32
mesh(f,ball,0xffffff,.43,.065,s*.154,.085)
mesh(f,ball,0x07112b,.445,.069,s*.19,.059)
mesh(f,ball,b,-.11,-.06,s*.195,.19,.085,.048).rotation.z=.4}
if(type<2)for(let x of [-.39,-.065,.26]){
let g=new T.SphereGeometry(1,24,8,0,2*pi,Math.acos(x+.088),Math.acos(x-.088)-Math.acos(x+.088))
mesh(f,g,b,0,0,0,h*1.02,.697,.224).rotation.z=-pi/2}
let scale=i<7?r(.74,1.14):r(.27,.62);f.scale.setScalar(scale)
let phase=i<7?[-.29,.36,.06,-.54,.6,-.1,.16][i]:r(0,6.28),speed=r(.095,.21)*(i%2?1:-1),y=i<7?[3.5,2.65,4.47,2.3,4.8,1.65,3.17][i]:r(1.8,7),z=i<7?r(-1.7,2):r(-13,-3)
fish.push(()=>{let a=phase+t*speed;f.position.set(7*sin(a),y+.24*sin(a*4+i),z+2*(cos(a)-1));f.rotation.y=Math.atan2(2*sin(a)*speed,7*cos(a)*speed)+.09*sin(6*t+i);f.rotation.z=.09*cos(a*4+i);tail.rotation.y=.65*sin(7*t+i)})}
const bubbles=[],glass=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;void main(){vec3 v=normalize(n);gl_FragColor=vec4(.74,.99,1.,.035+.7*pow(1.-abs(v.z),2.)+.86*smoothstep(.958,1.,dot(v,normalize(vec3(-.5,.62,.6)))));}'})
for(let i=0;i<165;i++){let x=[-3.3,3.6,-1.5,5,-6,1.8][i%6]+r(-.25,.25),z=[3,2,-3,-4,-5,-7][i%6]+rand(),a=r(0,11),v=r(.36,.94),o=mesh(S,ball,glass,x,0,z,r(.026,.113));bubbles.push(()=>{o.position.y=(a+t*v)%11;o.position.x=x+.19*sin(i+t)})}
let dust=add(S,new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(Array.from({length:6000},()=>r(-16,16)),3)),new T.PointsMaterial({size:.025,color:0xbaffff,transparent:true,opacity:.53})))
let yaw=0,pitch=.155,dist=11,run=true,last=performance.now()
function frame(now){
if(run)t+=Math.min(.06,(now-last)/1000);last=now;time.value=t
fish.forEach(fn=>fn());bubbles.forEach(fn=>fn());weed.forEach((o,i)=>o.rotation.z=.105*sin(t*1.25+i));dust.position.y=sin(t*.26)
C.position.set(dist*sin(yaw)*cos(pitch),Math.max(.85,3+dist*sin(pitch)),dist*cos(yaw)*cos(pitch));C.lookAt(0,3,0);sky.position.copy(C.position)
R.render(S,C);requestAnimationFrame(frame)}
const $=id=>document.getElementById(id)
function label(){$('play').innerHTML='<svg viewBox="0 0 16 16"><path d="'+(run?'M4 3h2v10H4zM10 3h2v10h-2z':'M4 2l9 6-9 6z')+'"/></svg>'+(run?'Pause':'Resume')}
label();$('play').onclick=()=>{run=!run;label()}
const zoom=k=>dist=Math.min(19,Math.max(2,dist*k))
$('plus').onclick=()=>zoom(.84);$('out').onclick=()=>zoom(1/.84)
$('reset').onclick=()=>{yaw=0;pitch=.155;dist=11}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
canvas.onwheel=e=>zoom(Math.exp(e.deltaY*.001))
let pts=new Map(),gap=()=>{let [a,b]=pts.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
canvas.onpointerup=canvas.onpointercancel=e=>pts.delete(e.pointerId)
canvas.onpointermove=e=>{let p=pts.get(e.pointerId);if(!p)return;let d=pts.size===2?gap():0;pts.set(e.pointerId,e);if(d)zoom(d/gap());else{yaw-=(e.x-p.x)*.006;pitch=Math.max(-.19,Math.min(1.25,pitch+(e.y-p.y)*.005))}}
requestAnimationFrame(frame)