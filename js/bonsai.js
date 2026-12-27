// Home page: an animated ASCII maple bonsai drawn on a canvas. It grows in, sways, drops leaves, and the
// pointer stirs up wind. Each leaf cluster is a project; its label (.branch) is placed beside it once grown.
// Reduced motion: the finished tree, drawn still. Scene units: 1 = scene height, x centred on 0, y down.

const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const LEAF=".,:;*o&%8#@",BARK=".:-~=+/%#@",POT=".:-=+#%@";

export function bonsai(canvas,spec,opt={}){
  const ctx=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W,H,cw,ch,cols,rows,S,ox,oy,base,gust=0,leaves=[],hot=null,start=performance.now(),last=0,next=3500;
  const toPx=(x,y)=>[ox+x*S,oy+y*S];
  function layout(){
    const r=canvas.getBoundingClientRect(),d=devicePixelRatio||1;W=r.width;H=r.height;
    canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);
    S=Math.min(W/spec.w,H/spec.h);ox=W*(spec.ax??.5)-(spec.cx||0)*S;oy=(H-spec.h*S)/2;
    ch=clamp(S/82,5.5,11);cw=ch*.62;cols=Math.ceil(W/cw);rows=Math.ceil(H/ch);
    ctx.font=`600 ${ch*1.08}px ui-monospace,Consolas,Menlo,monospace`;ctx.textBaseline='top';
    base=new Array(cols*rows);
    const put=(c,r,v)=>{if(c>=0&&r>=0&&c<cols&&r<rows){const o=base[r*cols+c];if(!o||v.z>=o.z)base[r*cols+c]=v}};
    const each=(x0,y0,x1,y1,f)=>{for(let r=Math.floor((oy+y0*S)/ch);r<=(oy+y1*S)/ch;r++)for(let c=Math.floor((ox+x0*S)/cw);c<=(ox+x1*S)/cw;c++)f(((c+.5)*cw-ox)/S,((r+.5)*ch-oy)/S,c,r)};
    const p=spec.pot;
    if(spec.mound){
      // Flare the trunk gradually into the paired roots at the canvas edge.
      each(-.16,.78,.16,.91,(x,y,c,r)=>{
        const t=clamp((y-.78)/.13)
        const span=.048+.098*t*t
        const u=Math.abs(x-.012*(1-t))/span
        const grain=noise(x*78,y*52)-.5
        if(y>.906||u>1+grain*.13)return
        const moss=u>.86&&t>.46&&t<.85&&noise(x*55,y*83)>.46
        put(c,r,{z:.2,k:moss?'m':'b',d:clamp(.55+x/span*.3+grain*.56),t:0})
      })
    }else{
    each(p.x-p.w,p.y+p.h-.012,p.x+p.w,p.y+p.h+.03,(x,y,c,r)=>{const q=Math.hypot((x-p.x)/(p.w*.85),(y-p.y-p.h)/.028);if(q<1)put(c,r,{z:-2,k:'g',d:(1-q)*.55,t:0})});
    each(p.x-p.w/2,p.y,p.x+p.w/2,p.y+p.h,(x,y,c,r)=>{const v=(y-p.y)/p.h,rim=v<.2,foot=v>.88,half=p.w/2*(rim?1:.93-(p.taper||.12)*v),u=(x-p.x)/half;
      if(Math.abs(u)>1||foot&&(Math.abs(u)>.88||Math.abs(u)<.5))return;put(c,r,{z:1,k:'p',d:clamp((rim?.42:.6)+u*.28+(v>.2&&v<.32?.3:0)+(hash(c,r)-.5)*.1),t:0})});
    each(p.x-p.w*.44,p.y-.03,p.x+p.w*.44,p.y+.006,(x,y,c,r)=>{const q=Math.hypot((x-p.x)/(p.w*.44),(y-p.y)/.03);if(q<1)put(c,r,{z:-.5,k:'m',d:clamp(.45+(noise(x*60,y*60)-.5)*.9),t:.02})});
    }
    spec.limbs.forEach(({p:P,t:[t0,t1]})=>{for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],e=P[i+1],f=P[i+2]||e;
      for(let s=0;s<1;s+=.02){const x=cat(a[0],b[0],e[0],f[0],s),y=cat(a[1],b[1],e[1],f[1],s),R=Math.max(b[2]+(e[2]-b[2])*s,.006),L=(i+s)/(P.length-1);
        each(x-R,y-R,x+R,y+R,(X,Y,c,r)=>{const nx=(X-x)/R,ny=(Y-y)/R,q=nx*nx+ny*ny;if(q>1||spec.mound&&Y>.9)return;const z=Math.sqrt(1-q)*R;
          put(c,r,{z,k:'b',d:clamp(.55+nx*.38+(noise(X*85+Y*22,Y*26)-.5)*.75),t:t0+(t1-t0)*L})})}}});
  }
  function frame(now){
    requestAnimationFrame(frame);
    hot=opt.hot?.()||null;if(now-last<70&&!still||still&&last&&hot===frame.hot)return;frame.hot=hot;
    const dt=Math.min(now-last,100);last=now;const box=canvas.getBoundingClientRect(),v0=still?0:Math.max(0,(-box.top-300)/ch|0),v1=still?rows:Math.min(rows,(innerHeight-box.top+300)/ch|0); // rows worth drawing
    if(v1<=v0)return;const T=still?0:now/1000,g=still||opt.grown?1:clamp((now-start)/3200);gust*=.94;
    if(g===1&&!opt.done){opt.done=1;opt.ongrown?.()}
    ctx.clearRect(0,0,W,H);const out=[],pal=spec.pal;
    for(let c0=v0*cols;c0<v1*cols;c0++){const v=base[c0];if(v&&v.t<=g*1.05)out[c0]=v}
    spec.pads.forEach((p,i)=>{const s=still?1:p.seen===undefined?clamp((g-(p.at??.55))/.3):p.seen&&clamp((now-p.seen)/1100);if(!s)return;const k=s*(2-s),sw=(Math.sin(T*.8+i*1.7)*.0035+gust*Math.sin(T*5+i)*.012)*(p.seen===undefined?1.3-p.y:.9),px=p.x+sw,rx=p.rx*k,ry=p.ry*k;
      const r0=Math.floor((oy+(p.y-ry*1.5)*S)/ch),r1=(oy+(p.y+ry)*S)/ch,c0=Math.floor((ox+(px-rx*1.3)*S)/cw),c1=(ox+(px+rx*1.3)*S)/cw;
      for(let r=Math.max(v0,r0);r<=r1&&r<v1;r++)for(let c=Math.max(0,c0);c<=c1&&c<cols;c++){
        const x=((c+.5)*cw-ox)/S-px,y=((r+.5)*ch-oy)/S-p.y,ny=y/(y<0?ry*1.15:ry*.55),nx=x/rx,q=nx*nx+ny*ny+(noise(x*34+i*9,y*40+i*5)-.5)*.95;
        if(q>1)continue;const o=out[r*cols+c];if(p.back&&o&&o.k==='b')continue;
        const h=hash(c+i*31,r),clump=noise(x*48+i*7,y*62+3);if(q>.72&&h>.62)continue;
        const d=clamp(.58+ny*.3+nx*.12+(clump-.5)*.95+Math.sin(T*1.6+h*6.3)*.07,.14,1);
        out[r*cols+c]={k:'l',d,h,p}}});
    out.forEach((v,i)=>{const c=i%cols,r=i/cols|0,R=v.k==='l'||v.k==='m'?LEAF:v.k==='b'?BARK:v.k==='g'?'.:-':POT;
      const C=v.k==='l'?(hot&&v.p.id===hot?pal.hot:hot?pal.dim:pal.l):pal[v.k];
      ctx.fillStyle=C[Math.min(C.length-1,v.d*C.length|0)];ctx.fillText(R[Math.min(R.length-1,v.d*R.length|0)],c*cw,r*ch)});
    if(!still&&g===1){const ground=spec.mound ? .89 : spec.pot.y+spec.pot.h;
      if(now>next&&leaves.length<14){const near=spec.pads.filter(p=>p.seen!==0&&(oy+p.y*S)/ch>v0&&(oy+p.y*S)/ch<v1),p=near[Math.random()*near.length|0];if(p)leaves.push({end:Math.min(ground,p.y+.85),x:p.x+(Math.random()-.5)*p.rx*1.4,y:p.y+p.ry*.4,s:Math.random()*6,a:1});next=now+(gust>.3?220:1900)}
      leaves=leaves.filter(l=>{if(l.y<l.end){l.y+=dt*.00006;l.x+=Math.sin(T*1.7+l.s)*.0011+gust*.002}else l.a-=dt*.00018;
        ctx.globalAlpha=Math.max(l.a,0);ctx.fillStyle=pal.l[pal.l.length-2];const[x,y]=toPx(l.x,l.y);ctx.fillText("*o,'"[(T*2+l.s|0)%4],x,y);ctx.globalAlpha=1;return l.a>0})}
  }
  const relayout=()=>{layout();opt.onlayout?.(toPx,S);last=0};
  addEventListener('resize',relayout);
  addEventListener('pointermove',e=>{gust=clamp(gust+Math.hypot(e.movementX,e.movementY)*.0016)});
  relayout();requestAnimationFrame(frame);
  return relayout;
}

