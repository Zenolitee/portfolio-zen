import test from 'node:test'
import assert from 'node:assert/strict'
import {attempts,trialDigits,adjacent,read,locate,address,parse,batch,alphabet} from '../js/garden.js'

test('all sibling leaves round-trip on both boundary trees',()=>{
  for(const tree of ['0'.repeat(319),'s'.repeat(319)]){
    const pages=new Set()
    for(let leaf=0;leaf<29;leaf++){
      const text=read({tree,leaf})
      pages.add(text.slice(0,300))
      assert.deepEqual(locate(text),{tree,leaf,start:0,length:320})
    }
    assert.equal(pages.size,29)
  }
})
test('highlighted links retain spaces, exact position and page',()=>{
  for(const text of [' i was  here ','abc'.repeat(106)+'..',alphabet]){
    const p=locate(text)
    assert.deepEqual(parse(address(p)),p)
    assert.equal(read(p).slice(p.start,p.start+p.length),text)
  }
  assert.equal(locate('i was here').tree.slice(0,6),'15sj87')
})
test('malformed and out-of-range links are rejected',()=>{
  const base='#mugen/v1/'+'0'.repeat(319)
  for(const suffix of ['/29','/1/319/2','/1/0/0','0/1','/-1','/2/0/321'])
    assert.equal(parse(base+suffix),null)
})
test('observer counts complete trials up to the first exact match',()=>{
  const draws=[1,0,0,0,0,1]
  assert.deepEqual(batch('ab',()=>draws.shift()),{count:3,best:2,sample:'ab',hit:true})
})
test('arrows cross tree boundaries and reverse exactly',()=>{
  const first={tree:'0'.repeat(319),leaf:0}
  let p=first
  for(let i=0;i<29;i++)p=adjacent(p,1)
  assert.deepEqual(p,{tree:'0'.repeat(318)+'1',leaf:0})
  assert.deepEqual(adjacent(p,-1),{...first,leaf:28})
  assert.deepEqual(adjacent(first,-1),{tree:'s'.repeat(319),leaf:28})
  assert.deepEqual(adjacent(adjacent(first,-1),1),first)
})

test('attempt history replays the worker across batch boundaries',()=>{
  const seed=[4,7,12,51],target='abcdefghij'
  const samples=[]
  for(let block=0;block<2;block++){
    const draw=trialDigits(seed,block)
    let sample=''
    batch(target,()=>{
      const n=draw()
      sample+=alphabet[n]
      if(sample.length===target.length){samples.push(sample);sample=''}
      return n
    })
  }
  assert.deepEqual(attempts(seed,10,9997,10003),samples.slice(9996,10003))
  assert.deepEqual(attempts(seed,10,19821,20000),samples.slice(-180))
})
