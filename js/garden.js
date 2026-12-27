export const alphabet='abcdefghijklmnopqrstuvwxyz ,.'
export function stream(key){
  let state=2166136261
  for(const ch of key)state=Math.imul(state^ch.charCodeAt(0),16777619)
  return ()=>{
    state=(state+0x6D2B79F5)|0
    let n=Math.imul(state^(state>>>15),state|1)
    n^=n+Math.imul(n^(n>>>7),n|61)
    return ((n^(n>>>14))>>>0)/4294967296
  }
}
export function locate(text,edition=0){
  const random=stream('v1/'+text+'/'+edition)
  const start=Math.floor(random()*(321-text.length))
  const chars=Array.from({length:320},()=>alphabet[Math.floor(random()*29)])
  chars.splice(start,text.length,...text)
  const leaf=alphabet.indexOf(chars.pop())
  const offsets=stream('leaf/'+leaf)
  const tree=chars.map(c=>((alphabet.indexOf(c)+Math.floor(offsets()*29))%29).toString(29)).join('')
  return {tree,leaf,start,length:text.length}
}
export function read({tree,leaf}){
  const offsets=stream('leaf/'+leaf)
  return Array.from(tree,c=>alphabet[(parseInt(c,29)+29-Math.floor(offsets()*29))%29]).join('')+alphabet[leaf]
}
export function address({tree,leaf,start,length}){
  return '#mugen/v1/'+tree+'/'+leaf+(length?'/'+start+'/'+length:'')
}
export function parse(hash){
  const match=/^#mugen\/v1\/([0-9a-s]{319})\/(\d{1,2})(?:\/(\d{1,3})\/(\d{1,3}))?$/.exec(hash)
  if(!match)return null
  const [,tree,l,s='0',n='0']=match
  if(+l>28||+s + +n>320||(match[4]&&!+n))return null
  return {tree,leaf:+l,start:+s,length:+n}
}
const bytes=new Uint8Array(8192)
let cursor=bytes.length
export function digit(){
  for(;;){
    if(cursor===bytes.length){crypto.getRandomValues(bytes);cursor=0}
    const b=bytes[cursor++]
    if(b<232)return b%29
  }
}
export function wander(){
  return {tree:Array.from({length:319},()=>digit().toString(29)).join(''),leaf:digit()}
}
export const blockSize=length=>Math.min(10000,Math.floor(100000/length))
export function batch(target,draw=digit){
  const limit=blockSize(target.length)
  let best=0,sample=''
  for(let i=1;i<=limit;i++){
    sample=''
    for(let j=0;j<target.length;j++)sample+=alphabet[draw()]
    let k=0
    while(k<target.length&&sample[k]===target[k])k++
    best=Math.max(best,k)
    if(k===target.length)return {count:i,best,sample,hit:true}
  }
  return {count:limit,best,sample,hit:false}
}

// The existing tree and leaf together form a single 320-digit base-29 address.
export function adjacent({tree,leaf},direction){
  const digits=[...tree,leaf.toString(29)]
  for(let i=digits.length-1;i>=0;i--){
    const value=parseInt(digits[i],29)+direction
    digits[i]=((value+29)%29).toString(29)
    if(value>=0&&value<29)break
  }
  return {leaf:parseInt(digits.pop(),29),tree:digits.join('')}
}

// A fresh run seed and block number let the viewer replay any range.
// sfc32 uses four words of state. Discard the initial mixing rounds.
export function trialDigits(seed,block){
  let [a,b,c,d]=seed
  a^=Math.floor(block/4294967296)
  d^=block
  function word(){
    const t=(a+b+d)|0
    d=(d+1)|0
    a=b^(b>>>9)
    b=(c+(c<<3))|0
    c=(((c<<21)|(c>>>11))+t)|0
    return t>>>0
  }
  for(let i=0;i<16;i++)word()
  return ()=>{
    let n
    do{n=word()}while(n>=4294967296-4294967296%29)
    return n%29
  }
}
export function attempts(seed,length,first,last){
  const size=blockSize(length)
  const result=[]
  let draw
  for(let i=first-1;i<last;i++){
    if(!draw||i%size===0){
      draw=trialDigits(seed,Math.floor(i/size))
      for(let skip=(i%size)*length;skip>0;skip--)draw()
    }
    let sample=''
    for(let j=0;j<length;j++)sample+=alphabet[draw()]
    result.push(sample)
  }
  return result
}
