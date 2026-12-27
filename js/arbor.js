import {stream} from './garden.js'
import {sceneWidth} from './bonsai.js'

const art=document.getElementById('arbor')
const panel=document.querySelector('.m-panel')
const tree=document.querySelector('.tree canvas')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const layers=['far','middle','near'].map(name=>{
  const pre=document.createElement('pre')
  pre.className=name
  art.append(pre)
  return pre
})
let update,visible=false,timer,gust=0
function compose(){
  const random=stream('mugen-ivy-1')
  const pick=s=>s[Math.floor(random()*s.length)]
  const box=art.parentElement.getBoundingClientRect()
  const field=panel.getBoundingClientRect()
  const probe=document.createElement('span')
  probe.textContent='0000000000'
  art.append(probe)
  const cw=probe.getBoundingClientRect().width/10
  probe.remove()
  const ch=parseFloat(getComputedStyle(art).lineHeight)
  const width=document.documentElement.clientWidth
  const size=Math.min(tree.clientHeight,tree.clientWidth/sceneWidth(width))
  // Align the first root baseline with the last painted trunk row.
  // Rounding the whole overlay to a row used to leave up to 13px of air.
  const pitch=Math.min(11,Math.max(5.5,size/82))
  const end=tree.clientHeight/2+.406*size
  const trunkBottom=tree.getBoundingClientRect().top+Math.floor(end/pitch+.5)*pitch
  const join=width>=1100?trunkBottom-2:document.getElementById('mugen').getBoundingClientRect().top
  const rows=Math.ceil((box.bottom-join)/ch)
  const half=Math.floor(box.width/cw/2)
  const crown=Math.round((box.top-join)/ch)
  const sideSpace=(box.width-field.width)/2
  const gutter=Math.min(80,sideSpace*.34)
  const clear=(field.width/2+gutter)/cw
  const top=(field.top-join)/ch
  const bottom=(field.bottom-join)/ch
  art.style.height=(box.bottom-join)+'px'
  art.style.setProperty('--bridge',crown*ch+'px')
  const grid=layers.map(()=>Array.from({length:rows},()=>Array(half*2+1).fill(' ')))
  const strands=[]
  function put(z,x,y,char){
    x=Math.round(x);y=Math.round(y)
    const a=Math.abs(x)
    if(a>=half||y<0||y>=rows)return
    if(y<crown&&a>half-17)return
    // An elliptical vault meets the straight sides with a vertical tangent.
    const t=Math.max(0,Math.min(1,(y-3)/Math.max(10,top-4)))
    if(a<(clear+1)*Math.sqrt(t*(2-t)))return
    const gap=Math.max(top-y,y-bottom,0)
    if(a<clear+(2-z)*.6&&gap<2)return
    if(gap<6&&a<clear+3&&Math.sin(x*38+y*97)<.35)return
    for(let k=z+1;k<3;k++)if(grid[k][y][half+x]!==' ')return
    for(let k=0;k<z;k++)grid[k][y][half+x]=' '
    grid[z][y][half+x]=char
  }
  // Each spray has a central vein, a serrated silhouette and a few loose tips.
  function spray(z,x,y,r){
    for(let j=-r;j<=r;j++)for(let i=-2*r;i<=2*r;i++){
      const q=(i*i*.32+j*j)/(r*r)
      if(q+random()*.44>1.1)continue
      put(z,x+i,y+j,pick(q<.34?'o%#&8':q<.72?'*+ox;':'.,:'))
    }
  }
  for(const sign of [-1,1]){
    const spread=width>=1100?Math.max(5,.105*size/cw):3
    // The main roots fan out from the mound, splitting into tapered boughs.
    for(let b=0;b<6;b++){
      const base=width>=1100?Math.round(spread*(1-b/5)):0
      const reach=(half-base)*(b===0?1:.42+random()*.58)
      const height=crown+2+b*1.65
      const phase=random()*6
      for(let i=0;i<=reach*4;i++){
        const f=i/(reach*4),x=base+i/4
        const y=height*(1-Math.pow(1-f,3.2))+(Math.sin(9*f+phase)*1.8+f)*f
        const r=(1-f)*(b<2?2.6:1.35)
        for(let j=-Math.floor(r);j<=r;j++)
          put(b%3===2?1:2,sign*x,y+j,pick(y<4?'~==+/%#':j<0?'~:=+':j>0?'%#@&':f<.5?'%x=+#':'-=~:'))
        if(i%8===0&&random()<.42)spray(1,sign*x,y-1,1+random()*1.7)
      }
    }
    // Receding arches curve down to either side of the central reading space.
    for(let depth=0;depth<3;depth++){
      const radius=clear+(half-clear)*(.18+.35*depth)
      const high=crown+3+(2-depth)*3.2
      const drop=Math.max(6,top-high+6)
      for(let j=0;j<=radius*3;j++){
        const a=j/(radius*3)*Math.PI/2
        const x=Math.sin(a)*radius,y=high+drop*(1-Math.cos(a))
        put(depth,sign*x,y,pick('=~-+'))
        if(j%9===0)spray(depth,sign*x,y,1+random()*1.6)
      }
      for(let j=0;j<rows-high-drop-2;j++){
        const y=high+drop+j,x=radius+Math.sin(j*.21)*1.2
        put(depth,sign*x,y,pick('|!i:'))
        if(j%5===0)spray(depth,sign*x,y,1+random()*1.9)
      }
    }
    // Hang individual tendrils from the lowest solid point in the canopy.
    for(let x=2;x<half-1;x+=2+Math.floor(random()*4)){
      const z=Math.floor(random()*3)
      let y=Math.floor(Math.min(top-4,crown+14))
      while(y>0&&!grid.some(g=>g[y][half+sign*x]!==' '))y--
      if(!y)continue
      const length=Math.floor((x<clear+1?top-y-3:rows-y-2)*(.55+random()*.45))
      if(length<2)continue
      const phase=random()*6
      const parts=Array.from({length},(_,i)=>({
        direction:i%3?0:(random()<.5?1:-1),
        bud:pick('o*%+'),stem:pick('|||!:')
      }))
      strands.push({x:sign*x,y,z,phase,parts})
      if(x>clear)for(let j=1;j<length*.53;j+=4+Math.floor(random()*6))
        spray(z,sign*x+Math.sin(j*.35+phase)*2,y+j,1+random()*1.8)
    }
  }
  // Pale gaps separate the receding ribs from the leaves.
  const count=Math.max(1,Math.min(4,Math.floor((half-clear)/7)))
  for(let i=0;i<count;i++){
    const f=(i+1)/count
    const radius=clear+1+(half-clear-3)*f**1.4
    const apex=crown+1+(1-f)*Math.max(3,(top-crown-3)*.48)
    const spring=top+2+(1-f)*4
    const foot=Math.round(rows*(.72+.26*((radius-clear)/(half-clear))**.72))
    const z=Math.round(f*2)
    for(const sign of [-1,1]){
      let previous=0
      for(let y=Math.ceil(apex);y<=foot;y++){
        const t=Math.min(1,(y-apex)/(spring-apex))
        const x=Math.round(radius*Math.sqrt(t*(2-t)))
        const inner=Math.max(0,Math.min(1,(y-3)/Math.max(10,top-4)))
        const from=Math.max(Math.ceil((clear+1)*Math.sqrt(inner*(2-inner))),Math.min(x,previous+1))
        for(let a=from;a<=x;a++){
          const col=half+sign*a
          if(col<1||col>=half*2)continue
          for(const g of grid){
            g[y][col]=' '
            g[y][col-sign]=' '
          }
          grid[z][y][col]=a<x?'_':previous===x?'|':sign===1?'\\':'/'
        }
        previous=x
      }
      if(i===0)for(let a=Math.ceil(clear);a<half;a++){
        const y=Math.round(rows*(.72+.26*((a-clear)/(half-clear))**.72))
        put(1,sign*a,y,'_')
      }
    }
  }
  const fixed=grid.map(g=>g.map(r=>r.join('')))
  const lines=layers.map((layer,z)=>{
    layer.replaceChildren()
    return fixed[z].map(text=>{
      const line=document.createElement('div')
      line.textContent=text
      layer.append(line)
      return line
    })
  })
  update=time=>{
    for(let z=0;z<3;z++)grid[z]=fixed[z].map(row=>row.split(''))
    for(const {x,y,z,phase,parts} of strands){
      let prev=x
      parts.forEach(({direction,bud,stem},i)=>{
        const row=y+i+1
        const wind=Math.sin(time*.0025+phase+i*.08)*i/parts.length
        const col=Math.round(x+Math.sin(i*.31+phase)*Math.min(2,i*.45)+wind*(1.5+gust))
        const draw=(a,r,c)=>{
          if(grid[z][r]?.[half+a]===' '&&(Math.abs(a)>clear+1||r<top-2))put(z,a,r,c)
        }
        draw(col,row,prev===col?stem:col>prev?'\\':'/')
        if(direction){
          draw(col+direction,row,direction>0?'/':'\\')
          draw(col+2*direction,row-1,bud)
          draw(col+direction,row-1,':')
        }
        prev=col
      })
    }
    grid.forEach((g,z)=>g.forEach((row,i)=>{
      const text=row.join('')
      if(lines[z][i].textContent!==text)lines[z][i].textContent=text
    }))
  }
  update(0)
}
art.parentElement.addEventListener('pointermove',event=>{
  gust=Math.min(1.2,gust+Math.hypot(event.movementX,event.movementY)*.003)
})
function animate(){
  clearInterval(timer)
  if(visible&&!motion.matches&&!document.hidden)timer=setInterval(()=>{
    gust*=.9
    update?.(performance.now())
  },70)
}
const resize=new ResizeObserver(compose)
for(const el of [panel,tree,art.parentElement])resize.observe(el)
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(entry.intersectionRatio>=.2)art.classList.add('growing')
  animate()
},{threshold:[0,.2]}).observe(art)
motion.addEventListener('change',animate)
document.addEventListener('visibilitychange',animate)
compose()
