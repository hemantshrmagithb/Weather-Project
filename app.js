const $=s=>document.querySelector(s), input=$('input'), menu=$('aside'), msg=$('#status')
let data,city,imperial=false,request=0,query=0,timer
const temp=t=>Math.round(imperial?t*1.8+32:t)+'°'
const label=c=>['Clear sky','Mostly clear','Partly cloudy','Overcast'][c]||(c<50?'Fog':c<60?'Drizzle':c<70?'Rain':c<80?'Snow':c<85?'Showers':c<90?'Snow showers':'Thunderstorms')
function icon(c,night=false){
if(night&&c<3)return `<svg width="56" height="56" viewBox="0 0 60 60" role="img" aria-label="${label(c)}"><path fill="#8781da" d="M39 8A21 21 0 1 0 52 38Q22 40 39 8"/><path fill="#ffbb53" d="m46 11 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>${c?'<path fill="#c4cbee" d="M21 50a8 8 0 0 1 0-16 11 11 0 0 1 21 1 8 8 0 0 1 0 15Z"/>':''}</svg>`

return `<svg width="56" height="56" viewBox="0 0 60 60" role="img" aria-label="${label(c)}">${c<3?'<circle cx="34" cy="24" r="16" fill="#ffb443"/><circle cx="31" cy="21" r="12" fill="#ffcb55"/>':''}${c?'<path fill="#9da9d6" d="M15 44a11 11 0 1 1 2-22 15 15 0 0 1 29 4 9 9 0 0 1 0 18Z"/><path fill="#d2daf6" d="M14 40a9 9 0 1 1 3-18 14 14 0 0 1 27 3 8 8 0 0 1 0 15Z"/>':''}${c>=50?'<path stroke="#568be8" stroke-linecap="round" stroke-width="4" d="M20 48l-2 5m13-5-2 5m13-5-2 5"/>':''}</svg>`
}
let hours=[]
function dashboard(d,c,h){
const i=h.time.findIndex(t=>t.slice(0,13)===c.time.slice(0,13))
const drop='<svg width="12" height="14" viewBox="0 0 16 20"><path fill="#6899e9" d="M8 1Q1 10 1 13a7 7 0 0 0 14 0Q15 10 8 1"/></svg>'
hours=h.time.slice(i,i+24).map((t,j)=>`<div class="hour${j?'':' now'}"><small>${j?t.slice(11):'Now'}</small>${icon(h.weather_code[i+j],!h.is_day[i+j])}<em>${temp(j?h.temperature_2m[i+j]:c.temperature_2m)}</em><small>${drop}${h.precipitation_probability[i+j]??'–'}%</small></div>`)
const visuals=readings(c,d,h,i)
const week=d.time.map((t,j)=>{
const min=d.temperature_2m_min[j],max=d.temperature_2m_max[j]
return `<div class="daily"><span>${j?new Date(t+'T12:00').toLocaleDateString('en-US',{weekday:'short'}):'Today'}</span>${icon(d.weather_code[j])}<span class="condition">${label(d.weather_code[j])}</span><em>${temp(max)} <small>${temp(min)}</small></em><small>${drop}${d.precipitation_probability_max[j]??'–'}%</small></div>`
}).join('')
const details=[
['UV index',h.uv_index[i], '', 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0'],
['Visibility',(h.visibility[i]/(imperial?1609.344:1000)).toFixed(1),imperial?'mi':'km','M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
['Pressure',Math.round(c.pressure_msl),'hPa','M4 19a10 10 0 1 1 16 0ZM12 15l5-7'],
['Cloud cover',c.cloud_cover,'%','M6 19a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8Z'],
['Wind gusts',Math.round(c.wind_gusts_10m*(imperial?.62137:1)),imperial?'mph':'km/h','M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M2 16h10a3 3 0 1 1-3 3'],
['Sunrise',d.sunrise[0]?.slice(11)||'–','','M2 18h20M7 15a5 5 0 0 1 10 0M12 7V2m-3 3 3-3 3 3M3 10l2 2m14 0 2-2']]
return `<div class="panel hourly"><div class="head"><h2>Hourly forecast</h2><button id="prev" aria-label="Previous hours">‹</button><button id="next" aria-label="Next hours">›</button></div><div id="hours">${hours.join('')}</div></div>
<div class="columns"><div class="panel"><h2>7-day forecast</h2><div class="week">${week}</div></div><div class="panel"><h2>Weather details</h2><div class="tiles">${details.map(([name,value,unit,path],j)=>`<div><small><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#695bc3" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>${name}</small><em>${value} <small>${unit}</small></em>${visuals[j]}</div>`).join('')}</div></div></div>`
}
matchMedia('(max-width:600px)').onchange=()=>{if(data)render()}
function render(){
const {current:c,daily:d}=data
const date=(t,options)=>new Date(t+'T12:00').toLocaleDateString('en-US',options)
$('main').innerHTML=`<section>${scene()}<button id="refresh" aria-label="Refresh weather"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M21 10a9 9 0 1 0-1 7M21 3v7h-7"/></svg></button><h1></h1><small>${city.fallback?city.fallback+' · ':''}${date(d.time[0],{weekday:'long',month:'long',day:'numeric'})} · ${c.time.slice(11)} local time</small>
<div class="row"><b>${temp(c.temperature_2m)}</b><div>${label(c.weather_code)}<br><small>Feels like ${temp(c.apparent_temperature)}</small></div></div>
<article><span><small>Humidity</small>${c.relative_humidity_2m}%</span><span><small>Wind</small>${Math.round(c.wind_speed_10m*(imperial?.62137:1))} ${imperial?'mph':'km/h'}</span><span><small>Precipitation</small>${d.precipitation_probability_max[0]??'–'}%</span><span><small>Sunset</small>${d.sunset[0]?.slice(11)||'–'}</span></article></section>
${dashboard(d,c,data.hourly)}`
let start=0
function page(step){
const size=matchMedia('(max-width:600px)').matches?4:8
start=Math.max(0,Math.min(24-size,start+step*size))
$('#hours').innerHTML=hours.slice(start,start+size).join('')
$('#prev').disabled=start===0
$('#next').disabled=start+size>=24
}
$('#prev').onclick=()=>page(-1)
$('#next').onclick=()=>page(1)
page(0);resizeScene.disconnect();resizeScene.observe($("#scene"))
$('h1').textContent=[city.name,city.country].filter(Boolean).join(', ')
$('#refresh').onclick=()=>city.device?locate():load(city)
}
async function get(url){
const r=await fetch(url,{signal:AbortSignal.timeout(12000)})
if(!r.ok)throw Error()
return r.json()
}
async function load(place,preview=false){
if(!preview){locationId++;$('#locate').removeAttribute('aria-busy')}
const n=++request
msg.textContent='Loading weather for '+place.name+'…'
try{
const result=await get('https://api.open-meteo.com/v1/forecast?latitude='+place.latitude+'&longitude='+place.longitude+'&timezone=auto&forecast_days=7&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,pressure_msl,cloud_cover,wind_gusts_10m,wind_direction_10m&hourly=temperature_2m,weather_code,precipitation_probability,visibility,uv_index,is_day&daily=sunrise,weather_code,temperature_2m_max,temperature_2m_min,sunset,precipitation_probability_max')
if(n!==request)return
data=result;city=place;render();msg.textContent=''
if(!place.device&&!place.fallback){
  try{localStorage.setItem('selectedCity',JSON.stringify({name:place.name,country:place.country,latitude:place.latitude,longitude:place.longitude}))}catch{}
}
}catch{
if(n!==request)return
msg.textContent='Couldn’t load weather for '+place.name+'. '
const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>load(place);msg.append(retry)
}}
function closeMenu(){query++;clearTimeout(timer);menu.replaceChildren()}
async function search(submit){
closeMenu()
const name=input.value.trim(),n=query
if(name.length<2){if(submit)menu.innerHTML='<p>Enter at least two letters.</p>';return}
menu.innerHTML='<p>Searching…</p>'
try{
const {results=[]}=await get('https://geocoding-api.open-meteo.com/v1/search?count=6&name='+encodeURIComponent(name))
if(n!==query)return
menu.replaceChildren()
if(!results.length)menu.innerHTML='<p>No cities found. Try another spelling.</p>'
for(const p of results){
const btn=document.createElement('button')
btn.type='button';btn.textContent=[...new Set([p.name,p.admin1,p.country].filter(Boolean))].join(', ')
btn.onclick=()=>{input.value='';closeMenu();load(p)}
menu.append(btn)
}
if(submit&&results.length)menu.firstChild.click()
}catch{if(n===query)menu.innerHTML='<p>Search failed. Press Enter to retry.</p>'}
}
input.oninput=()=>{closeMenu();timer=setTimeout(()=>search(false),300)}
$('form').onsubmit=e=>{e.preventDefault();search(true)}
document.onclick=e=>{if(!e.target.closest('form'))closeMenu()}
document.onkeydown=e=>{if(e.key==='Escape')closeMenu()}
document.querySelectorAll('nav button').forEach((button,i)=>button.onclick=()=>{
imperial=!!i;document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b===button));if(data)render()
})

