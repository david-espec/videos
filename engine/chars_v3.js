// Channel characters v3 — more realistic stylized teens (5.5-head proportions), organic shapes.
import * as THREE from 'three';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:o.r??.6,metalness:o.m??0,emissive:o.e??'#000',emissiveIntensity:o.ei??1,transparent:o.t??false,opacity:o.o??1,side:o.side??THREE.FrontSide});
export function mesh(geo,mat,parent,pos,cast=true){const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;if(pos)m.position.copy(pos);if(parent)parent.add(m);return m;}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData={c,g};return t;}
export function rbox(w,h,d,r,seg=4){const s=new THREE.Shape();const x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r*.999,bevelSegments:seg,curveSegments:seg});
  g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();return g;}
function rng(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}
const SKIN='#c98d66',HAIR='#3d2314',BROW='#24140b',LIP='#a0584a';
const skinMat=()=>new THREE.MeshPhysicalMaterial({color:SKIN,roughness:.5,sheen:.6,sheenColor:new THREE.Color('#ffb48a'),sheenRoughness:.6,clearcoat:.06,clearcoatRoughness:.6});
const cloth=(c,r=.92)=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,sheen:.8,sheenColor:new THREE.Color(c).offsetHSL(0,0,.15),sheenRoughness:.8});
function lathe(points,seg=40){return new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),seg);}
function limb(r1,r2,len,mat,parent,y0=0){const m=mesh(new THREE.CylinderGeometry(r1,r2,len,24,1,true),mat,parent,V(0,y0-len/2,0));
  mesh(new THREE.SphereGeometry(r2,20,14),mat,parent,V(0,y0-len,0));return m;}
function decal(text,fg,w,h,font){return canvasTex(w,h,(g)=>{g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+4);});}

