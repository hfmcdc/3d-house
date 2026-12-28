// All sizes in metres. x = left to right seen from the road, d = depth back from the front wall.
export const H = 3.1            // floor to floor (19 risers)
export const R = H / 19
export const T = 0.2            // wall thickness

// [floor, axis, fixed, from, to, openings[[from,to,'door'|'win']], baseY, height]
const W = (f, axis, at, a, b, o = [], base = f * H, h = H) => ({ f, axis, at, a, b, o, base, h })
export const walls = [
  // ground floor
  W(0,'x',0, .9,4.85, [[1.8,3.9,'win']]),
  W(0,'d',1, 0,4.4, [[.3,1,'win'],[3.2,4.3,'door']]),
  W(0,'d',4.75, 0,18.6, [[1,3,'win'],[5.5,7,'win'],[9,10.6,'win'],[12.4,13.6,'win']]),
  W(0,'x',4.4, 0,1.1),
  W(0,'d',0, 4.4,18.6, [[5.6,7,'win'],[9.4,10.9,'win'],[12,12.9,'door'],[13.8,14.5,'win'],[16,17.6,'win']]),
  W(0,'x',8.3, 0,1.8),
  W(0,'x',11.6, 0,2.95, [[1,2.4,'door']]),
  W(0,'d',2.95, 11.6,13.4),
  W(0,'x',13.4, 0,3.55),
  W(0,'d',3.55, 13.4,15),
  W(0,'x',15, 0,4.85, [[2.2,3,'door'],[3.7,4.6,'door']]),
  W(0,'x',18.5, 0,4.85, [[1.6,3.4,'win']]),
  // first floor
  W(1,'x',-1.1, .9,4.85, [[1.8,3.9,'win']]),
  W(1,'d',1, -1.1,0),
  W(1,'x',0, .45,1.1),
  W(1,'d',.55, 0,2.3, [[.15,2.15,'win']]),
  W(1,'x',2.3, .45,1.1),
  W(1,'d',1, 2.3,4.4),
  W(1,'d',4.75, -1.1,18.6, [[1.2,2.8,'win'],[6,8,'win'],[9.4,10.8,'win']]),
  W(1,'x',4.4, 0,4.85, [[1.2,2.1,'door']]),
  W(1,'x',2.7, 2.3,4.85),
  W(1,'d',2.3, 2.7,4.4, [[3,3.9,'door']]),
  W(1,'d',0, 4.4,18.6, [[5.6,7,'win'],[9.4,10.9,'win'],[15,16.4,'win']]),
  W(1,'x',11.6, 0,2.95),
  W(1,'x',13.6, 0,2.95),
  W(1,'d',2.95, 11.6,13.6, [[12.7,13.5,'door']]),
  W(1,'x',13.6, 2.95,4.85, [[2.95,3.9,'door']]),
  W(1,'x',18.5, 0,4.85, [[1.6,3.4,'win']]),
  // stair room and utility
  W(2,'d',0, 4.4,11.9, [[5.6,7,'win'],[9.2,10.8,'win']], 5.6, 3.3),
  W(2,'d',2.9, 4.4,11.9, [[4.6,5.6,'door']], 5.6, 3.3),
  W(2,'x',4.4, 0,2.9, [], 5.6, 3.3),
  W(2,'x',11.9, 0,2.9, [], 5.6, 3.3),
]

// turn walls into solid boxes: {f,x0,x1,y0,y1,d0,d1,c}
export const boxes = []
const add = (f,x0,x1,d0,d1,y0,y1,c) => boxes.push({f,x0,x1,d0,d1,y0,y1,c})
for (const w of walls) {
  const part = (a,b,y0,y1,c='#f1eee6') => {
    if (b - a < .01) return
    const thin = c === '#8ec5d6' ? .02 : T/2
    w.axis === 'x' ? add(w.f,a,b,w.at-thin,w.at+thin,w.base+y0,w.base+y1,c) : add(w.f,w.at-thin,w.at+thin,a,b,w.base+y0,w.base+y1,c)
  }
  let p = w.a
  for (const [a,b,type] of w.o) {
    part(p,a,0,w.h)
    const top = w.base === 5.6 && type === 'door' ? 2.7 : 2.1   // stair room door sits on the 6.2 level
    part(a,b,top,w.h)
    if (type === 'win') { part(a,b,0,.9); part(a,b,.9,2.1,'#8ec5d6') }
    p = b
  }
  part(p,w.b,0,w.h)
}

