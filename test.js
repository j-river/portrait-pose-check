import test from 'node:test'
import assert from 'node:assert/strict'
import { checkPortrait as check } from './index.js'
test('centered',()=>assert.deepEqual(check(600,800,[200,300],[400,300]),{rollDeg:0,offsetPct:0,eyeDistancePx:200}))
test('order independent',()=>assert.deepEqual(check(500,500,[30,40],[40,50]),check(500,500,[40,50],[30,40])))
test('slope',()=>assert.equal(check(100,200,[10,30],[30,10]).rollDeg,-45))
test('offset',()=>assert.equal(check(100,200,[65,30],[85,10]).offsetPct,25))
test('invalid',()=>{for(const p of [[0,3],[1,100],[NaN,1],[-1,2],null])assert.throws(()=>check(100,100,[0,0],p),RangeError)})