export function makeTeen(kind){
  const cfg={
    coder:{top:'#151518',sleeve:'short',glasses:true,watch:true,chest:'</>',bw:1,arm:1,seed:11,fit:'tee'},
    hoodie:{top:'#121214',sleeve:'long',hood:true,chest:'mark',bw:1.05,arm:1.08,seed:23,fit:'hoodie'},
    faith:{top:'#e9e2d4',sleeve:'long',hood:true,cross:true,bw:1.05,arm:1.08,seed:37,fit:'hoodie'},
    muscle:{top:'#111113',sleeve:'tank',watch:true,chest:'wing',bw:1.2,arm:1.5,seed:53,fit:'tank'},
    phones:{top:'#121214',sleeve:'long',hood:true,headphones:true,bw:1.05,arm:1.08,seed:71,fit:'hoodie'},
  }[kind];
  const R=rng(cfg.seed);const skin=skinMat(),top=cloth(cfg.top),pants=cloth('#1b1c22'),shoe=std('#f1f1ef',{r:.55}),sole=std('#d9d9d6',{r:.7});
  const g=new THREE.Group();const P={kind,g};
  const pelvis=new THREE.Group();pelvis.position.y=.92;g.add(pelvis);P.pelvis=pelvis;
  // legs (tapered)
  P.hips=[];P.knees=[];
  [-1,1].forEach(s=>{const hip=new THREE.Group();hip.position.set(.12*s,0,0);pelvis.add(hip);
    mesh(new THREE.SphereGeometry(.12,20,14),pants,hip);limb(.12,.095,.44,pants,hip,0);
    const knee=new THREE.Group();knee.position.y=-.45;hip.add(knee);limb(.095,.07,.4,pants,knee,0);
    const foot=mesh(rbox(.14,.1,.3,.045),shoe,knee,V(0,-.44,.06));mesh(rbox(.15,.035,.31,.015),sole,foot,V(0,-.05,0));
    P.hips.push(hip);P.knees.push(knee);});
  // pelvis volume
  mesh(new THREE.SphereGeometry(.2,24,16),pants,pelvis,V(0,.03,0)).scale.set(1.2*cfg.bw,.7,.85);
  // torso (lathe profile)
  const torso=new THREE.Group();pelvis.add(torso);P.torso=torso;
  const bw=cfg.bw;let prof;
  if(cfg.fit==='hoodie')prof=[[.0,0],[.2,.0],[.235,.12],[.235,.35],[.25,.55],[.27,.7],[.24,.8],[.13,.86],[.0,.87]];
  else if(cfg.fit==='tank')prof=[[.0,0],[.17,.0],[.18,.15],[.21,.38],[.27,.58],[.29,.68],[.24,.78],[.11,.84],[.0,.85]];
  else prof=[[.0,0],[.18,.0],[.19,.15],[.2,.38],[.23,.58],[.25,.7],[.22,.79],[.11,.85],[.0,.86]];
  const chest=mesh(lathe(prof),top,torso,V(0,.02,0));chest.scale.set(1.1*bw,1,.66);
  if(cfg.fit==='tank'){[-1,1].forEach(s=>{mesh(new THREE.SphereGeometry(.12,20,14),top,torso,V(.1*s,.6,.11)).scale.set(1.1,.75,.55);
      mesh(new THREE.SphereGeometry(.11,20,14),skin,torso,V(.2*s,.79,.0)).scale.set(1.3,.6,.9);});// traps
    mesh(new THREE.SphereGeometry(.13,20,12),skin,torso,V(0,.82,.02)).scale.set(1,.4,.8);}
  if(cfg.fit==='hoodie'){const pocket=mesh(rbox(.34,.13,.02,.012),cloth(cfg.top,.95),torso,V(0,.2,.165));
    const hood=mesh(new THREE.TorusGeometry(.14,.07,14,32),top,torso,V(0,.84,-.03));hood.rotation.x=Math.PI/2-.3;hood.scale.set(1.25,1.15,1);
    mesh(new THREE.SphereGeometry(.17,20,14),top,torso,V(0,.86,-.15)).scale.set(1.15,.7,.6);
    [-1,1].forEach(s=>mesh(new THREE.CylinderGeometry(.007,.007,.2,6),std(kind==='faith'?'#cfc6b4':'#e9e9e9'),torso,V(.05*s,.68,.18),false));}
  if(cfg.fit==='tee'){mesh(new THREE.TorusGeometry(.09,.015,8,24),top,torso,V(0,.84,.01)).rotation.x=Math.PI/2-.2;}
  if(cfg.chest){let tex,w=.1,h=.1,x=.09;
    if(cfg.chest==='</>'){tex=decal('</>','#e4e4ea',256,128,'700 76px "JetBrains Mono"');w=.17;h=.085;x=-.08;}
    else if(cfg.chest==='mark')tex=decal('◆','#f2f2f2',128,128,'700 60px Inter');
    else {tex=decal('▲','#f2f2f2',128,128,'700 56px Inter');x=.0;}
    const d=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.85}),torso,V(x,cfg.chest==='wing'?.66:.62,cfg.fit==='tank'?.19:.175),false);d.rotation.y=x*1.2;}
  if(cfg.cross){const gold=std('#d4a548',{m:.9,r:.28});const chain=mesh(new THREE.TorusGeometry(.13,.005,6,40,Math.PI),gold,torso,V(0,.8,.1),false);chain.rotation.set(-.5,0,Math.PI);
    const cr=new THREE.Group();cr.position.set(0,.62,.19);torso.add(cr);mesh(new THREE.BoxGeometry(.022,.1,.014),gold,cr);mesh(new THREE.BoxGeometry(.065,.02,.014),gold,cr,V(0,.022,0));}
  // neck + head
  const neck=mesh(new THREE.CylinderGeometry(.065,.075,.16,20),skin,torso,V(0,.93,0));
  if(cfg.fit==='tank')neck.scale.set(1.25,1,1.15);
  const head=new THREE.Group();head.position.set(0,1.18,.01);torso.add(head);P.head=head;
  const skull=mesh(new THREE.SphereGeometry(.2,48,36),skin,head);skull.scale.set(.88,1.07,.98);
  const jaw=mesh(new THREE.SphereGeometry(.165,40,28),skin,head,V(0,-.06,.02));jaw.scale.set(.98,.95,.95);
  const chin=mesh(new THREE.SphereGeometry(.05,24,16),skin,head,V(0,-.17,.1));chin.scale.set(1.3,.8,.9);
  [-1,1].forEach(s=>{mesh(new THREE.SphereGeometry(.05,16,12),skin,head,V(.095*s,-.035,.115)).scale.set(1,.7,.6); // cheeks
    const ear=mesh(new THREE.TorusGeometry(.03,.013,8,16),skin,head,V(.178*s,-.01,-.01));ear.rotation.y=Math.PI/2;ear.scale.set(1,1.5,1);});
  const nose=mesh(new THREE.SphereGeometry(.028,20,14),skin,head,V(0,-.04,.2));nose.scale.set(1.05,1,1.2);
  mesh(new THREE.CylinderGeometry(.012,.022,.08,12),skin,head,V(0,-.0,.19)).rotation.x=-.45; // bridge
  // eyes
  P.eyes=[];P.pupils=[];
  [-1,1].forEach(s=>{const e=new THREE.Group();e.position.set(.07*s,.025,.158);e.scale.setScalar(1.25);head.add(e);
    mesh(new THREE.SphereGeometry(.036,24,18),std('#f7f4f0',{r:.15}),e).scale.set(1.15,.8,.6);
    const p=new THREE.Group();e.add(p);
    mesh(new THREE.SphereGeometry(.021,20,14),std('#4a2b18',{r:.12}),p,V(0,0,.016)).scale.set(1,1,.5);
    mesh(new THREE.SphereGeometry(.011,12,10),std('#0a0605'),p,V(0,0,.024)).scale.set(1,1,.4);
    mesh(new THREE.SphereGeometry(.0055,8,6),std('#fff',{e:'#fff',ei:1}),p,V(.007,.008,.029),false);
    const lid=mesh(new THREE.SphereGeometry(.039,24,12,0,Math.PI*2,0,Math.PI/2),skin,e,V(0,0,0),false);lid.scale.set(1.17,.85,.66);
    const lash=mesh(new THREE.TorusGeometry(.04,.0045,6,20,Math.PI),std('#120a06'),e,V(0,.002,.012),false);lash.scale.set(1.1,.62,1);
    e.userData.lid=lid;e.userData.lash=lash;P.eyes.push(e);P.pupils.push(p);});
  // brows: arched tubes
  P.brows=[];[-1,1].forEach(s=>{const curve=new THREE.QuadraticBezierCurve3(V(-.045,-.008,0),V(0,.014,0),V(.05,0,0));
    const b=mesh(new THREE.TubeGeometry(curve,12,.011,8),std(BROW,{r:.9}),head,V(.074*s,.085,.17),false);b.scale.x=s;b.scale.y=1.2;b.userData.s=s;P.brows.push(b);});
  // mouth: lips
  const lip=std(LIP,{r:.45});
  const smile=new THREE.Group();smile.position.set(0,-.115,.168);head.add(smile);
  const up=mesh(new THREE.CapsuleGeometry(.009,.045,6,10),lip,smile,V(0,.006,0),false);up.rotation.z=Math.PI/2;
  const lo=mesh(new THREE.CapsuleGeometry(.011,.04,6,10),lip,smile,V(0,-.01,-.002),false);lo.rotation.z=Math.PI/2;
  [-1,1].forEach(s=>{const c=mesh(new THREE.SphereGeometry(.006,8,6),std('#7a3c32'),smile,V(.032*s,0,-.003),false);c.userData.s=s;});
  P.smile=smile;P.lipUp=up;P.lipLo=lo;
  const open=mesh(new THREE.SphereGeometry(.03,20,14),std('#3a1210',{r:.5}),head,V(0,-.118,.165),false);open.scale.set(1,.1,.35);P.open=open;
  mesh(new THREE.BoxGeometry(.035,.009,.01),std('#f4f0e8'),open,V(0,.45,.6),false);
  // hair: base cap + torus curls
  const hairM=std(HAIR,{r:.8});const hairD=std('#2b170c',{r:.85});
  const cap=mesh(new THREE.SphereGeometry(.205,40,24,0,Math.PI*2,0,Math.PI*.55),hairD,head,V(0,.025,-.012));cap.scale.set(.93,1.08,1.0);
  for(let i=0;i<230;i++){const th=R()*Math.PI*2;const ph=Math.acos(1-R()*1.12);let r=.21+R()*.03;
    let x=Math.sin(ph)*Math.cos(th)*r*.95,y=Math.cos(ph)*r*1.1+.04,z=Math.sin(ph)*Math.sin(th)*r;
    if(z>.08&&y<.16)continue;if(y<-.02)continue;
    const c=mesh(new THREE.TorusGeometry(.024+R()*.012,.011+R()*.004,6,10),R()<.5?hairM:hairD,head,V(x,y,z),R()<.3);c.rotation.set(R()*6,R()*6,R()*6);}
  for(let i=0;i<14;i++){const c=mesh(new THREE.TorusGeometry(.022+R()*.01,.01,6,10),hairM,head,V(-.12+i*.018,.17+R()*.03,.12+R()*.03),false);c.rotation.set(R()*1.2,R()*6,R()*6);}
  if(cfg.glasses){const gm=std('#0c0c0e',{r:.25,m:.3});[-1,1].forEach(s=>{const f=mesh(new THREE.TorusGeometry(.034,.0055,8,28),gm,head,V(.072*s,.024,.2),false);f.scale.set(1.15,.85,1);
      mesh(new THREE.PlaneGeometry(.058,.04),new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.12,roughness:.05}),f,V(0,0,.007),false);
      mesh(new THREE.BoxGeometry(.006,.008,.2),gm,head,V(.17*s,.03,.1),false);});mesh(new THREE.BoxGeometry(.04,.008,.008),gm,head,V(0,.03,.2),false);
    // hollow look: inner black frame via slightly smaller transparent plane already
  }
  if(cfg.headphones){const hp=std('#0f0f11',{r:.3,m:.25});const band=mesh(new THREE.TorusGeometry(.13,.018,10,32,Math.PI),hp,torso,V(0,.83,-.03),false);band.rotation.set(-1.25,0,0);
    [-1,1].forEach(s=>{const cup=mesh(new THREE.CylinderGeometry(.065,.065,.045,28),hp,torso,V(.13*s,.86,.06));cup.rotation.z=Math.PI/2;cup.rotation.y=.45*s;
      mesh(new THREE.TorusGeometry(.05,.016,8,20),std('#1c1c20',{r:.8}),cup,V(0,-.03*s,0)).rotation.x=Math.PI/2;});}
  // arms
  P.sh=[];P.el=[];P.hands=[];
  const upperM=cfg.sleeve==='tank'?skin:top;const foreM=cfg.sleeve==='long'?top:skin;const A=cfg.arm;
  [-1,1].forEach(s=>{const sh=new THREE.Group();sh.position.set(.27*bw*s,.76,0);torso.add(sh);sh.rotation.order='XZY';
    mesh(new THREE.SphereGeometry(.075*A,20,14),upperM,sh,V(0,-.01,0)).scale.set(1.15,1,1);
    if(cfg.sleeve==='short'){mesh(new THREE.CylinderGeometry(.085,.09,.14,20),top,sh,V(0,-.06,0));}
    limb(.07*A,.055*Math.sqrt(A),.3,cfg.sleeve==='short'?skin:upperM,sh,-.0);
    if(cfg.fit==='tank')mesh(new THREE.SphereGeometry(.06*A,16,12),skin,sh,V(0,-.13,.03)).scale.set(1,1.4,1); // bicep
    const el=new THREE.Group();el.position.y=-.3;sh.add(el);
    limb(.055*Math.sqrt(A),.042*Math.sqrt(A),.27,foreM,el,0);
    if(cfg.sleeve==='long')mesh(new THREE.CylinderGeometry(.048,.05,.04,16),cloth(cfg.top,.98),el,V(0,-.27,0));
    const hand=new THREE.Group();hand.position.y=-.3;el.add(hand);
    mesh(rbox(.075,.085,.035,.016),skin,hand,V(0,-.03,0));
    const fingers=[];for(let f=0;f<4;f++){const fp=new THREE.Group();fp.position.set(-.027+f*.018,-.072,0);hand.add(fp);
      mesh(new THREE.CapsuleGeometry(.0085,.035,4,8),skin,fp,V(0,-.02,0),false);fp.rotation.x=.9;fingers.push(fp);}
    const thumb=new THREE.Group();thumb.position.set(.035*-s*-1,-.02,.015);hand.add(thumb);mesh(new THREE.CapsuleGeometry(.01,.035,4,8),skin,thumb,V(0,-.02,0),false);thumb.rotation.set(.3,0,.7*s);
    hand.userData={thumb,fingers,pinky:fingers[s>0?0:3]};
    if(cfg.watch&&s>0){mesh(new THREE.CylinderGeometry(.05,.05,.035,20),std('#0b0b0d',{r:.25}),el,V(0,-.25,0));}
    P.sh.push(sh);P.el.push(el);P.hands.push(hand);});
  return P;
}

