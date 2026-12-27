import './arbor.js'
import {attempts,alphabet,adjacent,read,locate,address,parse,wander} from './garden.js'

const $=id=>document.getElementById(id)
const view=$('view'), garden=$('mugen')
const say=text=>$('notice').textContent=text
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let page=locate('i was here'), worker, pause, phrase='', edition=0
function button(parent,label,fn,style=''){
  const el=document.createElement('button')
  el.textContent=label
  el.onclick=fn
  el.className=style
  parent.append(el)
  return el
}
function stop(){
  worker?.terminate()
  worker=pause=null
}
function panel(name,markup){
  stop()
  $("trials").hidden=true
  say('')
  for(const tab of ['search','wander','observe','collection'])
    $(tab).setAttribute('aria-pressed',tab===name)
  view.innerHTML=markup
}
function focus(el){
  el.focus({preventScroll:true})
  el.scrollIntoView({block:'nearest'})
}
function locationLabel(p){
  return 'Grove '+p.tree.slice(0,5)+' · '+p.tree.slice(-4)+p.leaf.toString(29)
}
function form(observing=false){
  panel(observing?'observe':'search','')
  addSearch(observing)
}
function addSearch(observing=false,again=false){
  const max=320
  view.insertAdjacentHTML('beforeend','<form><label for="words">'+(observing?(again?'Observe again':'Wait for chance to spell a word.'):again?'Search again':'Search the garden')+'</label><div class="m-field"><input id="words" autocomplete="off" spellcheck="false" placeholder="'+(observing?'zen':'i was here')+'"><button class="action">'+(observing?'Start':'Find')+' →</button></div><p class="m-small" id="hint"></p></form>')
  const input=$('words')
  input.value=again?'':observing?'zen':phrase
  if(again)input.placeholder=observing?'another word':'another phrase'
  function validate(){
    input.value=input.value.replace(/[A-Z]/g,c=>c.toLowerCase())
    const text=input.value
    const bad=text.match(/[^a-z ,.]/u)
    $('hint').textContent=bad?'Unsupported character “'+bad[0]+'”':text.length+' / '+max+' · a–z, spaces, commas and periods'
    const valid=!bad&&text.trim()&&text.length<=max
    if(valid&&observing){
      const odds=text.length<=8?(29**text.length).toLocaleString():'29^'+text.length
      say('Chance per attempt: 1 in '+odds+'.'+(text.length>=9?' A match is unlikely in a short run. Use Search for an instant result.':''))
    }else say('')
    return valid
  }
  input.oninput=validate
  validate()
  input.form.onsubmit=e=>{
    e.preventDefault()
    if(!validate()){say('Enter 1–'+max+' supported characters, including at least one non-space.');return}
    if(observing)observe(input.value)
    else plant(input.value)
  }
}
function plant(text,n=0){
  phrase=text
  edition=n
  page=locate(text,n)
  open(page)
  if(!motion.matches)shuffle(view.querySelector('.m-page'))
}

