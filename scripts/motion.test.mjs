// Run with node --test scripts/motion.test.mjs after building the site.
import assert from 'node:assert/strict'
import test from 'node:test'
import {animationClock,motionScale} from '../dist/motion.js'
import {anglerMotion,jointCount,joints,swimPose} from '../dist/swim.js'
import {fishPoint,lure} from '../dist/angler.js'
import {bathydevius} from '../dist/bathydevius.js'
import {Renderer} from '../dist/renderer.js'
import {Cloud} from '../dist/cloud.js'
import {mantis} from '../dist/shrimp.js'
import {escapeMotion} from '../dist/barreleye.js'

const rates=[5,24,30,60,90,120,144,165,240]
function close(actual,expected,tolerance=1e-8){
  assert.ok(Math.abs(actual-expected)<tolerance,`${actual} vs ${expected}`)
}

test('slow frames count, hidden tabs pause, and reduced motion changes rate without jumping',()=>{
  const clock=animationClock()
  for(const ms of [0,8,18,250,284,1000])close(clock.tick(ms,false).time,ms/1000)
  clock.pause()
  assert.deepEqual(clock.tick(32000,false),{time:1,dt:0,elapsed:0})
  close(clock.tick(33000,true).time,1.68)
  close(clock.tick(34000,false).time,2.68)
})

test('lure follows the same timeline at different frame rates, including during a turn',()=>{
  function run(rate,gentle){
    const clock=animationClock(),move=anglerMotion(),samples=[]
    for(let i=0;i<=12*rate;i++){
      const {time}=clock.tick(i*1000/rate,gentle)
      const turn=Math.min(1,Math.max(0,i/rate-3))
      const head=move(time,.36*turn,-.05*turn,gentle,1)
      if(i%rate===0)samples.push(head)
    }
    return samples
  }
  for(const gentle of [true,false]){
    const reference=run(120,gentle)
    assert.ok(reference.some(sample=>Math.abs(sample.x)>.1))
    for(const rate of rates){
      run(rate,gentle).forEach((head,i)=>{
        for(const key in head)close(head[key],reference[i][key])
      })
    }
  }
})

test('the sea slug wave covers the same share of screen width in both layouts',t=>{
  let pose
  t.mock.method(Renderer.prototype,'draw',view=>{pose=view.pose})
  const slug=bathydevius({getContext:()=>null})
  function sample(width,slugSize){
    const amount=motionScale(slugSize,width,'slug')
    const samples=[]
    for(let i=0;i<120;i++){
      const time=i/10
      slug(time,.3,amount)
      // The middle spine joint sits at x=0, so its vertical offset
      // measures the wave without the pivot correction at the tips.
      samples.push(pose[16*16+13]*slugSize/width)
    }
    return samples
  }
  const wide=sample(1440,830),narrow=sample(390,430)
  assert.ok(wide.some(wave=>wave>.03))
  wide.forEach((v,i)=>close(v,narrow[i],.01*Math.abs(v)+1e-7))
})

test('projected lure travel stays within 0.2 percentage points of desktop',()=>{
  const bulb=fishPoint(...lure),k=joints.bulb*16
  function travel(share){
    const move=anglerMotion(),amount=motionScale(share,1,'angler')
    const pose=new Float32Array(jointCount*16),xs=[],ys=[]
    const axis=d=>pose[k+12+d]+bulb[0]*pose[k+d]+bulb[1]*pose[k+4+d]+bulb[2]*pose[k+8+d]
    for(let i=0;i<60*60;i++){
      const time=i/60,head=move(time,0,0,false,amount)
      swimPose(time*.69,0,0,pose,0,head.x,head.y)
      const x=axis(0),y=axis(1),z=axis(2)
      const c=Math.cos(head.yaw),s=Math.sin(head.yaw),a=Math.cos(head.pitch),b=Math.sin(head.pitch)
      const depth=c*z-s*x,scale=2.25*head.zoom/(4.5-a*depth-b*y)
      xs.push(share*(scale*(c*x+s*z)+amount*.0112*Math.cos(time*.49)))
      ys.push(share*scale*(a*y-b*depth))
    }
    return [xs,ys].map(axis=>Math.max(...axis)-Math.min(...axis))
  }
  const wide=travel(.51),narrow=travel(.94)
  assert.ok(wide[0]>.03 && wide[1]>.02)
  wide.forEach((v,i)=>close(v,narrow[i],.002))
})

test('barreleye travel and tail cycle use the same timing on compact layouts',()=>{
  for(let i=0;i<180;i++){
    const wide=escapeMotion(i/100,1,0,false)
    const narrow=escapeMotion(i/100,1,0,false,true)
    close(wide.travel,narrow.travel)
    close(wide.cycle,narrow.cycle)
  }
})

test('shrimp waits, accelerates and brakes consistently across frame rates',()=>{
  function run(rate){
    const walk=mantis(new Cloud(),[],2,0),pose=new Float32Array(jointCount*16)
    const samples=[]
    for(let i=0;i<=10*rate;i++){
      const offset=walk(pose,i/rate)
      if(i%rate===0)samples.push(offset)
    }
    return samples
  }
  const reference=run(60)
  assert.ok(reference.some(x=>x<0) && reference.some(x=>x>0))
  for(const rate of [5,30,144,240])assert.deepEqual(run(rate),reference)
})