export function pose(P,t,s){
  const sit=s.sit||0;
  P.hips.forEach(h=>h.rotation.x=-1.5*sit+(s.legX||0));P.knees.forEach(k=>k.rotation.x=1.55*sit);
  P.pelvis.position.y=.92-(.92-.56)*sit+(s.bob||0);
  // breathing
  const br=Math.sin(t*1.9+P.g.id)*.5+.5;P.torso.scale.set(1,1+br*.008,1+br*.012);
  P.torso.rotation.x=(s.torsoX||0)+Math.sin(t*1.7+P.g.id)*.01;P.torso.rotation.y=s.torsoY||0;
  [['armR',0,-1],['armL',1,1]].forEach(([k,i,side])=>{const a=s[k]||[0,0,0,0];
    P.sh[i].rotation.set(-a[0],-side*a[2],side*(a[1]+.1));P.el[i].rotation.set(-a[3]-.08,0,0);});
  // subtle idle head motion (natural)
  P.head.rotation.set((s.headX||0)+Math.sin(t*1.3+P.g.id)*.02,(s.headY||0)+Math.sin(t*.7+P.g.id*2)*.03,(s.headZ||0));
  const lk=s.look||[0,0];const sac=Math.sin(t*3.1+P.g.id)>0.97?.15:0;
  P.pupils.forEach(p=>{p.position.x=(lk[0]+sac)*.012;p.position.y=lk[1]*.009;});
  const auto=(()=>{const ph=(t+P.g.id*.61)%3.9;return ph<.14?Math.sin(ph/.14*Math.PI):0;})();
  [s.blinkR||0,s.blinkL||0].forEach((b,i)=>{const amt=Math.max(b,auto,(i?s.lidL:s.lidR)||0,.12);const e=P.eyes[i];
    e.userData.lid.rotation.x=-1.55+amt*1.7;e.userData.lash.position.y=.002-amt*.028;e.userData.lash.scale.y=.62*(1-amt*.7);});
  P.brows.forEach(b=>{b.rotation.z=-b.userData.s*(s.brow||0)*.35;b.position.y=.085+(s.raise||0)*.015-(s.brow||0)*.006;});
  const sm=s.smile??.3;
  // lips: corners up for smile, down for frown; smirk = asymmetric
  P.smile.rotation.z=s.smirk?.12:0;
  P.lipUp.scale.set(1,1+Math.max(0,sm)*.6,1);P.lipLo.scale.set(1,1-Math.min(0,sm)*.4,1);
  P.lipUp.rotation.z=Math.PI/2;P.lipLo.rotation.z=Math.PI/2;
  P.smile.children.forEach(c=>{if(c.userData.s)c.position.y=sm*.012;});
  P.lipUp.position.y=.006+Math.max(0,sm)*.003;P.lipLo.position.y=-.01+sm*.004;
  // curve: bend via scale on a parent? approximate smile by rotating lips toward corners
  P.lipLo.scale.x=1+Math.abs(sm)*.1;
  const op=s.open||0;P.smile.visible=op<.2;P.open.visible=op>=.2;P.open.scale.set(1+op*.2,.15+op*.8,.35);
  P.hands.forEach((h,i)=>{const sh=i===0?s.shakaR:s.shakaL;const fist=s.fist?1:0;
    h.userData.fingers.forEach(f=>f.rotation.x=sh?(f===h.userData.pinky?0:2.2):(.9+fist*1.2));h.userData.thumb.rotation.x=sh?-.6:.3;});
}
