const WMO={0:["Cerah","☀️"],1:["Cerah berawan","🌤️"],2:["Berawan sebagian","⛅"],3:["Berawan","☁️"],45:["Berkabut","🌫️"],48:["Berkabut","🌫️"],
51:["Gerimis","🌦️"],53:["Gerimis","🌦️"],55:["Gerimis lebat","🌦️"],56:["Gerimis beku","🌦️"],57:["Gerimis beku","🌦️"],
61:["Hujan ringan","🌧️"],63:["Hujan","🌧️"],65:["Hujan lebat","🌧️"],66:["Hujan beku","🌧️"],67:["Hujan beku","🌧️"],
80:["Hujan lokal","🌦️"],81:["Hujan lokal lebat","🌧️"],82:["Hujan sangat lebat","⛈️"],95:["Badai petir","⛈️"],96:["Badai petir + es","⛈️"],99:["Badai petir + es","⛈️"]};
const HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,"0");
const sum=a=>a.reduce((x,y)=>x+(y||0),0);
const avg=a=>sum(a)/a.length;
const clamp=x=>Math.max(0,Math.min(100,Math.round(x)));
const J=r=>{if(!r.ok)throw new Error(r.status);return r.json()};
let ringkasan="",STATE=null;

const SK={
  olahraga:{n:"Olahraga",i:"🏃",ok:h=>h>=5&&h<=20,
    f:o=>clamp(100-Math.max(0,o.t-28)*6-Math.max(0,20-o.t)*3-o.p*0.5-(o.pr>0.2?30:0)-Math.max(0,o.uv-6)*5-(o.w>30?15:0)-(o.c>=95?40:0))},
  jemur:{n:"Jemur pakaian",i:"👕",ok:h=>h>=8&&h<=16,
    f:o=>clamp(100-o.p*0.8-(o.pr>0.1?30:0)-Math.max(0,o.rh-60)*0.8)},
  berkendara:{n:"Berkendara",i:"🏍️",ok:()=>true,
    f:o=>clamp(100-o.p*0.4-o.pr*15-Math.max(0,o.w-25)*2-(o.c>=95?40:0)-([45,48].includes(o.c)?25:0))}
};

function tema(code,isDay){
  let c=isDay?"clear-day":"clear-night";
  if(code>=2&&code<=48)c="cloudy";
  if(code>=51&&code<=82)c="rain";
  if(code>=95)c="storm";
  document.body.className=c;
  const n=c==="rain"?60:c==="storm"?100:0;
  $("rain").innerHTML=Array.from({length:n},()=>`<div class="drop" style="left:${Math.random()*100}%;animation-duration:${0.5+Math.random()*0.6}s;animation-delay:${Math.random()}s"></div>`).join("");
}

function skorAktivitas(h,i0){
  const rows=[];
  for(let k=0;k<24;k++){const j=i0+k;
    rows.push({time:h.time[j],hr:+h.time[j].slice(11,13),
      o:{t:h.temperature_2m[j],p:h.precipitation_probability[j]||0,pr:h.precipitation[j]||0,uv:h.uv_index[j]||0,w:h.wind_speed_10m[j]||0,rh:h.relative_humidity_2m[j]||0,c:h.weather_code[j]}});}
  const today=rows[0].time.slice(0,10);
  $("skor").innerHTML=Object.values(SK).map(a=>{
    const s=rows.map(r=>a.ok(r.hr)?a.f(r.o):null);
    let best=-1,bk=-1;
    for(let k=0;k<23;k++){if(s[k]!==null&&s[k+1]!==null){const v=(s[k]+s[k+1])/2;if(v>best){best=v;bk=k;}}}
    const now=s[0];
    const warna=v=>v>=70?"#4ade80":v>=40?"#fbbf24":"#f87171";
    const lab=v=>v>=70?"Bagus":v>=40?"Cukup":"Kurang";
    const jam=bk<0?"Tidak ada jam yang cocok":`${pad(rows[bk].hr)}:00–${pad((rows[bk].hr+2)%24)}:00${rows[bk].time.slice(0,10)!==today?" (besok)":""}`;
    return `<div class="sk"><div>${a.i} ${a.n}</div>
      <div class="n">${now===null?"—":now}</div>
      <div class="bar"><i style="width:${now||0}%;background:${warna(now||0)}"></i></div>
      <small>${now===null?"Di luar jam yang cocok":lab(now)+" sekarang"}</small><br>
      <small>Jam terbaik: <b>${jam}</b></small></div>`;}).join("");
}

