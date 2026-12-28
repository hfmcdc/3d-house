import {StrictMode,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {House,Walker} from './Scene'
import {H} from './house'
import './index.css'

const FLOORS=['Ground','First','Terrace']
function Joystick({input}) {
  const [k,setK]=useState([0,0])
  const move=e=>{ if(!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r=e.currentTarget.getBoundingClientRect()
    let x=(e.clientX-r.x)/r.width*2-1, y=(e.clientY-r.y)/r.height*2-1
    const n=Math.max(1,Math.hypot(x,y)); x/=n; y/=n
    input.current.joy={x,y}; setK([x,y]) }
  const stop=()=>{ input.current.joy={x:0,y:0}; setK([0,0]) }
  return <div aria-label="Move joystick" className="absolute bottom-24 left-5 h-28 w-28 rounded-full border border-white/40 bg-black/30 touch-none select-none"
    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
    <div className="pointer-events-none absolute h-10 w-10 rounded-full bg-[#d9a441]" style={{left:36+k[0]*34,top:36+k[1]*34}}/>
  </div>
}
function App() {
  const [mode,setMode]=useState('home'), [floor,setFloor]=useState(0), [reset,setReset]=useState(0), [room,setRoom]=useState(null)
  const [drawing,setDrawing]=useState(false)
  const input=useRef({keys:{},joy:{x:0,y:0}})
  const walk=mode==='walk', plan=mode==='floor'
  const go=m=>{setMode(m);setRoom(null);setReset(r=>r+1)}
  const cam = plan ? [2.2,floor*H+37,-7.6] : mode==='home' ? [16,12,9] : [13,10,10]
  return <div className="relative h-full">
    <Canvas flat key={mode+reset+(plan?floor:'')} shadows dpr={[1,1.5]} camera={{position:cam,fov:walk?70:40,near:.05}}>
      <color attach="background" args={[walk?'#bcd4de':'#16211f']}/>
      <hemisphereLight args={['#dfeeff','#5a5040',.9]}/>
      <directionalLight position={[10,18,8]} intensity={.8} castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.0005}
        shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18}/>
      <House level={plan?floor:3} onRoom={plan?setRoom:null}/>
      {walk ? <Walker level={floor} input={input}/>
            : <OrbitControls target={[2.2,plan?floor*H:2,plan?-7.7:-7]} autoRotate={mode==='home'&&!matchMedia('(prefers-reduced-motion: reduce)').matches} autoRotateSpeed={.6} maxPolarAngle={1.5} minDistance={4} maxDistance={45}/>}
    </Canvas>
    {mode==='home' ? <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16211f] p-8 pb-12">
        <h1 className="mb-5 text-5xl">MY HOUSE 3D</h1>
        <button className="b on mr-3" onClick={()=>go('exterior')}>Explore house</button>
        <button className="b" onClick={()=>go('floor')}>View floor plans</button>
      </div> : <>
      <div className="absolute left-3 right-3 top-3 flex flex-wrap gap-2 text-sm">
        {[['exterior','Exterior'],['walk','Walk'],['floor','Floors']].map(([m,n])=><button key={m} className={'b '+(mode===m?'on':'')} onClick={()=>go(m)}>{n}</button>)}
        <button className="b" onClick={()=>go(mode)}>Reset view</button>
        {document.fullscreenEnabled && <button className="b" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}>Fullscreen</button>}
      </div>
      {mode!=='exterior' && <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2 text-sm">
        {FLOORS.map((n,i)=><button key={n} className={'b '+(floor===i?'on':'')} onClick={()=>{setFloor(i);setRoom(null);setReset(r=>r+1)}}>{n}</button>)}
      </div>}
      {plan && <button className="b absolute right-3 bottom-20 text-sm z-20" onClick={()=>setDrawing(!drawing)}>{drawing?'Back to 3D':'Show drawing'}</button>}
      {plan && drawing && <img src={`/plan${floor}.jpg`} alt={`${FLOORS[floor]} drawing`} className="absolute inset-x-0 top-24 z-10 h-[calc(100%-14rem)] w-full bg-[#16211f] object-contain"/>}
      {walk && <><Joystick input={input}/><p className="pointer-events-none absolute right-3 bottom-20 text-xs text-black">Drag to look. WASD or arrows to move.</p></>}
      {plan && room && <button className="b absolute right-3 top-28 text-left" onClick={()=>setRoom(null)}><h2 className="text-xl">{room[1]}</h2>{room[2] && <p>{room[2]}{/\d/.test(room[2])?' cm':''}</p>}</button>}
    </>}
  </div>
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)
