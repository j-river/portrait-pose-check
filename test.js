import test from 'node:test'
import assert from 'node:assert/strict'
import { checkPortrait as check } from './index.js'
test('centered',()=>assert.deepEqual(check(600,800,[200,300],[400,300]),{rollDeg:0,offsetPct:0,eyeDistancePx:200}))
test('order independent',()=>assert.deepEqual(check(500,500,[30,40],[40,50]),check(500,500,[40,50],[30,40])))
test('slope',()=>assert.equal(check(100,200,[10,30],[30,10]).rollDeg,-45))
test('offset',()=>assert.equal(check(100,200,[65,30],[85,10]).offsetPct,25))
test('invalid',()=>{for(const p of [[0,3],[1,100],[NaN,1],[-1,2],null])assert.throws(()=>check(100,100,[0,0],p),RangeError)})

import {portraitCrop} from './crop.js'
test('sample matches both online preview sizes',()=>{
 const pts=[-58,58].map(d=>[344+1.18*d*Math.cos(.094),310+1.18*d*Math.sin(.094)])
 for(const [ratio,w,h] of [[.8,556,695],[1,567,567]]){
  const crop=portraitCrop(648,864,...pts,ratio)
  assert.deepEqual([crop.width,crop.height],[w,h])
  assert.ok(Math.abs(crop.rotation+.094)<1e-10)
 }
})
test('corners stay in bounds across tilts and eye heights',()=>{
 for(const delta of [-180,-32,0,40,180]) for(const f of [.3,.4,.55]) for(const ratio of [.8,1]){
  const r=portraitCrop(900,800,[260,330],[510,330+delta],ratio,f)
  assert.equal(r.width/r.height,ratio)
  const c=Math.cos(r.rotation),s=Math.sin(r.rotation)
  for(const u of [-r.width/2,r.width/2])for(const v of [-r.targetY,r.height-r.targetY]){
   const x=r.x+c*u+s*v,y=r.y-s*u+c*v
   assert.ok(x>=-1e-8 && x<=900+1e-8 && y>=-1e-8 && y<=800+1e-8)
  }
 }
})
test('invalid crop and edge cases',()=>{
 for(const args of [[1,NaN],[1,.1],[.4,.4]])assert.throws(()=>portraitCrop(500,500,[140,200],[300,200],...args),RangeError)
 assert.throws(()=>portraitCrop(500,500,[140,1],[300,1]),RangeError)
})