function timeline(dl){
  const N=dl.time.length,T=7,x=i=>30+i*(640/(N-1));
  const hi=dl.temperature_2m_max,lo=dl.temperature_2m_min;
  const tmax=Math.max(...hi)+1,tmin=Math.min(...lo)-1;
  const y=t=>130-(t-tmin)/(tmax-tmin)*100;
  const rmax=Math.max(10,...dl.precipitation_sum);
  let s=`<rect x="0" y="0" width="${x(T)}" height="215" fill="rgba(0,0,0,.18)"/>
  <line x1="${x(T)}" y1="5" x2="${x(T)}" y2="215" stroke="#fff" stroke-dasharray="4"/>
  <text x="8" y="16" fill="#fff" font-size="11" opacity=".8">◀ Aktual (model)</text>
  <text x="${x(T)+8}" y="16" fill="#fff" font-size="11" opacity=".8">Prakiraan ▶</text>`;
  dl.time.forEach((d,i)=>{
    const r=dl.precipitation_sum[i]||0,bh=r/rmax*60,dt=new Date(d+"T00:00:00");
    s+=`<rect x="${x(i)-9}" y="${215-bh}" width="18" height="${bh}" rx="3" fill="${i<T?"rgba(255,255,255,.5)":"#7dd3fc"}"><title>${HARI[dt.getDay()]} ${dt.getDate()}: hujan ${r.toFixed(1)} mm</title></rect>`;
    if(r>=0.5)s+=`<text x="${x(i)}" y="${211-bh}" fill="#fff" font-size="9" text-anchor="middle">${Math.round(r)}</text>`;
    s+=`<text x="${x(i)}" y="231" fill="#fff" font-size="10" text-anchor="middle" font-weight="${i===T?700:400}">${i===T?"Hari ini":HARI[dt.getDay()].slice(0,3)}</text>
        <text x="${x(i)}" y="244" fill="#fff" font-size="10" text-anchor="middle" opacity=".7">${dt.getDate()}</text>`;
  });
  const line=(a,c)=>`<polyline points="${a.map((v,i)=>x(i)+","+y(v)).join(" ")}" fill="none" stroke="${c}" stroke-width="2.5"/>`;
  s+=line(hi,"#fbbf24")+line(lo,"#bae6fd");
  hi.forEach((v,i)=>s+=`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#fbbf24"/><text x="${x(i)}" y="${y(v)-8}" fill="#fff" font-size="10" text-anchor="middle">${Math.round(v)}°</text>`);
  lo.forEach((v,i)=>s+=`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#bae6fd"/><text x="${x(i)}" y="${y(v)+16}" fill="#fff" font-size="10" text-anchor="middle" opacity=".85">${Math.round(v)}°</text>`);
  $("chart").innerHTML=s;
}

function buatRingkasan(c,kondisi,dl,h,i0){
  const P=dl.precipitation_sum.slice(0,7),F=dl.precipitation_sum.slice(8,15);
  const rp=sum(P),rf=sum(F);
  const d=avg(dl.temperature_2m_max.slice(8,15))-avg(dl.temperature_2m_max.slice(0,7));
  const basah=rf>rp*1.2+5?"lebih basah":rf<rp*0.8-5?"lebih kering":"serupa";
  const per={pagi:0,siang:0,sore:0,malam:0};
  for(let j=i0;j<Math.min(i0+168,h.time.length);j++){
    const hr=+h.time[j].slice(11,13),v=h.precipitation[j]||0;
    per[hr>=5&&hr<=10?"pagi":hr>=11&&hr<=14?"siang":hr>=15&&hr<=18?"sore":"malam"]+=v;}
  const tot=sum(Object.values(per));
  const top=Object.keys(per).sort((a,b)=>per[b]-per[a])[0];
  const hujan=tot<3?"Hujan relatif jarang dalam seminggu ke depan.":`Hujan paling sering turun pada waktu ${top}.`;
  const mx=Math.max(...F),mi=F.indexOf(mx);
  const terbasah=mx>=1?` Hari terbasah diperkirakan ${HARI[new Date(dl.time[8+mi]+"T00:00:00").getDay()]} dengan sekitar ${Math.round(mx)} milimeter.`:"";
  return `Saat ini ${kondisi.toLowerCase()} dengan suhu ${Math.round(c.temperature_2m)} derajat. Tujuh hari ke depan diperkirakan ${basah==='serupa'?'serupa dengan':basah+' dibanding'} tujuh hari terakhir, dengan total hujan sekitar ${Math.round(rf)} milimeter berbanding ${Math.round(rp)} milimeter. Suhu maksimum rata-rata ${avg(dl.temperature_2m_max.slice(8,15)).toFixed(1)} derajat, ${d>=0?"lebih panas":"lebih sejuk"} ${Math.abs(d).toFixed(1)} derajat dari minggu lalu. ${hujan}${terbasah}`;
}