// walkable surfaces [floor,x0,x1,d0,d1,top]
export const slabs = [
  [0,-1.55,5.45,-4.14,19.6,0],
  [1,.9,4.85,-1.1,4.4,H],[1,.55,.9,0,2.3,H],[1,1.1,4.85,4.4,7.2,H],[1,1.8,4.85,7.2,8.3,H],[1,2.9,4.85,8.3,11.6,H],[1,0,4.85,11.6,18.6,H],
  [2,.9,4.85,-1.1,4.4,2*H],[2,2.9,4.85,4.4,11.9,2*H],[2,0,4.85,11.9,18.6,2*H],
  [2,1.1,2.9,4.4,7.2,2*H],[2,1.8,2.9,7.2,8.3,2*H],
  [2,0,2.9,9,11.9,5.6],[2,0,2.9,8.3,8.55,6.05],[2,0,2.9,8.55,8.8,5.9],[2,0,2.9,8.8,9,5.75],
]
export const steps = []
for (const [f,base] of [[0,0],[1,H]]) {
  let n = 0
  const s = (x0,x1,d0,d1) => steps.push([f,x0,x1,d0,d1,base + ++n*R])
  for (let i=0;i<3;i++) s(1.8-(i+1)*.233, 1.8-i*.233, 4.4, 5.4)   // entry turn
  s(0,1.1,4.4,5.4)
  for (let i=0;i<12;i++) s(0,1.1,5.4+i*.23,5.4+(i+1)*.23+(i===11?.14:0))
  for (let i=0;i<3;i++) s(1.1+i*.233,1.1+(i+1)*.233,7.2,8.3)     // top turn
}

// railings and compound wall
const rail = (f,x0,x1,d0,d1,y,h=1,c='#3b4a47') => add(f,x0,x1,d0,d1,y,y+h,c)
rail(1,1.1,1.15,5.4,7.2,H); rail(1,1.1,1.8,7.15,7.2,H)
rail(1,2.9,2.95,8.3,11.6,H); rail(1,1.8,2.9,8.3,8.35,H)
rail(2,1.1,1.15,5.4,7.2,2*H); rail(2,0,1.1,8.25,8.3,5.6,1.6)
const P='#d8d3c6'
rail(2,.9,4.85,-1.1,-1,2*H,1,P); rail(2,.9,1,-1.1,4.4,2*H,1,P); rail(2,4.75,4.85,-1.1,18.6,2*H,1,P)
rail(2,0,4.85,18.5,18.6,2*H,1,P); rail(2,0,.1,11.9,18.6,2*H,1,P); rail(2,0,1,4.3,4.4,2*H,1,P)
rail(0,5.35,5.45,-4.14,19.6,0,1.4,P); rail(0,-1.1,5.45,19.5,19.6,0,1.4,P)
rail(0,-1.5,-.2,-4.14,-4.04,0,1.4,P)
add(3,-.1,3,4.3,12,8.9,9.05,P)   // stair room roof

// furniture: floor, x0,x1, d0,d1, height, colour, bottom
const fur = (f,x0,x1,d0,d1,h,c,b=0) => add(f,x0,x1,d0,d1,f*H+b,f*H+b+h,c)
const bed = (f,x,d,left) => { fur(f,x,x+2,d,d+1.7,.45,'#7a5234'); fur(f,x+.05,x+1.95,d+.05,d+1.65,.15,'#dfe6ea',.45)
  const p = left ? x+.1 : x+1.5; fur(f,p,p+.4,d+.15,d+.75,.12,'#fff',.6); fur(f,p,p+.4,d+.95,d+1.55,.12,'#fff',.6) }