let locationId=0
function initialCity(){
  try{
    const saved=JSON.parse(localStorage.getItem('selectedCity'))
    if(saved?.name && Number.isFinite(saved.latitude)&&Number.isFinite(saved.longitude))
      return {...saved,fallback:'Last searched city'}
  }catch{}
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone
  const cities={
    'Asia/Kolkata':['Kolkata','India',22.57,88.36],
    'Asia/Tokyo':['Tokyo','Japan',35.68,139.69],
    'America/New_York':['New York','United States',40.71,-74.01],
    'America/Los_Angeles':['Los Angeles','United States',34.05,-118.24],
    'Europe/London':['London','United Kingdom',51.51,-0.13],
    'Australia/Sydney':['Sydney','Australia',-33.87,151.21]
  }
  const match=cities[zone==='Asia/Calcutta'?'Asia/Kolkata':zone]
  const [name,country,latitude,longitude]=match||cities['Europe/London']
  return {name,country,latitude,longitude,fallback:match?'Time zone example':'Example city'}
}
function locate(automatic=false){
  closeMenu()
  const id=++locationId
  const button=$('#locate')
  button.setAttribute('aria-busy','true')
  function unavailable(reason){
    if(id!==locationId)return
    button.removeAttribute('aria-busy')
    if(!automatic)msg.textContent=reason+' Search for a city or retry My location.'
  }
  if(!window.isSecureContext)return unavailable('Location requires HTTPS or localhost.')
  if(!navigator.geolocation)return unavailable('Location is unavailable.')
  function attempt(retry){
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(id!==locationId)return
      button.removeAttribute('aria-busy')
      load({name:'My location',device:true,latitude:coords.latitude.toFixed(2),longitude:coords.longitude.toFixed(2)})
    },error=>{
      if(id!==locationId)return
      if(!retry&&error.code!==1)return attempt(true)
      unavailable(error.code===1?'Location access is off in browser settings.':'No location received.')
    },{maximumAge:retry?900000:120000,timeout:retry?20000:8000,enableHighAccuracy:false})
  }
  attempt(false)
}
$('#locate').onclick=()=>locate()
load(initialCity(),true)
locate(true)