function uvKat(v){return v<3?"Rendah":v<6?"Sedang":v<8?"Tinggi":v<11?"Sangat tinggi":"Ekstrem";}
function aqiKat(v){return v<=50?"Baik":v<=100?"Sedang":v<=150?"Tidak sehat bagi kelompok sensitif":v<=200?"Tidak sehat":"Sangat tidak sehat";}

function renderCuaca(d,nama){
  const c=d.current,h=d.hourly,dl=d.daily;
  const [kondisi,ikon]=WMO[c.weather_code]||["Tidak diketahui","❓"];
  let i0=h.time.findIndex(t=>t>=c.time.slice(0,13)+":00");if(i0<0)i0=0;
  $("ikon").textContent=ikon;
  $("suhu").textContent=Math.round(c.temperature_2m)+"°C";
  $("kondisi").textContent=kondisi+" · "+nama;
  $("terasa").textContent="Terasa seperti "+Math.round(c.apparent_temperature)+"°C";
  $("matahari").textContent=`🌅 ${dl.sunrise[7].slice(11,16)}  ·  🌇 ${dl.sunset[7].slice(11,16)}`;
  $("hum").textContent=c.relative_humidity_2m+"%";
  $("wind").textContent=c.wind_speed_10m+" km/j";
  $("rainnow").textContent=c.precipitation+" mm";
  const uv=h.uv_index[i0]||0;
  $("uv").textContent=uv.toFixed(1)+" ("+uvKat(uv)+")";
  tema(c.weather_code,c.is_day);
  STATE={c,h,i0,dl};if(typeof refreshModal==="function")refreshModal();if(typeof renderJawaban==="function")renderJawaban();if(typeof renderLaporan==="function")renderLaporan();
  const a=$("alert");
  if(c.weather_code>=95){a.hidden=false;a.textContent="⚠️ Peringatan: badai petir! Hindari area terbuka.";}
  else if(c.wind_speed_10m>=40){a.hidden=false;a.textContent="⚠️ Peringatan: angin sangat kencang!";}
  else a.hidden=true;
  const bagian=[()=>timeline(dl),()=>skorAktivitas(h,i0),()=>{ringkasan=buatRingkasan(c,kondisi,dl,h,i0);$("ringkasan").textContent=ringkasan;}];
  bagian.forEach(f=>{try{f();}catch(e){console.error(e);}});
}

function renderUdara(d){
  const v=Math.round(d.current.us_aqi);
  $("udaraTxt").textContent=`Indeks AQI (US): ${v} — ${aqiKat(v)}. PM2.5: ${d.current.pm2_5} µg/m³.`;
  $("udara").hidden=false;
}

async function muat(){
  const [la,lo,nama]=$("kota").value.split(",");
  const base=`latitude=${la}&longitude=${lo}&timezone=Asia%2FJakarta`;
  const [w,a]=await Promise.allSettled([
    fetch(`https://api.open-meteo.com/v1/forecast?${base}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,uv_index,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset&past_days=7&forecast_days=8`).then(J),
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${base}&current=us_aqi,pm2_5`).then(J)]);
  if(w.status==="fulfilled"){
    try{renderCuaca(w.value,nama);$("status").style.color="#4ade80";$("update").textContent="Diperbarui "+new Date().toLocaleTimeString("id-ID");}
    catch(e){console.error(e);$("status").style.color="#f87171";$("update").textContent="Gagal menampilkan data";}
  }else{$("status").style.color="#f87171";$("update").textContent="Gagal memuat data. Cek koneksi internet.";$("kondisi").textContent="Gagal memuat data";}
  if(a.status==="fulfilled")try{renderUdara(a.value);}catch(e){console.error(e);}
  try{muatGempa(la,lo,nama);}catch(e){console.error(e);}
}

$("kota").addEventListener("change",muat);
if("speechSynthesis" in window){
  $("bicara").onclick=()=>{const s=speechSynthesis;if(s.speaking){s.cancel();return;}
    const u=new SpeechSynthesisUtterance(ringkasan);u.lang="id-ID";s.speak(u);};
}else $("bicara").hidden=true;
muat();
setInterval(muat,60000);
