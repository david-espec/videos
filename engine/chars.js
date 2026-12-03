// Channel characters for @shyne.plamb — 5 recurring teens. Procedural three.js rigs.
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

const SKIN='#d9a27c', HAIR='#4a2a18', BROW='#2a170e';
// deterministic pseudo random
function rng(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}

function decal(text,fg,w=256,h=128,font='800 72px Inter'){return canvasTex(w,h,(g)=>{g.clearRect(0,0,w,h);g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+4);});}

export function makeTeen(kind){
  const cfg={
    coder:{top:'#18181c',sleeve:'short',glasses:true,watch:'L',chest:'</>',bw:1,arm:1,seed:11},
    hoodie:{top:'#141417',sleeve:'long',hood:true,chest:'mark',bw:1.04,arm:1.05,seed:23},
    faith:{top:'#ece6da',sleeve:'long',hood:true,cross:true,bw:1.04,arm:1.05,seed:37},
    muscle:{top:'#141417',sleeve:'tank',watch:'L',chest:'wing',bw:1.22,arm:1.45,seed:53},
    phones:{top:'#141417',sleeve:'long',hood:true,headphones:true,bw:1.04,arm:1.05,seed:71},
  }[kind];
  const R=rng(cfg.seed);
  const skin=std(SKIN,{r:.55}),top=std(cfg.top,{r:.85}),pants=std('#1d1d24',{r:.9}),shoe=std('#f2f2f2',{r:.5}),sole=std('#2b2b30');
  const g=new THREE.Group();const P={kind,g};
  const pelvis=new THREE.Group();pelvis.position.y=.92;g.add(pelvis);P.pelvis=pelvis;
  // legs
  P.hips=[];P.knees=[];
  [-1,1].forEach(s=>{const hip=new THREE.Group();hip.position.set(.15*s,0,0);pelvis.add(hip);
    mesh(new THREE.CapsuleGeometry(.13,.34,6,14),pants,hip,V(0,-.24,0));
    const knee=new THREE.Group();knee.position.y=-.47;hip.add(knee);
    mesh(new THREE.CapsuleGeometry(.115,.3,6,14),pants,knee,V(0,-.2,0));
    const foot=mesh(rbox(.22,.13,.36,.06),shoe,knee,V(0,-.42,.07));mesh(new THREE.BoxGeometry(.23,.03,.37),sole,foot,V(0,-.06,0));
    P.hips.push(hip);P.knees.push(knee);});
  mesh(new THREE.SphereGeometry(.3,24,16),pants,pelvis,V(0,.02,0)).scale.set(1.15*cfg.bw,.6,.85);
  // torso
  const torso=new THREE.Group();pelvis.add(torso);P.torso=torso;
  const chest=mesh(new THREE.CapsuleGeometry(.34,.5,10,28),top,torso,V(0,.46,0));chest.scale.set(1.12*cfg.bw,1,.78);
  if(kind==='muscle'){[-1,1].forEach(s=>mesh(new THREE.SphereGeometry(.2,20,14),top,torso,V(.15*s,.62,.12)).scale.set(1.1,.8,.7));}
  // chest decal
  if(cfg.chest){let tex;if(cfg.chest==='</>')tex=decal('</>','#e8e8ee',256,128,'700 70px "JetBrains Mono"');
    else if(cfg.chest==='mark')tex=decal('◆','#f4f4f4',128,128,'700 70px Inter');
    else tex=decal('▲','#f4f4f4',128,128,'700 64px Inter');
    const dm=new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.8});
    const d=mesh(new THREE.PlaneGeometry(cfg.chest==='</>'?.3:.14,cfg.chest==='</>'?.15:.14),dm,torso,V(cfg.chest==='</>'?-.14:.16,.68,.3),false);d.rotation.y=cfg.chest==='</>'?-.25:.3;}
  if(cfg.hood){const hood=mesh(new THREE.TorusGeometry(.2,.09,12,28),top,torso,V(0,.9,-.04));hood.rotation.set(Math.PI/2-.25,0,0);hood.scale.set(1.25,1.1,1);mesh(new THREE.SphereGeometry(.22,20,14),top,torso,V(0,.95,-.24)).scale.set(1.2,.8,.7);
    [-1,1].forEach(s=>mesh(new THREE.CylinderGeometry(.012,.012,.3,6),std(kind==='faith'?'#d8d0c0':'#e8e8e8'),torso,V(.08*s,.72,.27),false));
    mesh(rbox(.46,.16,.03,.015),std(cfg.top,{r:.95}),torso,V(0,.2,.25)).scale.set(1,1,.6);}
  if(cfg.cross){const gold=std('#d6a64a',{m:.8,r:.3});
    const chain=mesh(new THREE.TorusGeometry(.2,.008,6,40,Math.PI),gold,torso,V(0,.86,.16),false);chain.rotation.set(-.35,0,Math.PI);
    const cr=new THREE.Group();cr.position.set(0,.6,.3);torso.add(cr);mesh(new THREE.BoxGeometry(.035,.17,.025),gold,cr);mesh(new THREE.BoxGeometry(.11,.035,.025),gold,cr,V(0,.035,0));}
  // neck + head
  mesh(new THREE.CylinderGeometry(.11,.12,.2,16),skin,torso,V(0,.96,0));
  const head=new THREE.Group();head.position.set(0,1.32,0);torso.add(head);P.head=head;
  const skull=mesh(new THREE.SphereGeometry(.36,48,36),skin,head);skull.scale.set(.92,1.05,.98);
  skull.scale.set(.92,1.12,.98);
  [-1,1].forEach(s=>mesh(new THREE.SphereGeometry(.08,12,10),skin,head,V(.33*s,-.01,0)).scale.set(.5,1,.8));
  mesh(new THREE.SphereGeometry(.055,16,12),skin,head,V(0,-.05,.36)).scale.set(.9,1,1.1); // nose
  // eyes
  P.eyes=[];P.pupils=[];
  [-1,1].forEach(s=>{const e=new THREE.Group();e.position.set(.13*s,.05,.3);head.add(e);
    mesh(new THREE.SphereGeometry(.075,24,18),std('#fbfbfb',{r:.2}),e).scale.set(1.15,.85,.5);
    const p=new THREE.Group();e.add(p);
    mesh(new THREE.SphereGeometry(.048,20,14),std('#3b2416',{r:.15}),p,V(0,0,.03)).scale.set(1,1,.5);
    mesh(new THREE.SphereGeometry(.026,12,10),std('#0d0806'),p,V(0,0,.05)).scale.set(1,1,.4);
    mesh(new THREE.SphereGeometry(.012,8,6),std('#fff',{e:'#fff',ei:.9}),p,V(.016,.02,.062),false);
    // upper lid (skin) for blinking / half-lids
    const lid=mesh(new THREE.SphereGeometry(.082,24,12,0,Math.PI*2,0,Math.PI/2),skin,e,V(0,0,0),false);lid.scale.set(1.18,.9,.56);lid.userData.base=0;
    e.userData.lid=lid;P.eyes.push(e);P.pupils.push(p);});
  // brows: thick
  P.brows=[];[-1,1].forEach(s=>{const b=mesh(rbox(.15,.04,.04,.018),std(BROW,{r:.9}),head,V(.13*s,.16,.33),false);b.userData.s=s;P.brows.push(b);});
  // mouth
  const lip=std('#7a3a32',{r:.5});
  const smile=mesh(new THREE.TorusGeometry(.075,.014,8,24,Math.PI),lip,head,V(0,-.18,.32),false);smile.rotation.z=Math.PI;P.smile=smile;
  const open=mesh(new THREE.SphereGeometry(.06,20,14),std('#3a1210',{r:.5}),head,V(0,-.19,.31),false);open.scale.set(1,.1,.4);P.open=open;
  mesh(new THREE.BoxGeometry(.07,.018,.02),std('#fff'),open,V(0,.35,.5),false);
  // hair: curly cluster
  const hairM=std(HAIR,{r:.85});const hairG=new THREE.Group();head.add(hairG);
  for(let i=0;i<70;i++){const th=R()*Math.PI*2;const ph=Math.acos(1-R()*1.15);const r=.36;
    let x=Math.sin(ph)*Math.cos(th)*r,y=Math.cos(ph)*r,z=Math.sin(ph)*Math.sin(th)*r;
    if(z>.2&&y<.22)continue; // keep forehead clear
    if(y<-.05)continue;
    const c=mesh(new THREE.SphereGeometry(.075+R()*.05,10,8),hairM,hairG,V(x*1.05,y*1.08+.04,z*1.02-.02));}
  // front curls falling on forehead
  for(let i=0;i<9;i++){mesh(new THREE.SphereGeometry(.06+R()*.03,10,8),hairM,hairG,V(-.22+i*.055,.27+R()*.05,.24+R()*.04));}
  if(cfg.glasses){const gm=std('#101014',{r:.3,m:.3});[-1,1].forEach(s=>{const f=mesh(new THREE.TorusGeometry(.085,.014,8,28),gm,head,V(.13*s,.05,.36),false);f.scale.set(1.25,.95,1);
      mesh(new THREE.BoxGeometry(.012,.012,.3),gm,head,V(.27*s,.07,.2),false);});mesh(new THREE.BoxGeometry(.07,.014,.014),gm,head,V(0,.07,.37),false);}
  if(cfg.headphones){const hp=std('#121214',{r:.35,m:.2});const band=mesh(new THREE.TorusGeometry(.2,.03,10,32,Math.PI),hp,torso,V(0,.86,-.02),false);band.rotation.set(-1.2,0,0);
    [-1,1].forEach(s=>{const cup=mesh(new THREE.CylinderGeometry(.1,.1,.07,24),hp,torso,V(.2*s,.9,.08));cup.rotation.z=Math.PI/2;cup.rotation.y=.4*s;});}
  // arms with elbows
  P.sh=[];P.el=[];P.hands=[];
  const armSkin=cfg.sleeve==='tank';const upperM=armSkin?skin:top;const foreM=cfg.sleeve==='long'?top:skin;
  [-1,1].forEach(s=>{const sh=new THREE.Group();sh.position.set(.44*cfg.bw*s,.8,0);torso.add(sh);sh.rotation.order='XZY';
    mesh(new THREE.SphereGeometry(.12*cfg.arm,16,12),upperM,sh,V(0,-.02,0));
    if(cfg.sleeve==='short'){mesh(new THREE.CylinderGeometry(.125,.13,.18,16),top,sh,V(0,-.08,0));}
    mesh(new THREE.CapsuleGeometry(.09*cfg.arm,.24,6,14),cfg.sleeve==='short'?skin:upperM,sh,V(0,-.2,0));
    const el=new THREE.Group();el.position.y=-.38;sh.add(el);
    mesh(new THREE.CapsuleGeometry(.08*Math.sqrt(cfg.arm),.22,6,14),foreM,el,V(0,-.16,0));
    const hand=new THREE.Group();hand.position.y=-.36;el.add(hand);
    mesh(new THREE.SphereGeometry(.075,16,12),skin,hand).scale.set(.9,1.1,.7);
    const thumb=mesh(new THREE.CapsuleGeometry(.022,.05,4,8),skin,hand,V(.05*-s*-1,.0,.04),false);thumb.rotation.z=.6*s;
    const pinky=mesh(new THREE.CapsuleGeometry(.018,.05,4,8),skin,hand,V(-.05*s,-.06,0),false);pinky.visible=false;hand.userData={thumb,pinky};
    if(cfg.watch&&((cfg.watch==='L'&&s>0))){mesh(new THREE.CylinderGeometry(.09*Math.sqrt(cfg.arm),.09*Math.sqrt(cfg.arm),.06,16),std('#0d0d10',{r:.3}),el,V(0,-.29,0));}
    P.sh.push(sh);P.el.push(el);P.hands.push(hand);});
  return P;
}