export const MAPLE={l:['#f0a27c','#e0633d','#c23a22','#8a1f18'],hot:['#e0633d','#c23a22','#9c2519','#5f100d'],dim:['#eee3df','#e6d5cf','#dcc5bd','#cfb1a8'],b:['#8d8580','#5c5450','#2b2523'],p:['#777d80','#4a5054','#23282b'],m:['#a9b57a','#71803f'],g:['#dcdcdc','#bdbdbd']};

export const TREE={w:1.75,h:1,pot:{x:0,y:.86,w:.44,h:.095},limbs:[
  {t:[0,.55],p:[[0,.87,.085],[.02,.74,.056],[-.03,.6,.045],[.02,.46,.034],[0,.33,.022],[.02,.21,.01]]},
  {t:[.2,.7],p:[[-.02,.65,.036],[-.17,.57,.026],[-.33,.53,.017],[-.5,.46,.009]]},
  {t:[.4,.75],p:[[-.33,.53,.014],[-.39,.42,.01],[-.42,.31,.006]]},
  {t:[.28,.7],p:[[0,.57,.032],[.15,.55,.022],[.32,.5,.014],[.42,.47,.008]]},
  {t:[.42,.75],p:[[.02,.42,.02],[.15,.38,.013],[.27,.32,.007]]}],
  pads:[{id:'athena',x:-.3,y:.49,rx:.25,ry:.105},{id:'seer',x:-.43,y:.275,rx:.14,ry:.065},{id:'relicore',x:.42,y:.46,rx:.21,ry:.09},{id:'asciify-ps',x:.29,y:.3,rx:.115,ry:.052},{id:'agent-presence',x:.01,y:.17,rx:.15,ry:.075,label:-.045}]};

// Scene width that leaves room for the 200px labels on wide screens; narrow screens list them below instead.
export const sceneWidth=w=>w<1100?1.36:1.34*w/(w-430);

if(typeof document!=='undefined'&&document.querySelector('.tree')){
  const tree=document.querySelector('.tree'),canvas=tree?.querySelector('canvas'),labels=[...document.querySelectorAll('.branch')];
  if(canvas)bonsai(canvas,{...TREE,mound:true,pal:MAPLE,get w(){return sceneWidth(document.documentElement.clientWidth)}},{
    hot:()=>(document.querySelector('.branch:hover')||document.querySelector('.branch:focus-visible'))?.dataset.id,
    ongrown:()=>tree.classList.add('is-grown'),
    onlayout(toPx){
      for(const el of labels){const p=TREE.pads.find(p=>p.id===el.dataset.id),side=el.classList.contains('branch--left')?-1:1;
      const[x,y]=toPx(p.x+side*p.rx*1.13,p.y+(p.label??-.01));el.style.left=x+side*10+'px';el.style.top=y+canvas.offsetTop+'px'}}
  });
}
