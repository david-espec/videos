// Flat 2D adult character "Léo" — returns SVG markup. Origin = hip center.
export const C={skin:'#d39a70',skinD:'#b67d56',hair:'#21160f',tee:'#f4efe6',teeD:'#ddd6c8',jacket:'#e2643a',jacketD:'#bf4f2b',pants:'#253457',pantsD:'#1b2742',shoe:'#f7f7f2',sole:'#c9c4b8',phone:'#16161c'};
const D=Math.PI/180;
function limb(x,y,a1,a2,l1,l2,side){const u=[Math.sin(a1*D)*side,Math.cos(a1*D)];const ex=x+u[0]*l1,ey=y+u[1]*l1;const f=[Math.sin((a1+a2)*D)*side,Math.cos((a1+a2)*D)];return {ex,ey,hx:ex+f[0]*l2,hy:ey+f[1]*l2,fa:(a1+a2)*side};}
export function leo(p={}){
  const q=Object.assign({x:540,y:1200,s:1,armL:[12,-8],armR:[12,-8],legL:[4,0],legR:[4,0],lean:0,tilt:0,look:[0,0],blink:0,brow:0,browR:null,mouth:'smile',phone:null,phoneGlow:'#8fd3ff',sweat:0,flip:1,hold:null,bob:0,jaw:0},p);
  const o=[];const sh=-250;o.push(`<ellipse cx='0' cy='${282}' rx='120' ry='16' fill='#000' opacity='.18'/>`);
  const legs=(side,[a1,a2])=>{const L=limb(side*26,0,a1,a2,128,126,side);
    return `<path d="M${side*26},0 L${L.ex},${L.ey} L${L.hx},${L.hy}" stroke="${side<0?C.pants:C.pantsD}" stroke-width="48" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`+
      `<g transform="translate(${L.hx},${L.hy+14})"><path d="M${-26*1+side*0},-14 h${44} a22 20 0 0 1 ${18*1},${22} h-${70} a10 12 0 0 1 8,-22z" transform="scale(${side},1)" fill="${C.shoe}"/><rect x="-28" y="6" width="${62}" height="9" rx="4" transform="scale(${side},1)" fill="${C.sole}"/></g>`;};
  const arm=(side,[a1,a2],front)=>{const L=limb(side*68,sh+14,a1,a2,122,112,side);
    let s=`<path d="M${side*68},${sh+14} L${L.ex},${L.ey} L${L.hx},${L.hy}" stroke="${side<0?C.jacket:C.jacketD}" stroke-width="38" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    s+=`<circle cx="${L.hx}" cy="${L.hy}" r="19" fill="${C.skin}"/><circle cx="${L.hx}" cy="${L.hy}" r="20" fill="none" stroke="${C.jacket}" stroke-width="0"/>`;
    if(side>0&&q.phone){s+=`<g transform="translate(${L.hx-6},${L.hy-30}) rotate(${q.phone.rot||-8})"><rect x="-26" y="-46" width="52" height="94" rx="11" fill="${C.phone}"/><rect x="-21" y="-40" width="42" height="82" rx="7" fill="${q.phoneGlow}"/></g><circle cx="${L.hx+4}" cy="${L.hy+6}" r="15" fill="${C.skin}"/>`;}
    if(q.hold&&q.hold.side===side){s+=`<g transform="translate(${L.hx},${L.hy})">${q.hold.svg}</g>`;}
    return s;};
  o.push(legs(-1,q.legL),legs(1,q.legR));
  // torso
  const tor=`<path d="M-72,${sh} C-80,${sh+80} -62,-60 -54,8 L54,8 C62,-60 80,${sh+80} 72,${sh} Q0,${sh-22} -72,${sh}z"`;
  o.push(`<g transform="rotate(${q.lean},0,0)">`);
  o.push(arm(-1,q.armL,false));
  o.push(`${tor} fill="${C.tee}"/>`);
  o.push(`<path d="M-72,${sh} C-80,${sh+80} -62,-60 -54,8 L-20,8 L-26,${sh-2} Q-50,${sh-10} -72,${sh}z" fill="${C.jacket}"/>`);
  o.push(`<path d="M72,${sh} C80,${sh+80} 62,-60 54,8 L20,8 L26,${sh-2} Q50,${sh-10} 72,${sh}z" fill="${C.jacketD}"/>`);
  o.push(`<rect x="-56" y="-6" width="112" height="22" rx="8" fill="${C.pants}"/>`);
  o.push(`<path d="M-24,${sh-6} L0,${sh+30} L24,${sh-6}" fill="none" stroke="${C.teeD}" stroke-width="6" stroke-linejoin="round"/>`);
  // neck + head
  o.push(`<g transform="translate(0,${sh-6}) rotate(${q.tilt}) translate(0,${-sh+6})">`);
  o.push(`<rect x="-17" y="${sh-38}" width="34" height="44" rx="10" fill="${C.skinD}"/>`);
  const hy=sh-92;
  o.push(`<ellipse cx="-47" cy="${hy+4}" rx="10" ry="15" fill="${C.skinD}"/><ellipse cx="47" cy="${hy+4}" rx="10" ry="15" fill="${C.skinD}"/>`);
  o.push(`<path d="M-46,${hy-30} C-48,${hy+30} -34,${hy+58} 0,${hy+62+q.jaw} C34,${hy+58} 48,${hy+30} 46,${hy-30} C40,${hy-62} -40,${hy-62} -46,${hy-30}z" fill="${C.skin}"/>`);
  o.push(`<path d="M-44,${hy+8} C-40,${hy+48} -26,${hy+60} 0,${hy+62+q.jaw} C26,${hy+60} 40,${hy+48} 44,${hy+8} C38,${hy+36} 22,${hy+44} 0,${hy+44} C-22,${hy+44} -38,${hy+36} -44,${hy+8}z" fill="${C.skinD}" opacity=".55"/>`);
  // hair
  o.push(`<path d="M-50,${hy-14} C-56,${hy-60} -30,${hy-84} 4,${hy-82} C40,${hy-84} 60,${hy-62} 52,${hy-14} C50,${hy-30} 46,${hy-40} 38,${hy-46} C14,${hy-40} -18,${hy-50} -30,${hy-58} C-36,${hy-44} -44,${hy-34} -50,${hy-14}z" fill="${C.hair}"/>`);
  // face
  const [lx,ly]=q.look;const ey=hy+4;const eh=Math.max(1,8*(1-q.blink));
  o.push(`<ellipse cx="${-18+lx}" cy="${ey+ly}" rx="5.5" ry="${eh}" fill="#1a1210"/><ellipse cx="${18+lx}" cy="${ey+ly}" rx="5.5" ry="${eh}" fill="#1a1210"/>`);
  const b=q.brow,br=q.browR===null?b:q.browR;
  o.push(`<rect x="-30" y="${ey-22-Math.abs(b)*2}" width="24" height="6" rx="3" fill="${C.hair}" transform="rotate(${b*12},-18,${ey-19})"/><rect x="6" y="${ey-22-Math.abs(br)*2}" width="24" height="6" rx="3" fill="${C.hair}" transform="rotate(${-br*12},18,${ey-19})"/>`);
  o.push(`<path d="M-2,${ey+6} L-6,${ey+22} L2,${ey+23}" fill="none" stroke="${C.skinD}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
  const my=ey+38;const M={smile:`<path d="M-15,${my} Q0,${my+12} 15,${my}" fill="none" stroke="#5a2a1c" stroke-width="5" stroke-linecap="round"/>`,
    grin:`<path d="M-18,${my-3} Q0,${my+22} 18,${my-3}z" fill="#5a2a1c"/><path d="M-14,${my-1} L14,${my-1} L12,${my+4} L-12,${my+4}z" fill="#fff"/>`,
    o:`<ellipse cx="0" cy="${my+3}" rx="8" ry="11" fill="#5a2a1c"/>`,flat:`<path d="M-12,${my+2} L12,${my+2}" stroke="#5a2a1c" stroke-width="5" stroke-linecap="round"/>`,
    frown:`<path d="M-14,${my+6} Q0,${my-5} 14,${my+6}" fill="none" stroke="#5a2a1c" stroke-width="5" stroke-linecap="round"/>`,
    smirk:`<path d="M-12,${my+2} Q4,${my+8} 16,${my-4}" fill="none" stroke="#5a2a1c" stroke-width="5" stroke-linecap="round"/>`};
  o.push(M[q.mouth]||M.smile);
  if(q.sweat>0)o.push(`<path d="M52,${hy-26} q8,14 0,22 q-8,-8 0,-22z" fill="#8fd3ff" opacity="${q.sweat}"/>`);
  o.push(`</g>`);
  o.push(arm(1,q.armR,true));
  o.push(`</g>`);
  return `<g transform="translate(${q.x},${q.y+q.bob}) scale(${q.s*q.flip},${q.s})">${o.join('')}</g>`;
}