const sofa = (f,x0,x1,d0,d1,back) => { fur(f,x0,x1,d0,d1,.4,'#3f6f68'); fur(f,back?x1-.2:x0,x1,back?d0:d0,back?d1:d0+.2,.45,'#345d57',.4) }
const wc = (f,x,d) => { fur(f,x,x+.4,d,d+.55,.4,'#fff'); fur(f,x,x+.4,d+.45,d+.6,.4,'#fff',.4) }
// ground
sofa(0,3.85,4.65,1.2,3.1,true); sofa(0,1.9,3.5,.15,.9); fur(0,2.6,3.2,1.6,2.6,.35,'#8a5a36'); fur(0,4.35,4.65,4.5,5.4,1.4,'#8a5a36')
fur(0,2.4,3.3,6.7,8.2,.75,'#8a5a36'); [6.9,7.6].forEach(d=>fur(0,3.4,3.8,d,d+.4,.45,'#5d3d26')); fur(0,1.15,1.6,5.6,8.2,.45,'#5d3d26')
fur(0,.1,.75,8.4,11.5,.9,'#33413f'); fur(0,.75,3.6,8.4,9,.9,'#d9d4c8'); fur(0,.2,.65,9.3,9.9,.04,'#111',.9); fur(0,.2,.65,10.5,11,.04,'#999',.9)
fur(0,2.25,2.85,11.8,12.9,.9,'#d9d4c8'); fur(0,.15,.75,12.95,13.3,.9,'#eee')
wc(0,2,13.55); fur(0,3,3.45,13.8,14.4,.85,'#eee')
bed(0,.15,15.7,true); fur(0,4.05,4.65,16.3,18.4,2.1,'#6b4a30')
// first
bed(1,2.65,-.7,false); fur(1,2.6,4.65,2.1,2.6,2.1,'#6b4a30')
sofa(1,3.85,4.65,6,7.6,true); sofa(1,2.4,3.7,4.6,5.3); fur(1,2.7,3.2,6.9,7.8,.35,'#8a5a36')
wc(1,3.6,3.5); wc(1,1.6,11.75)
bed(1,.15,16,true); sofa(1,1.4,2.8,13.75,14.4)
fur(1,4.15,4.65,13.7,15.6,2.1,'#6b4a30'); fur(1,4.15,4.65,15.6,17.4,.45,'#3f6f68'); fur(1,4.15,4.65,17.4,18.4,.75,'#8a5a36')
// fittings shown on the drawings
const wh='#ffffff', wood='#8a5a36', steel='#9aa5aa', table='#b07a48'
fur(0,3,3.45,11.75,13.3,.85,'#d9d4c8'); fur(0,3.1,3.4,12.2,12.6,.08,wh,.85)     // passage wash basin
fur(0,3.1,3.4,13.9,14.3,.08,steel,.85); fur(0,2.95,3.6,10.9,11.55,1.7,steel)    // basin, fridge
fur(0,.15,.85,12.9,13.35,.95,wh); fur(0,2.3,2.8,12,12.7,.04,steel,.9)           // washing machine, sink
;[[.15,15.2],[.15,17.55]].forEach(([x,d])=>fur(0,x,x+.45,d,d+.45,.5,wood))     // bedside tables
;[[1.3,.2],[4.1,.2],[4.1,3.3]].forEach(([x,d])=>fur(0,x,x+.45,d,d+.45,.5,wood))
;[[2.65,-.9],[2.65,1.05]].forEach(([x,d])=>fur(1,x+1.6,x+2,d,d+.2,.5,wood))
;[[.15,15.5],[.15,17.75]].forEach(([x,d])=>fur(1,x,x+.45,d,d+.45,.5,wood))
;[[1.95,4.6],[4.3,4.6]].forEach(([x,d])=>fur(1,x,x+.4,d,d+.4,.5,wood))
fur(1,.3,1,14.6,15.3,.45,table); fur(1,.95,1.35,13.8,14.2,.5,wood)              // armchair, side table

// floor colours per room [floor,x0,x1,d0,d1,colour]
export const tints = [
  [0,1,4.75,0,4.4,'#e8b75f'],[0,.1,4.75,4.4,8.3,'#e58f6a'],[0,.1,4.75,8.3,11.6,'#8fbf8a'],
  [0,.1,2.95,11.6,13.4,'#6fb7b0'],[0,.1,3.55,13.4,15,'#6da8d6'],[0,.1,4.75,15,18.5,'#b79bd0'],
  [0,-1.3,0,8.3,16,'#b5654a'],
  [1,1,4.75,-1.1,4.4,'#b79bd0'],[1,2.3,4.75,2.7,4.4,'#6da8d6'],[1,1.8,4.75,4.4,8.3,'#e8b75f'],
  [1,0,2.95,11.6,13.6,'#6da8d6'],[1,0,4.75,13.6,18.5,'#e58f6a'],
  [2,0,2.9,9,11.9,'#8fbf8a'],
]