// Measure the final, wrapped text once. Only the decorative letter flips change.
function shuffle(box){
  const bounds=box.getBoundingClientRect(), style=getComputedStyle(box)
  const line=parseFloat(style.lineHeight)
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  const ratio=devicePixelRatio||1
  canvas.width=Math.ceil(bounds.width*ratio)
  canvas.height=Math.ceil(bounds.height*ratio)
  const ctx=canvas.getContext('2d')
  ctx.scale(ratio,ratio)
  ctx.font=style.fontSize+' '+style.fontFamily
  ctx.textBaseline='middle'
  const reader=document.createTreeWalker(box,NodeFilter.SHOW_TEXT)
  const cells=[],range=document.createRange()
  while(reader.nextNode()){
    const node=reader.currentNode
    for(let i=0;i<node.length;i++){
      range.setStart(node,i)
      range.setEnd(node,i+1)
      const r=range.getBoundingClientRect()
      const row=Math.floor((r.top-bounds.top+r.height/2)/line)
      // Each cell toggles between two distinct letters before locking in.
      const a=Math.floor(Math.random()*26)
      const b=(a+1+Math.floor(Math.random()*25))%26
      cells.push({x:r.left-bounds.left,y:row*line,char:node.data[i],
        pair:[alphabet[a],alphabet[b]],period:118+Math.random()*48,
        end:640+row*118+(r.left-bounds.left)/bounds.width*100+Math.random()*110})
    }
  }
  box.append(canvas)
  const start=performance.now()
  const duration=Math.max(...cells.map(c=>c.end))
  function flip(now){
    if(!box.isConnected)return
    const elapsed=now-start
    if(motion.matches||box.clientWidth!==Math.round(bounds.width)||elapsed>=duration){
      canvas.remove()
      if(!motion.matches)box.querySelector('mark').animate([
        {backgroundColor:'#fff',color:'#000'},{backgroundColor:'#000',color:'#fff'}
      ],{duration:230,easing:'ease-out'})
      return
    }
    ctx.fillStyle='#fff'
    ctx.fillRect(0,0,bounds.width,bounds.height)
    for(const {x,y,char,end,period,pair} of cells){
      const remaining=Math.max(0,(end-elapsed)/period)
      const step=Math.round(remaining)
      // Fold to a horizontal edge, swap at the midpoint, then unfold.
      const height=Math.min(1,Math.abs(Math.cos(Math.PI*remaining))*1.35)
      ctx.save()
      ctx.translate(x,y+line/2)
      ctx.scale(1,height)
      ctx.fillStyle=step===0?style.color:step%2?'#151515':'#777'
      ctx.fillText(step===0?char:pair[step%2],0,0)
      ctx.restore()
    }
    requestAnimationFrame(flip)
  }
  flip(start)
}
function open(next,record=true){

  page=next
  if(record)history.pushState({mugen:address(page)},'','#mugen')
  panel(page.length?'search':'wander','<div class="m-row"><button id="prev" aria-label="Previous page">←</button><button class="m-small" id="location" aria-expanded="false" aria-controls="full-address"></button><button id="next" aria-label="Next page">→</button></div><div id="full-address" class="m-small" hidden></div><div class="m-page" tabindex="-1"></div><div class="m-row" id="actions"></div><p class="m-small">Anyone with a link can read this page.</p>')
  const text=read(page), box=view.querySelector('.m-page')
  if(page.length){
    const mark=document.createElement('mark')
    mark.textContent=text.slice(page.start,page.start+page.length)
    box.append(text.slice(0,page.start),mark,text.slice(page.start+page.length))
  }else box.textContent=text
  $('location').textContent=locationLabel(page)+' ⌄'
  $('location').title='Show full garden address'
  $('full-address').textContent=address(page)
  $('location').onclick=()=>{
    const details=$('full-address')
    details.hidden=!details.hidden
    $('location').setAttribute('aria-expanded',!details.hidden)
    $('location').textContent=locationLabel(page)+(details.hidden?' ⌄':' ⌃')
  }
  for(const [id,d] of [['prev',-1],['next',1]])$(id).onclick=()=>open(adjacent(page,d))
  if(page.length&&phrase&&read(page).slice(page.start,page.start+page.length)===phrase&&phrase.length<320)
    button($('actions'),'New path',()=>plant(phrase,edition+1))
  button($('actions'),'Save',()=>save(address(page)))
  button($('actions'),'Copy link',async()=>{
    const url=location.href.split('#')[0]+address(page)
    try{await navigator.clipboard.writeText(url);say('Link copied.')}
    catch{window.prompt('Copy this link',url)}
  },'action')
  addSearch(false,true)
  if(record)focus(box)
}
const key='mugen-herbarium-v1'
function saved(){
  return JSON.parse(localStorage.getItem(key)||'[]').filter(s=>typeof s==='string'&&parse(s))
}
function save(link,remove=false){
  try{
    const items=saved().filter(s=>s!==link)
    if(!remove)items.unshift(link)
    localStorage.setItem(key,JSON.stringify(items))
    if(remove)collection()
    else say('Saved to your herbarium on this device.')
  }catch{say('Storage unavailable. Copy a link to keep this page.')}
}
function collection(){
  panel('collection','<p>Herbarium</p><p class="m-small">Saved in this browser until you clear site data.</p>')
  try{
    const items=saved()
    if(!items.length)say('Open a page and choose Save to keep it here.')
    for(const link of items){
      const p=parse(link), row=document.createElement('div')
      row.className='m-row'
      view.append(row)
      button(row,locationLabel(p),()=>open(p))
      button(row,'Remove',()=>save(link,true))
    }
  }catch{say('Storage unavailable.')}
}
function historyGrid(seed,target){
  const size=Math.min(180,Math.floor(5400/target.length)), fmt=n=>n.toLocaleString()
  let total=0,first=1,follow=true,matched=false
  $('trials').hidden=false
  for(const id of ['earlier','later','latest'])$(id).disabled=true
  $('attempt').value=''
  $('samples').replaceChildren()
  $('range').textContent=''
  $('latest').textContent='Latest'
  $('samples').style.setProperty('--width',(target.length+3)+'ch')
  function show(start,highlight=0){
    if(!total)return
    first=Math.max(1,start)
    const last=Math.min(total,first+size-1)
    $('range').textContent=fmt(first)+' – '+fmt(last)+' of '+fmt(total)
    $('earlier').disabled=first===1
    $('later').disabled=last===total
    $('latest').disabled=follow
    const cells=attempts(seed,target.length,first,last).map((text,i)=>{
      const n=first+i
      const cell=document.createElement('span')
      cell.textContent=text.replaceAll(' ','·')
      cell.title='Attempt '+fmt(n)
      if(matched&&n===total)cell.className='hit'
      else if(n===highlight)cell.className='selected'
      else if(text[0]===target[0])cell.className='prefix'
      return cell
    })
    $('samples').replaceChildren(...cells)
    $('samples').scrollTop=follow?$('samples').scrollHeight:0
  }
  $('earlier').onclick=()=>{follow=false;show(first-size)}
  $('later').onclick=()=>{follow=false;show(first+size)}
  $('latest').onclick=()=>{follow=true;show(total-size+1)}
  $('jump').onsubmit=e=>{
    e.preventDefault()
    if(!total)return
    follow=false
    const n=$('attempt').valueAsNumber
    show(Math.floor((n-1)/size)*size+1,n)
    $('samples').querySelector('.selected,.hit')?.scrollIntoView({block:'nearest'})
  }
  return (count,hit)=>{
    total=count
    matched=hit
    $('attempt').max=total
    if(hit){follow=true;$('latest').textContent='Match'}
    if(follow)show(total-size+1)
    else {
      $('later').disabled=first+size>total
      $('range').textContent=$('range').textContent.split(' of ')[0]+' of '+fmt(total)
    }
  }
}
function observe(target){
  panel('observe','<p id="target"></p><div class="m-sample" id="sample"></div><p class="m-small" id="stats"></p><div class="m-row" id="actions"></div>')
  $('target').textContent='Looking for “'+target+'”'
  const w=worker=new Worker(new URL('./observe.js',import.meta.url),{type:'module'})
  const seed=crypto.getRandomValues(new Uint32Array(4))
  const refresh=historyGrid(seed,target)
  button($('actions'),'View attempts ↓',()=>$('trials').scrollIntoView())
  let paused=false
  const toggle=button($('actions'),'Pause',()=>{
    paused=!paused
    toggle.textContent=paused?'Resume':'Pause'
    w.postMessage(paused?null:{target,seed})
  })
  pause=()=>{if(!paused)toggle.click()}
  const stopButton=button($('actions'),'Stop',()=>form(true))
  w.onerror=()=>{stop();form(true);say('Unable to start the observer.')}
  w.onmessage=({data})=>{
    if(w!==worker)return
    const {best,count,elapsed,sample,hit}=data
    refresh(count,hit)
    $('sample').textContent=sample
    const logMean=target.length*Math.log10(29)+Math.log10(Math.max(.001,elapsed)/count/1000)
    const mean=logMean>8?'~10^'+Math.round(logMean):(10**logMean).toPrecision(3)
    $('stats').textContent=count.toLocaleString()+' attempts · '+(elapsed/1000).toFixed(2)+'s computing · best prefix '+best+'/'+target.length+' · mean '+mean+'s of compute time'
    if(hit){
      stop()
      toggle.remove()
      stopButton.remove()
      addSearch(true,true)
      say('Random match found. Search can build a page around it.')
      button($('actions'),'Find this match →',()=>plant(target),'action')
    }
  }
  w.postMessage({target,seed})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause?.()})
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause?.()}).observe(garden)
$('collection').onclick=collection
$('wander').onclick=()=>open(wander())
$('observe').onclick=()=>form(true)
$('search').onclick=()=>form()
$('guide').onclick=()=>{
  panel('guide','<p>Every arrangement of 320 letters, spaces, commas and periods has a place here. The arrows travel through all 29<sup>320</sup> possible pages. Select the grove label to see the full address.</p><p>Search surrounds your words with letters and calculates the address. Wander picks a random page. Observe draws fresh strings until one matches by chance.</p><p class="m-small">Each extra character makes a match 29 times less likely. Inspired by Jorge Luis Borges and The Library of Babel.</p>')
  button(view,'Return to search',()=>form(),'action')
}
function route(){
  const hash=location.hash
  const link=hash.startsWith('#mugen/')?hash:history.state?.mugen
  if(link){
    const p=parse(link)
    if(p)open(p,false)
    else{form();say('Invalid page address. Try Wander for a new page.')}
    garden.scrollIntoView({behavior:'instant'})
  }else form()
}
route()
addEventListener('popstate',route)
