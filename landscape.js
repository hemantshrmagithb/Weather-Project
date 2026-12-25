function scene(){
return '<canvas aria-hidden="true" id="scene"></canvas>'
}
let frame
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
reducedMotion.addEventListener('change',paint)
document.addEventListener('visibilitychange',paint)
function paint(){
cancelAnimationFrame(frame)
if(document.hidden)return
const canvas=document.querySelector('#scene')
if(!canvas)return
const w=canvas.clientWidth,h=canvas.clientHeight
if(!w||!h)return
canvas.width=w*2;canvas.height=h*2
const ctx=canvas.getContext('2d')
ctx.scale(2,2)
let seed=421
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function gradient(g,stops){stops.forEach(([at,color])=>g.addColorStop(at,color));return g}
function box(color,x=0,y=0,width=w,height=h){ctx.fillStyle=color;ctx.fillRect(x,y,width,height)}
const x=w*(w<500?.82:.765),y=h*(w<500?.42:.33),r=Math.min(w*.072,h*.153),shore=h*.677
box(gradient(ctx.createLinearGradient(0,0,0,h),[[0,'#83c6fa'],[.32,'#b2dbff'],[.53,'#ffe2cc'],[.67,'#ffdca2'],[.68,'#a7dae4'],[1,'#579bcc']]))
for(let i=0;i<300;i++){
const size=random()**4*1.6+.3
box('rgba(255,245,225,'+random()*.85+')',random()*w,random()*h*.42,size,size)
}
box(gradient(ctx.createRadialGradient(x,y,0,x,y,h*.8),[[0,'#ffda8bba'],[.28,'#ff935247'],[1,'#ffb57200']]))
ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
ctx.fillStyle=gradient(ctx.createLinearGradient(0,y-r,0,y+r),[[0,'#fffae1'],[1,'#ffd598']]);ctx.fill()
for(let i=0;i<110;i++){
const k=random()
box('rgba(255,196,149,'+random()*.17+')',random()*w,h*(.31+k*.26),random()*125,random()*1.3)
}
for(let i=0;i<2000;i++){
const t=random(),u=random()*w
box('rgba(21,27,59,'+random()*.45+')',u,shore+t*(h-shore),random()*36,.6)
if(i%7===0)box('rgba(255,212,141,'+random()*.74+')',x+(random()-.5)*(40+t*140)-10,shore+t*(h-shore),random()*28,1)
}
function snapshot(){
const layer=document.createElement('canvas')
layer.width=canvas.width
layer.height=canvas.height
layer.getContext('2d').drawImage(canvas,0,0)
return layer
}
const sky=snapshot()
ctx.clearRect(0,0,w,h)
function ridge(points,color,trees){
let index=1
for(let a=0;a<w;a++){
const t=a/w
while(t>points[index][0])index++
const [l,b]=points[index-1],[m,d]=points[index]
const top=h*(b+(d-b)*(t-l)/(m-l)) + Math.sin(a*.09)*2+Math.sin(a*.32)+random()*2
box(color,a,top,1.1,Math.max(0,h*points.at(-1)[2]-top))
if(trees&&top<h*points.at(-1)[2]&&random()<.32){
const s=trees*(random()**3+.15)
for(let j=0;j<26;j++){
const width=(j+1)*s*(.002+random()*.005)
box(color,a-width,top-s+j*s/26,width*2,s/22+1)
}
}
}
}
ridge([[0,.25],[.46,.45],[.56,.32],[.69,.56],[.72,.52],[.78,.59],[.87,.42],[.9,.46],[1,.28,.68]],'#c8b9ca')
ridge([[0,.3],[.4,.45],[.49,.33],[.58,.5],[.62,.48],[.73,.65],[.81,.59],[.91,.47],[1,.43,.69]],'#96aed1')
ridge([[0,.31],[.44,.39],[.55,.55],[.62,.59],[.74,.73],[.78,.8],[.84,.67],[.94,.5],[1,.39,.715]],'#6996c0',10)
ridge([[0,.35],[.42,.5],[.55,.66],[.69,.78],[.78,.9],[.93,.63],[1,.55,.79]],'#497ca3',25)
ridge([[0,.38],[.46,.72],[.72,.98],[.8,1.03],[.91,.83],[1,.69,1.1]],'#34638b',62)
box(gradient(ctx.createLinearGradient(0,0,w,0),[[0,'#f1faffff'],[.32,'#f1faffe8'],[.73,'#f1faff00']]))
box(gradient(ctx.createLinearGradient(0,h*.54,0,h*.94),[[0,'#f3faff00'],[.65,'#f3faffdb'],[1,'#f3faffff']]))
const terrain=snapshot()
const code=data.current.weather_code
const snow=(code>=71&&code<=77)||code===85||code===86
const stars=Array.from({length:48},()=>[random()*w,random()*h*.33,random()*6.28])
const haze=gradient(ctx.createRadialGradient(0,0,0,0,0,1),[[0,'#ffe7d2'],[1,'#ffd7ce00']])
const glow=gradient(ctx.createRadialGradient(x,y,r*.6,x,y,r*1.85),[[0,'#fff6bf'],[.36,'#ffc77792'],[1,'#ffac6400']])
let last=-100
function animate(ms){
if(!canvas.isConnected)return
if(!reducedMotion.matches)frame=requestAnimationFrame(animate)
if(ms-last<32)return
last=ms
const t=ms/1000
ctx.drawImage(sky,0,0,w,h)
ctx.globalAlpha=.38+.22*Math.sin(t*1.45)
box(glow,x-2*r,y-2*r,4*r,4*r)
for(const [sx,sy,phase] of stars){
ctx.globalAlpha=.4+.4*Math.sin(phase+t*(1+phase*.25))
box('#fff7da',sx,sy,1.6,1.6)
}
for(let j=0;j<9;j++){
const cx=(j*173+t*(7+j%3*4))%(w+320)-160
ctx.save()
ctx.translate(cx,h*(.16+(j*7%9)*.04))
ctx.scale(90+j*7,5+j%4*3)
ctx.globalAlpha=code<2?.16:.32
box(haze,-1,-1,2,2)
ctx.restore()
}
for(let j=0;j<80;j++){
const depth=j/80
ctx.globalAlpha=.48*(.5+.5*Math.sin(t*3+j*27))
box('#ffe5af',x+(22+depth*50)*Math.sin(j*91)+7*Math.sin(t*2+j),shore+depth*h*.23,6+j%13,1)
}
ctx.globalAlpha=1
ctx.drawImage(terrain,0,0,w,h)
if(code>=51){
for(let j=0;j<100;j++){
const speed=snow?25+j%23:230+j%97
const px=(w+j*137.5-t*speed*.15%(w)+Math.sin(t+j)*4)%w
const py=(j*97+t*speed)%h
ctx.globalAlpha=.35*px/w
if(snow)box('#fff',px,py,2,2)
else{
ctx.strokeStyle='#d3e5ff'
ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-1.5,py+10);ctx.stroke()
}
}
ctx.globalAlpha=1
}
}
animate(0)

}
const resizeScene=new ResizeObserver(paint)
