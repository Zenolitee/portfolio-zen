import {batch,trialDigits,blockSize} from './garden.js'
let timer, seed, target, count=0,best=0,elapsed=0,last
function run(){
  const start=performance.now()
  const result=batch(target,trialDigits(seed,count/blockSize(target.length)))
  count+=result.count
  best=Math.max(best,result.best)
  elapsed+=performance.now()-start
  if(result.hit||performance.now()-last>=100){
    last=performance.now()
    postMessage({...result,count,best,elapsed})
  }
  if(!result.hit)timer=setTimeout(run,4)
}
onmessage=({data})=>{
  clearTimeout(timer)
  if(data){target=data.target;seed=data.seed;last=0;run()}
}
