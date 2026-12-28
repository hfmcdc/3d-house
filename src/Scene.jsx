import {useEffect,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {Html} from '@react-three/drei'
import {boxes,slabs,steps,rooms,tints,tryMove,H} from './house'

function Box({x0,x1,y0,y1,d0,d1,c}) {
  return <mesh position={[(x0+x1)/2,(y0+y1)/2,-(d0+d1)/2]} castShadow receiveShadow>
    <boxGeometry args={[x1-x0,y1-y0,d1-d0]}/>
    <meshStandardMaterial color={c} transparent={c==='#8ec5d6'} opacity={c==='#8ec5d6'?.4:1}/>
  </mesh>
}
export function House({level,onRoom}) {
  const see = f => f <= level
  return <group>
    {slabs.filter(s=>see(s[0])).map(([f,x0,x1,d0,d1,t],i)=><Box key={'s'+i} {...{x0,x1,d0,d1}} y0={t-.14} y1={t} c={f===0?'#7f8b6c':f===2?'#a9a49a':'#c9b79c'}/>)}
    <Box x0={-.1} x1={4.95} d0={4.3} d1={18.7} y0={0} y1={.012} c="#cbb89a"/>
    <Box x0={.9} x1={4.95} d0={-.1} d1={4.3} y0={0} y1={.014} c="#cbb89a"/>
    <Box x0={-1.3} x1={5.35} d0={-4.1} d1={-.1} y0={0} y1={.01} c="#9b5a45"/>
    <Box x0={-3} x1={7} d0={-7} d1={-4.3} y0={-.12} y1={-.02} c="#444a4d"/>
    {tints.filter(t=>see(t[0])).map(([f,x0,x1,d0,d1,c],i)=>{const y=f===2?5.6:f*H; return <Box key={'c'+i} {...{x0,x1,d0,d1,c}} y0={y} y1={y+.02}/>})}
    {boxes.filter(b=>see(b.f)&&b.c==='#f1eee6').map((b,i)=><Box key={'h'+i} {...b} y0={b.y1} y1={b.y1+.015} c="#4a3f3a"/>)}
    {steps.filter(s=>see(s[0])).map(([,x0,x1,d0,d1,t],i)=><Box key={'t'+i} {...{x0,x1,d0,d1}} y0={t-.2} y1={t} c="#8a5a36"/>)}
    {boxes.filter(b=>see(b.f)).map((b,i)=><Box key={i} {...b}/>)}
    <mesh position={[2,.45,3]} castShadow><cylinderGeometry args={[.6,.6,.9,24,1,true]}/><meshStandardMaterial color="#8d4f3c" side={2}/></mesh>
    <mesh position={[2,.3,3]} rotation-x={-Math.PI/2}><circleGeometry args={[.58,24]}/><meshStandardMaterial color="#1d4d5c"/></mesh>
    {[...Array(12)].map((_,i)=>[-1,i*1.3+5]).concat([...Array(6)].map((_,i)=>[i*1.1-.6,19]),[[-.8,-3.5]],[...Array(6)].map((_,i)=>[5.15,-3.8+i*.6]))
      .map(([x,d],i)=><mesh key={'g'+i} position={[x,.35,-d]} castShadow><icosahedronGeometry args={[x>5?.18:.35,1]}/><meshStandardMaterial color={i%2?'#3f6b3a':'#557f3f'} flatShading/></mesh>)}
    {onRoom && [[0,'Existing well','',2,-3],[0,'Parking','',4.4,-2],[0,'Rear yard','',-.7,12],[0,'Stairs','riser 16.33',.6,6.5],...rooms].filter(r=>r[0]===level).map((r,i)=><Html key={level+'-'+i} center position={[r[3],level*H+1.2,-r[4]]} zIndexRange={[5,0]}>
      <button className="b" style={{fontSize:11,whiteSpace:'nowrap',padding:'2px 6px'}} onClick={()=>onRoom(r)}><b>{r[1]}</b>{r[2] && <><br/>{r[2]}</>}</button></Html>)}
  </group>
}

// spawn points: [x, d, y, yaw]
const START = [[-.5,3.75,0,-Math.PI/2],[3,8,H,0],[3.8,5,2*H,0]]
export function Walker({level,input}) {
  const camera = useThree(s=>s.camera), gl = useThree(s=>s.gl)
  const p = useRef({})
  useEffect(()=>{
    const [x,d,y,yaw] = START[Math.min(level,2)]
    p.current = {x,d,y,yaw,pitch:0,eye:y}
    camera.rotation.order='YXZ'
  },[level,camera])
  useEffect(()=>{
    const el = gl.domElement, keys = input.current.keys
    let last = null
    const kd = e => { keys[e.code]=true; if(e.code.startsWith('Arrow')) e.preventDefault() }
    const ku = e => { keys[e.code]=false }
    const clear = () => Object.keys(keys).forEach(k=>keys[k]=false)
    const down = e => { if(!last){ last={id:e.pointerId,x:e.clientX,y:e.clientY}; el.setPointerCapture(e.pointerId) } }
    const move = e => { if(last?.id!==e.pointerId) return
      const s=p.current; s.yaw-=(e.clientX-last.x)*.005; s.pitch=Math.max(-1.2,Math.min(1.2,s.pitch-(e.clientY-last.y)*.004))
      last.x=e.clientX; last.y=e.clientY }
    const up = e => { if(last?.id===e.pointerId) last=null }
    const on = [[window,'keydown',kd],[window,'keyup',ku],[window,'blur',clear],[el,'pointerdown',down],[el,'pointermove',move],[el,'pointerup',up],[el,'pointercancel',up]]
    on.forEach(([t,n,f])=>t.addEventListener(n,f))
    return ()=>{ on.forEach(([t,n,f])=>t.removeEventListener(n,f)); clear() }
  },[gl,input])
  useFrame((_,dt)=>{
    const s=p.current, k=input.current.keys, j=input.current.joy
    const fwd = (k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)-j.y
    const side = (k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+j.x
    const v = Math.min(dt,.05)*1.8, sin=Math.sin(s.yaw), cos=Math.cos(s.yaw)
    const dx = (-sin*fwd+cos*side)*v, dd = (cos*fwd+sin*side)*v
    let t = tryMove(s.x+dx,s.d,s.y); if(t!==null){s.x+=dx;s.y=t}
    t = tryMove(s.x,s.d+dd,s.y); if(t!==null){s.d+=dd;s.y=t}
    s.eye += (s.y-s.eye)*Math.min(1,dt*12)
    camera.position.set(s.x,s.eye+1.55,-s.d)
    camera.rotation.set(s.pitch,s.yaw,0)
  })
  return null
}