// pose: {armR:[sx,sz,ey,el], armL:[...], sit:0..1, torsoX, headX,headY,headZ, look:[x,y], smile, open, brow, blinkL, blinkR, lidL, lidR, shakaR}
export function pose(P,t,s){
  const sit=s.sit||0;
  P.hips.forEach(h=>h.rotation.x=-1.5*sit+(s.legX||0));P.knees.forEach(k=>k.rotation.x=1.55*sit);
  P.pelvis.position.y=.92-(.92-.56)*sit*1.0+(s.bob||0);
  P.torso.rotation.x=(s.torsoX||0)+Math.sin(t*1.7+P.g.id)*.012;P.torso.rotation.y=s.torsoY||0;
  [['armR',0,-1],['armL',1,1]].forEach(([k,i,side])=>{const a=s[k]||[0,0,0,0];
    P.sh[i].rotation.set(-a[0],-side*a[2],side*(a[1]+.08));P.el[i].rotation.set(-a[3],0,0);});
  P.head.rotation.set((s.headX||0)+Math.sin(t*1.3+P.g.id)*.015,(s.headY||0),(s.headZ||0));
  const lk=s.look||[0,0];P.pupils.forEach(p=>{p.position.x=lk[0]*.025;p.position.y=lk[1]*.02;});
  const auto=(()=>{const ph=(t+P.g.id*.61)%3.7;return ph<.13?Math.sin(ph/.13*Math.PI):0;})();
  [s.blinkR||0,s.blinkL||0].forEach((b,i)=>{const lidAmt=Math.max(b,auto,(i?s.lidL:s.lidR)||0);const lid=P.eyes[i].userData.lid;
    // lid rotates down from top: closed when rotated so it covers the eye
    lid.rotation.x=-1.6+lidAmt*1.75; });
  P.brows.forEach(b=>{b.rotation.z=-b.userData.s*(s.brow||0)*.4;b.position.y=.16+(s.raise||0)*.03-((s.brow||0)<0?.01:0);});
  const sm=s.smile??.3;P.smile.scale.set(1,Math.max(.08,Math.abs(sm)),1);P.smile.rotation.z=sm>=0?Math.PI:0;P.smile.position.y=sm>=0?-.16:-.21;
  if(s.smirk){P.smile.rotation.y=.25;P.smile.position.x=.02;}else{P.smile.rotation.y=0;P.smile.position.x=0;}
  const op=s.open||0;P.smile.visible=op<.2;P.open.visible=op>=.2;P.open.scale.set(.9+op*.3,.1+op*.8,.4);
  P.hands.forEach((h,i)=>{const sh=i===0?s.shakaR:s.shakaL;h.userData.pinky.visible=!!sh;h.userData.thumb.scale.y=sh?2:1;});
}
