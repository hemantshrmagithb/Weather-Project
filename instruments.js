function readings(c,d,h,i){
const minutes=t=>Number(t.slice(11,13))*60+Number(t.slice(14,16))
const duration=d.sunrise[0]&&d.sunset[0]?minutes(d.sunset[0])-minutes(d.sunrise[0]):0
const uv=h.uv_index[i],dir=c.wind_direction_10m
const compass=['N','NE','E','SE','S','SW','W','NW'][Math.round(dir/45)%8]
const clamp=x=>Math.min(1,Math.max(0,x))
function dial(progress,color){
return `<circle cx="40" cy="40" r="31" stroke="#ffffff19" stroke-width="6"/><circle cx="40" cy="40" r="31" stroke="${color}" stroke-width="6" pathLength="100" stroke-dasharray="${100*clamp(progress)} 100" transform="rotate(-90 40 40)"/>`
}
const pictures=[
dial(uv/11,'#ffce7c')+'<circle cx="40" cy="40" r="10" fill="#ffd58a"/><circle cx="40" cy="40" r="17" stroke="#ffe2a1" stroke-width="4" stroke-dasharray="2 7"/>',
'<circle cx="53" cy="27" r="12" fill="#ffdaa1"/><path fill="#718aba" d="M4 59 33 19 70 59Z"/><path fill="#c6dcff" d="M20 37 33 19 48 38 33 31Z"/><path fill="#455c8a" d="M21 64 55 34 78 64Z"/>',
`<circle cx="40" cy="40" r="30" stroke="#aabfea" stroke-width="6" stroke-dasharray="2 5.54"/><path d="M40 40V16" stroke="#ffda9e" stroke-width="3" transform="rotate(${260*clamp((c.pressure_msl-960)/100)-130} 40 40)"/><circle cx="40" cy="40" r="5" fill="#ffda9e"/>`,
dial(c.cloud_cover/100,'#99bdff')+'<path fill="#c5d6f5" d="M29 50a8 8 0 0 1 0-16 11 11 0 0 1 21 3 7 7 0 0 1 0 13Z"/>',
`<circle cx="40" cy="40" r="32" stroke="#829cc9" stroke-dasharray="1 4" stroke-width="4"/><g transform="rotate(${dir} 40 40)"><path fill="#ffd491" d="M40 13 48 40H32Z"/><path fill="#7185b3" d="M40 67 48 40H32Z"/></g>`,
'<circle cx="40" cy="41" r="22" fill="#ffbd76"/><path fill="#ffe2aa" d="M1 47Q22 39 42 47T80 47V70H1Z"/><path fill="#896779" d="M0 52Q34 42 80 52V73H0Z"/><path fill="#374766" d="M0 57Q30 66 80 52V80H0Z"/>'
]
const notes=[uv<3?'Low':uv<6?'Moderate':uv<8?'High':uv<11?'Very high':'Extreme',h.visibility[i]>=10000?'Clear distance':'Limited distance','Sea level',100-c.cloud_cover+'% open sky','From '+compass+' · '+dir+'°',duration>0?Math.floor(duration/60)+'h '+duration%60+'m daylight':'Local time']
return pictures.map((pic,j)=>`<span class="note">${notes[j]}</span><svg class="instrument" aria-hidden="true" viewBox="0 0 80 80" fill="none">${pic}</svg>`)
}
