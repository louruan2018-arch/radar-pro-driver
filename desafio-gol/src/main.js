import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const assetLoader=new GLTFLoader();
const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x07150d);scene.fog=new THREE.Fog(0x07150d,24,62);
const camera=new THREE.PerspectiveCamera(49,1,.1,180);camera.position.set(7.5,7.2,20);camera.lookAt(0,1.25,-10);
scene.add(new THREE.HemisphereLight(0xc8f3d0,0x18261b,2.1));
const sun=new THREE.DirectionalLight(0xfff2d4,3.1);sun.position.set(-7,15,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const grass=[mat(0x17652e),mat(0x1b7435)],white=mat(0xe9f3e9),dark=mat(0x101b16),lime=mat(0xb5ff43,.35),skin=mat(0xb97950),shirt=mat(0xe7f0e9),keeperMat=mat(0xffa52d),glove=mat(0xf5f2dc);
const fieldW=68,fieldL=105,goalLineZ=-14,farZ=goalLineZ-58,nearZ=goalLineZ+47;
const floor=new THREE.Mesh(new THREE.PlaneGeometry(fieldW,fieldL),grass[0]);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.08,(farZ+nearZ)/2);floor.receiveShadow=true;scene.add(floor);
for(let i=0;i<14;i++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(fieldW,7.5),grass[i%2]);stripe.rotation.x=-Math.PI/2;stripe.position.set(0,-.065,farZ+3.75+i*7.5);scene.add(stripe)}
function line(points,color=0xe7f5e8,thick=.035){const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const o=new THREE.Line(g,new THREE.LineBasicMaterial({color}));scene.add(o);return o}
line([[-34,.01,nearZ],[34,.01,nearZ],[34,.01,farZ],[-34,.01,farZ],[-34,.01,nearZ]]);
line([[-34,.015,(nearZ+farZ)/2],[34,.015,(nearZ+farZ)/2]]);
const circle=new THREE.Mesh(new THREE.RingGeometry(9.05,9.15,.08,128),white);circle.rotation.x=-Math.PI/2;circle.position.set(0,.02,(nearZ+farZ)/2);scene.add(circle);
// Grande área e pequena área da baliza em escala regulamentar aproximada.
line([[-20.16,.02,goalLineZ+16.5],[20.16,.02,goalLineZ+16.5],[20.16,.02,goalLineZ],[-20.16,.02,goalLineZ],[-20.16,.02,goalLineZ+16.5]]);
line([[-9.16,.025,goalLineZ+5.5],[9.16,.025,goalLineZ+5.5],[9.16,.025,goalLineZ],[-9.16,.025,goalLineZ],[-9.16,.025,goalLineZ+5.5]]);
const spot=new THREE.Mesh(new THREE.CircleGeometry(.12,24),white);spot.rotation.x=-Math.PI/2;spot.position.set(0,.03,goalLineZ+11);scene.add(spot);
const arc=new THREE.Mesh(new THREE.RingGeometry(9.05,9.15,.08,96,Math.PI*.13,Math.PI*.74),white);arc.rotation.x=-Math.PI/2;arc.position.set(0,.025,goalLineZ+11);scene.add(arc);
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
const goalZ=-14,goalW=7.32,goalH=2.44;
box(.16,goalH,.18,white,-goalW/2,goalH/2,goalZ);box(.16,goalH,.18,white,goalW/2,goalH/2,goalZ);box(goalW+.16,.16,.18,white,0,goalH,goalZ);
const netMat=new THREE.LineBasicMaterial({color:0xb7d8c2,transparent:true,opacity:.42});
for(let i=0;i<=16;i++){let xx=-goalW/2+i*goalW/16;const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(xx,0,goalZ),new THREE.Vector3(xx,goalH,goalZ),new THREE.Vector3(xx,goalH,goalZ-2.2),new THREE.Vector3(xx,0,goalZ-2.2)]);scene.add(new THREE.Line(g,netMat))}
for(let j=0;j<=8;j++){let yy=j*goalH/8;scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-goalW/2,yy,goalZ),new THREE.Vector3(goalW/2,yy,goalZ)]),netMat));scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-goalW/2,yy,goalZ),new THREE.Vector3(-goalW/2,yy,goalZ-2.2)]),netMat));scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(goalW/2,yy,goalZ),new THREE.Vector3(goalW/2,yy,goalZ-2.2)]),netMat))}
function sphere(r,m,x,y,z){let o=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o}
function capsule(a,b,r,m){const v=new THREE.Vector3().subVectors(b,a),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),12),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;scene.add(o);return o}
function limb(root,a,b,r1,r2,m){const v=new THREE.Vector3().subVectors(b,a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,v.length(),18,1),m);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());mesh.castShadow=true;root.add(mesh);return mesh}
function person(x,z,keeper=false){
 const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
 const kit=keeper?keeperMat:shirt, shorts=mat(keeper?0x18232d:0x17251d), socks=mat(keeper?0xffd36b:0xe9eee9), boots=mat(0x10151a,.45), face=mat(0x986342), hair=mat(0x211a16), trim=mat(keeper?0x202b36:0x1a6738);
 // anatomical torso, shoulders, hips and neck
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.39,.73,8,20),kit);torso.position.set(0,2.05,0);torso.scale.set(1,.94,.68);torso.castShadow=true;root.add(torso);
 const chest=new THREE.Mesh(new THREE.SphereGeometry(.39,24,16),kit);chest.position.set(0,2.34,0);chest.scale.set(1,.62,.7);root.add(chest);
 const shortsMesh=new THREE.Mesh(new THREE.CylinderGeometry(.31,.38,.43,20),shorts);shortsMesh.position.y=1.48;shortsMesh.castShadow=true;root.add(shortsMesh);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,.22,16),face);neck.position.y=2.68;root.add(neck);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.265,28,20),face);head.position.set(0,2.91,0);head.scale.set(.88,1.12,.9);head.castShadow=true;root.add(head);
 const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.27,24,12,0,Math.PI*2,0,Math.PI*.56),hair);hairCap.position.set(0,3.01,-.015);hairCap.scale.set(.91,.8,.95);root.add(hairCap);
 // face details point toward the goal (-Z)
 for(const ex of [-.095,.095]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.022,10,8),mat(0x17120f));eye.position.set(ex,2.94,-.229);root.add(eye)}
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),face);nose.position.set(0,2.86,-.24);root.add(nose);
 // shoulders and articulated-looking arms
 for(const s of [-1,1]){
  const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),kit);shoulder.position.set(s*.39,2.39,0);root.add(shoulder);
  limb(root,new THREE.Vector3(s*.4,2.38,0),new THREE.Vector3(s*.58,1.98,-.015),.12,.105,kit);
  limb(root,new THREE.Vector3(s*.58,1.98,-.015),new THREE.Vector3(s*.64,1.68,-.08),.105,.085,keeper?keeperMat:face);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(keeper?.14:.105,16,12),keeper?glove:face);hand.position.set(s*.65,1.59,-.09);root.add(hand);
  if(keeper){const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.13,14),glove);cuff.position.set(s*.64,1.7,-.08);root.add(cuff)}
 }
 // two legs, knees, socks and football boots
 for(const s of [-1,1]){
  const hip=new THREE.Vector3(s*.19,1.42,0),knee=new THREE.Vector3(s*.22,.82,-.015),ankle=new THREE.Vector3(s*.23,.22,-.02);
  limb(root,hip,knee,.17,.125,shorts);const kneecap=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),shorts);kneecap.position.copy(knee);root.add(kneecap);
  limb(root,knee,ankle,.115,.085,socks);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.19,.14,.39),boots);boot.position.set(s*.23,.13,-.16);boot.castShadow=true;root.add(boot);
  for(let k=0;k<3;k++){const stud=new THREE.Mesh(new THREE.ConeGeometry(.025,.055,8),mat(0x252b30));stud.rotation.x=Math.PI;stud.position.set(s*.23-.055+k*.055,.035,-.08);root.add(stud)}
 }
 // shirt piping and chest number
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.045,.7,.012),trim);stripe.position.set(.18,2.08,-.265);root.add(stripe);
 const number=new THREE.Mesh(new THREE.BoxGeometry(.25,.32,.018),mat(keeper?0x1b2630:0x2b7545));number.position.set(0,2.08,-.285);root.add(number);
 root.userData={keeper,mixer:null,clips:[]};
 const assetName=keeper?'strideford-goalkeeper.glb':'strideford-footballer-a.glb';
 assetLoader.load('./assets/'+assetName,(gltf)=>{
   const model=gltf.scene;
   const bounds=new THREE.Box3().setFromObject(model);
   const size=bounds.getSize(new THREE.Vector3());
   const center=bounds.getCenter(new THREE.Vector3());
   const targetHeight=keeper?3.0:3.0;
   // Os modelos externos têm o eixo frontal invertido em relação ao campo: o atacante deve olhar para o gol.
   if(!keeper)model.rotation.y=Math.PI;
   model.scale.setScalar(targetHeight/Math.max(size.y,0.001));
   model.position.set(-center.x*model.scale.x,-bounds.min.y*model.scale.y,-center.z*model.scale.z);
   model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
   root.children.forEach(o=>o.visible=false);
   root.add(model);
   const mixer=new THREE.AnimationMixer(model);
   root.userData.mixer=mixer;
   root.userData.clips=gltf.animations||[];
   const idle=root.userData.clips.find(c=>/idle|stand|ready|wait/i.test(c.name))||root.userData.clips[0];
   if(idle){const action=mixer.clipAction(idle);action.play();root.userData.currentAction=action;}
 },undefined,(err)=>console.warn('Falha ao carregar modelo '+assetName,err));
 return root
}
const keeper=person(0,goalZ+1.3,true);keeper.scale.set(.62,.62,.62);
const striker=person(-1.8,7.5,false);striker.scale.set(.62,.62,.62);striker.rotation.y=0;
function playModel(root,pattern){
 const clips=root.userData.clips||[];
 const clip=clips.find(c=>pattern.test(c.name))||clips.find(c=>/run|kick|save|dive|cheer|jump/i.test(c.name));
 if(!clip||!root.userData.mixer)return;
 if(root.userData.currentAction)root.userData.currentAction.fadeOut(.12);
 const action=root.userData.mixer.clipAction(clip);action.reset().fadeIn(.12).play();root.userData.currentAction=action;
}
const ball=new THREE.Group();const core=new THREE.Mesh(new THREE.SphereGeometry(.11,32,24),white);core.castShadow=true;ball.add(core);for(let i=0;i<5;i++){let p=new THREE.Mesh(new THREE.SphereGeometry(.032,12,8),dark);p.position.set(Math.cos(i*1.256)*.081,Math.sin(i*1.256)*.081,.078);ball.add(p)}ball.position.set(-.4,.36,5.9);scene.add(ball);
const stadium=mat(0x101b18),stand=mat(0x26342e),seat=mat(0x34483e),metal=mat(0x82918a,.45,.65);
// Arquibancadas laterais em vários níveis, com cobertura e estrutura de estádio.
for(const side of [-1,1]){
 for(let tier=0;tier<4;tier++){
  const x=side*(37+tier*2.1),height=5.5+tier*1.15;
  const deck=box(4.2,height,104,stand,x,height*.48,(farZ+nearZ)/2);deck.rotation.z=side*.12;
  box(5.2,.45,105,seat,side*(35+tier*2.1),height,(farZ+nearZ)/2);
 }
 box(1.2,1.1,108,metal,side*44,10,(farZ+nearZ)/2);
 for(let k=0;k<5;k++){const pole=box(.22,15,.22,metal,side*43,17,farZ+8+k*20);const lamp=new THREE.SpotLight(0xf1ffe8,180,85,.8,.55,1.2);lamp.position.set(side*42,25,farZ+8+k*20);lamp.target.position.set(0,0,goalZ+8);scene.add(lamp,lamp.target)}
}
// Arquibancada atrás da baliza e atrás do cobrador, fechando o estádio.
box(78,9,5,stand,0,5.2,farZ-4);box(78,1,6,seat,0,10,farZ-4);
box(78,8,5,stand,0,4.8,nearZ+4);box(78,1,6,seat,0,9,nearZ+4);
const crowd=[];let crowdCheerUntil=0;
for(let i=0;i<520;i++){
 const zone=i%4,side=zone<2?(zone===0?-1:1):0,row=Math.floor(i/4)%6;
 const z=side===0?(zone===2?farZ-7:nearZ+7):farZ+8+((Math.floor(i/24)%12)*7.2);
 const x=side===0?(-35+(Math.floor(i/4)%18)*4.1):(side*(37+row*1.15));
 const baseY=side===0?4.4+row*.55:3.4+row*.72;
 const group=new THREE.Group();group.position.set(x,baseY,z);scene.add(group);
 const colors=[0xb5ff43,0xffffff,0x50aaff,0xffa34a,0xe85d9e,0x8c9eff,0xf4d35e,0xe6e6e6];
 const body=new THREE.Mesh(new THREE.SphereGeometry(.13,8,7),mat(colors[i%colors.length]));body.scale.set(.75,1.45,.65);body.position.y=.2;group.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.085,8,6),skin);head.position.y=.43;group.add(head);
 const armMat=mat(colors[i%colors.length]);
 for(const sign of [-1,1]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.32,6),armMat);arm.position.set(sign*.13,.35,0);arm.rotation.z=sign*(.65+Math.random()*.35);group.add(arm)}
 group.userData={baseY,phase:Math.random()*Math.PI*2,side};
 crowd.push(group);
}
let goals=0,level=1,record=+(localStorage.getItem('dg_record')||0),dir='center',power=70,busy=false,boost={aim:0,keeper:0,super:0};document.querySelector('#record').textContent=record;
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(canvas);resize();
const clock=new THREE.Clock();function render(){requestAnimationFrame(render);const delta=clock.getDelta(),t=clock.elapsedTime;if(keeper.userData.mixer)keeper.userData.mixer.update(delta);if(striker.userData.mixer)striker.userData.mixer.update(delta);if(!busy){ball.rotation.x+=.003;ball.rotation.z+=.004;keeper.position.x=Math.sin(t*.65)*.16}crowd.forEach((fan,i)=>{const p=fan.userData.phase,cheer=t<crowdCheerUntil?1.9:1;fan.position.y=fan.userData.baseY+Math.abs(Math.sin(t*5.2*cheer+p))*(.19*cheer);fan.rotation.z=Math.sin(t*4.4*cheer+p)*(.11*cheer)});renderer.render(scene,camera)}render();
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{if(busy)return;dir=b.dataset.dir;document.querySelectorAll('[data-dir]').forEach(z=>z.classList.toggle('sel',z===b));document.querySelector('#direction').textContent=dir==='left'?'ESQUERDA':dir==='right'?'DIREITA':'CENTRO'});
document.querySelector('#power').oninput=e=>{power=+e.target.value;document.querySelector('#powerVal').textContent=power+'%'};
function announce(t){const m=document.querySelector('#message');m.textContent=t;m.classList.add('show');setTimeout(()=>m.classList.remove('show'),1200)}
function shoot(){
 if(busy)return;
 busy=true;
 const targetX=(dir==='left'?-2.65:dir==='right'?2.65:0)+(Math.random()-.5)*(1.8-boost.aim*1.2);
 const targetY=.72+(power/100)*1.48;
 const targetZ=goalZ-.85;
 const difficulty=Math.min(.88,.24+(level-1)*.075)-boost.keeper*.16;
 const keeperReads=Math.random()<difficulty;
 const keeperTargetX=keeperReads?THREE.MathUtils.clamp(targetX,-2.45,2.45):(Math.random()<.5?-2.25:2.25);
 const keeperSide=keeperTargetX<0?-1:1;
 const keeperReachX=keeperTargetX;
 const insideFrame=Math.abs(targetX)<goalW/2-.35&&targetY>.38&&targetY<goalH-.2;
 const save=insideFrame&&keeperReads&&Math.abs(targetX-keeperReachX)<1.45&&targetY<2.2;
 const playerStart=striker.position.clone(),keeperStart=keeper.position.clone(),ballStart=ball.position.clone();
 const started=performance.now(),approachMs=330,flightMs=920;
 playModel(striker,/run|jog|walk|approach/i);
 playModel(keeper,/idle|ready|stand|wait/i);
 let kickStarted=false,diveStarted=false;
 function frame(now){
  const elapsed=now-started;
  if(elapsed<approachMs){
   const p=elapsed/approachMs,e=p*p*(3-2*p);
   striker.position.z=THREE.MathUtils.lerp(playerStart.z,playerStart.z-.9,e);
   striker.rotation.x=-.09*Math.sin(Math.PI*p);
   ball.position.x=THREE.MathUtils.lerp(ballStart.x,-.18,e);
   ball.position.z=THREE.MathUtils.lerp(ballStart.z,playerStart.z-.95,e);
   requestAnimationFrame(frame);return;
  }
  const p=Math.min(1,(elapsed-approachMs)/flightMs),e=p*p*(3-2*p);
  if(!kickStarted&&p>=.015){kickStarted=true;playModel(striker,/kick|shoot|strike/i)}
  if(!diveStarted&&p>=.025){diveStarted=true;playModel(keeper,save?/dive|save|jump|catch/i:/ready|idle|stand/i)}
  const arc=Math.sin(Math.PI*p)*(.28+power/100*.28);
  ball.position.set(THREE.MathUtils.lerp(-.18,targetX,e),THREE.MathUtils.lerp(.38,targetY,e)+arc,THREE.MathUtils.lerp(playerStart.z-.95,targetZ,e));
  ball.rotation.x+=.24;ball.rotation.z+=.19;
  const dive=save?Math.sin(Math.PI*Math.min(1,p*1.12)):Math.sin(Math.PI*p)*.55;
  keeper.position.x=keeperStart.x+keeperReachX*e;
  keeper.position.y=(save?1.12:0.42)*dive;
  keeper.rotation.z=keeperSide*.82*dive;
  keeper.rotation.x=-.18*dive;
  striker.rotation.x=.08*Math.sin(Math.PI*p);
  if(p<1){requestAnimationFrame(frame);return;}
  const scored=!save;
  busy=false;
  if(scored){
   goals++;crowdCheerUntil=clock.elapsedTime+3.2;announce(boost.super?'💥 SUPER GOL!':'⚽ GOOOOOL!');
   if(goals%3===0)level++;
   if(goals>record){record=goals;localStorage.setItem('dg_record',record)}
  }else announce('🧤 DEFENDEU!');
  document.querySelector('#goals').textContent=goals;
  document.querySelector('#level').textContent=level;
  document.querySelector('#record').textContent=record;
  boost={aim:0,keeper:0,super:0};
  setTimeout(()=>{
   ball.position.set(-.4,.36,5.9);ball.rotation.set(0,0,0);
   striker.position.set(-1.8,0,7.5);striker.rotation.set(0,-.18,0);
   keeper.position.set(0,0,goalZ+1.3);keeper.rotation.set(0,0,0);
   playModel(striker,/idle|stand|ready/i);playModel(keeper,/idle|stand|ready/i);
  },650);
 }
 requestAnimationFrame(frame);
}
document.querySelector('#shoot').onclick=shoot;
[['rose','aim','Precisão aumentada 🌹'],['heart','aim','Força reforçada ❤️'],['glasses','keeper','Goleiro enfraquecido 🕶️'],['lion','super','SUPERCHUTE ativado 🦁']].forEach(([id,k,msg])=>document.querySelector('#'+id).onclick=()=>{boost[k]=1;document.querySelector('#toast').textContent=msg});