// car
fur(0,3.6,5.2,-3.9,-.3,.6,'#a33b32',.3); fur(0,3.7,5.1,-2.8,-1.2,.55,'#c9d6da',.9)

// [floor, name, size in cm, x, d]
export const rooms = [
  [0,'Formal living','355 × 420',2.9,2.2],[0,'Dining','445 × 390',3,6],[0,'Kitchen','445 × 330',2.4,10],
  [0,'Work area','275 × 180',1.4,12.5],[0,'Toilet','335 × 150',1.6,14.2],[0,'Bedroom','445 × 330',2.6,16.8],
  [1,'Bedroom','355 × 370',2.4,1],[1,'Toilet','245 × 150',3,3.4],[1,'Upper living','350 × 390',3.2,7.2],
  [1,'Open to kitchen','Double height',1.5,10],[1,'Toilet','275 × 180',1.4,12.6],[1,'Bedroom','445 × 480',2.4,15.8],
  [2,'Open terrace','',2.8,2],[2,'Stair room','',2,6],[2,'Utility','265 × 345',1.4,10.4],[2,'Open terrace','',2.4,15.5],
]

// depth correction measured from the flat photo of the ground floor drawing: [model, measured]
const D = [[-4.14,-4.24],[-.1,-.1],[0,0],[4.4,4.4],[8.3,8.4],[11.6,11.85],[13.4,13.85],[15,15.55],[18.5,19.05],[19.6,20.2]]
const fix = d => { let i = 1; while (i < D.length-1 && d > D[i][0]) i++
  const [a,A] = D[i-1], [b,B] = D[i]; return A + (d-a)*(B-A)/(b-a) }
boxes.forEach(o => { o.d0 = fix(o.d0); o.d1 = fix(o.d1) })
for (const list of [slabs,steps,tints]) list.forEach(o => { o[3] = fix(o[3]); o[4] = fix(o[4]) })
rooms.forEach(r => { r[4] = fix(r[4]) })

// widths from the written sizes: rooms 445 wide, living 355, right gap 60
const X = [[-3,-3],[.55,.55],[.9,.8],[1,.9],[1.1,1.1],[3.55,3.55],[4.65,4.55],[8,7.9]]
const fixX = x => { let i = 1; while (i < X.length-1 && x > X[i][0]) i++
  const [a,A] = X[i-1], [b,B] = X[i]; return A + (x-a)*(B-A)/(b-a) }
boxes.forEach(o => { o.x0 = fixX(o.x0); o.x1 = fixX(o.x1) })
for (const list of [slabs,steps,tints]) list.forEach(o => { o[1] = fixX(o[1]); o[2] = fixX(o[2]) })
rooms.forEach(r => { r[3] = fixX(r[3]) })

// left boundary tapers: 237 and 136 gaps near the road, 100 at the back
for (let d = -4.24; d < 20.1; d += .5) {
  const x = -1.48 + Math.max(0, d) / 19 * .38
  add(0, x-.1, x, d, Math.min(d+.5, 20.2), 0, 1.4, P)
}

// movement: highest surface within one step, blocked by anything at body height
const surf = [...slabs, ...steps]
const R_P = .2
export function tryMove(x,d,y) {
  let top = -1, blocked = false
  for (const [,x0,x1,d0,d1,t] of surf) {
    if (x<x0||x>x1||d<d0||d>d1) continue
    if (t <= y+.35) top = Math.max(top,t); else if (t < y+1.6) blocked = true
  }
  if (blocked || top < 0 || y - top > .7) return null
  for (const b of boxes)
    if (x>b.x0-R_P && x<b.x1+R_P && d>b.d0-R_P && d<b.d1+R_P && b.y1>top+.35 && b.y0<top+1.6) return null
  return top
}
