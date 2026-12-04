const q=id=>document.getElementById(id);
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const rn=(a,b)=>a+Math.random()*(b-a);
let OPEN=null,SIG="";
const tier=(v,T)=>T.find(t=>v<t[0])||T[T.length-1];
const gauge=(pos,grad)=>`<div class="gauge" style="background:linear-gradient(90deg,${grad})"><i style="left:${cl(pos,0,100)}%"></i></div>`;
const GM="#4ade80 0%,#fbbf24 50%,#f87171 100%";

function infoHum(S){
  const v=S.c.relative_humidity_2m;
  const [,kat,w,dampak,ok,no]=tier(v,[
   [30,"Sangat kering","#f87171","Kulit, bibir, mata, dan saluran napas mudah kering dan iritasi.",["Menjemur pakaian (cepat kering)","Aktivitas ringan sambil rajin minum air"],["Olahraga berat tanpa cukup minum","Aktivitas berdebu tanpa masker"]],
   [40,"Agak kering","#fbbf24","Masih wajar, tetapi kulit dan bibir bisa terasa kering.",["Menjemur pakaian","Olahraga luar ruangan"],["Berada lama di ruang AC tanpa minum cukup"]],
   [60,"Nyaman (ideal)","#4ade80","Kisaran yang umumnya paling nyaman bagi tubuh dan paling tidak mendukung jamur maupun tungau.",["Hampir semua aktivitas luar ruangan","Olahraga","Menjemur pakaian"],["Tidak ada pantangan khusus"]],
   [70,"Agak lembap","#fbbf24","Mulai terasa gerah, keringat lebih lambat menguap.",["Aktivitas ringan hingga sedang","Jalan santai pagi atau sore"],["Olahraga berat di siang hari"]],
   [85,"Lembap","#fb923c","Terasa gerah dan pengap. Suhu panas terasa lebih berat karena keringat sulit menguap. Ini umum di iklim tropis.",["Aktivitas ringan","Olahraga pagi atau sore dengan banyak minum"],["Olahraga berat siang hari","Menjemur pakaian tebal (lama kering)","Menyimpan pakaian lembap"]],
   [101,"Sangat lembap","#f87171","Tubuh sulit melepas panas lewat keringat sehingga mudah lelah. Jamur dan tungau lebih mudah berkembang di ruangan.",["Aktivitas ringan di tempat teduh","Menyalakan kipas atau dehumidifier di dalam ruangan"],["Aktivitas fisik berat di luar","Menjemur pakaian tanpa angin","Membiarkan ruangan pengap"]]]);
  const p=Array.from({length:cl(Math.round(v/3),3,30)},()=>`<span class="hp" style="left:${rn(2,96)}%;top:${rn(5,85)}%;width:${rn(4,10)}px;height:${rn(4,10)}px;animation-duration:${rn(2,5)}s"></span>`).join("");
  return{judul:"💧 Kelembapan udara",nilai:v+"%",kat,warna:w,dampak,ok,no,
    anim:`<div class="fog" style="opacity:${v/100*0.45}"></div>${p}<div class="lbl">${v<40?"Udara kering":v<=60?"Udara nyaman":"Udara berembun"}</div>`,
    gauge:gauge(v,"#f87171 0%,#fbbf24 25%,#4ade80 40%,#4ade80 60%,#fbbf24 75%,#f87171 100%")+`<small class="note">Rentang nyaman umumnya 40–60%.</small>`};
}

function infoWind(S){
  const v=S.c.wind_speed_10m;
  const [,kat,w,dampak,ok,no]=tier(v,[
   [6,"Tenang","#4ade80","Udara hampir tidak bergerak. Terasa lebih gerah saat cuaca panas.",["Semua aktivitas luar ruangan","Menyemprot atau memupuk tanaman"],["Menjemur pakaian tebal (lama kering)"]],
   [20,"Angin ringan","#4ade80","Angin sepoi-sepoi yang menyejukkan dan nyaman.",["Olahraga, bersepeda, jalan santai","Menjemur pakaian","Piknik"],["Tidak ada pantangan khusus"]],
   [30,"Angin sedang","#fbbf24","Debu dan daun mulai beterbangan. Bersepeda mulai terasa berat.",["Aktivitas biasa","Menjemur pakaian (jepit yang kuat)"],["Memakai payung","Menerbangkan layangan atau drone kecil"]],
   [40,"Angin kencang","#fb923c","Ranting kecil bergoyang, berjalan atau berkendara roda dua terasa tidak stabil.",["Aktivitas di dalam ruangan","Berkendara roda empat dengan hati-hati"],["Motor atau sepeda","Berdiri di bawah pohon","Memasang tenda, spanduk, atau barang ringan di luar"]],
   [50,"Angin sangat kencang","#f87171","Dahan pohon bisa patah, benda ringan beterbangan.",["Tetap di dalam bangunan","Mengamankan barang di luar rumah"],["Berada di dekat pohon besar atau baliho","Berkendara roda dua","Aktivitas di perairan"]],
   [1e9,"Berbahaya","#dc2626","Angin sekuat ini berpotensi merusak atap, pohon, dan baliho.",["Berlindung di dalam bangunan kokoh"],["Semua aktivitas di luar ruangan"]]]);
  const dur=v<1?0:cl(40/v,0.4,10),n=cl(Math.round(v/3),2,16);
  const st=Array.from({length:n},()=>`<span class="st" style="top:${rn(5,90)}%;width:${rn(30,80)}px;animation-duration:${cl(rn(25,35)/Math.max(v,3),0.5,6)}s;animation-delay:${rn(0,2)}s"></span>`).join("");
  const bl=[0,120,240].map(a=>`<path d="M60 55 L55 8 Q60 2 65 8 Z" fill="#fff" transform="rotate(${a} 60 55)"/>`).join("");
  return{judul:"💨 Angin",nilai:v+" km/j",kat,warna:w,dampak,ok,no,
    anim:`${st}<svg viewBox="0 0 120 130" class="turb"><line x1="60" y1="55" x2="60" y2="128" stroke="#fff" stroke-width="4"/><g class="${dur?"rot":""}" style="animation-duration:${dur}s;transform-origin:60px 55px">${bl}</g><circle cx="60" cy="55" r="5" fill="#fbbf24"/></svg>`,
    gauge:gauge(v/60*100,GM)+`<small class="note">Skala 0–60 km/jam. Kincir berputar sesuai kecepatan angin saat ini.</small>`};
}

function infoRain(S){
  const {c,h,i0}=S,mm=c.precipitation||0;
  const p6=Math.max(...h.precipitation_probability.slice(i0,i0+6).map(x=>x||0)),t6=h.precipitation.slice(i0,i0+6).reduce((x,y)=>x+(y||0),0);
  const [,kat,w,dampak,ok,no,n]=tier(mm,[
   [0.05,"Tidak hujan","#4ade80","Tidak ada hujan terukur saat ini.",["Aktivitas luar ruangan","Menjemur pakaian (cek peluang hujan)"],["Meninggalkan jemuran saat peluang hujan tinggi"],0],
   [2.5,"Hujan ringan","#7dd3fc","Gerimis atau hujan ringan. Jalan agak licin.",["Aktivitas biasa dengan payung atau jas hujan","Berkendara hati-hati"],["Olahraga lari di jalan licin","Menjemur pakaian"],18],
   [7.6,"Hujan sedang","#38bdf8","Jarak pandang menurun dan jalan licin.",["Aktivitas di dalam ruangan","Berkendara dengan hati-hati"],["Motor tanpa jas hujan","Berteduh di bawah pohon besar saat ada petir"],45],
   [50,"Hujan lebat","#fb923c","Jarak pandang sangat terbatas, risiko genangan dan banjir lokal.",["Tetap di dalam ruangan","Memeriksa saluran air di sekitar rumah"],["Berkendara jika tidak mendesak","Melewati genangan atau arus deras"],80],
   [1e9,"Hujan sangat lebat","#f87171","Risiko banjir dan longsor di wilayah rawan.",["Tetap di tempat aman","Memantau informasi resmi"],["Bepergian","Mendekati sungai dan lereng"],110]]);
  const d=Array.from({length:n},()=>`<span class="rd" style="left:${rn(0,100)}%;height:${rn(10,18)}px;animation-duration:${rn(0.5,0.9)}s;animation-delay:${rn(0,1)}s"></span>`).join("");
  return{judul:"🌧️ Hujan",nilai:mm+" mm",kat,warna:w,dampak,ok,no,
    anim:`<div class="cloud">☁️</div>${d}${n?"":'<div class="lbl">Langit tidak menurunkan hujan saat ini</div>'}`,
    gauge:`<p class="stat">Peluang hujan 6 jam ke depan: <b>${p6}%</b> · perkiraan total <b>${t6.toFixed(1)} mm</b></p>`+gauge(p6,"#4ade80 0%,#fbbf24 50%,#38bdf8 100%"),
    extra:""};
}

function infoUv(S){
  const {c,h,i0}=S,v=h.uv_index[i0]||0,today=c.time.slice(0,10);
  const [,kat,w,dampak,ok,no,sun]=tier(v,[
   [3,"Rendah","#4ade80","Risiko kerusakan kulit rendah bagi kebanyakan orang.",["Beraktivitas di luar ruangan","Berjemur singkat"],["Tidak ada pantangan khusus"],"Tabir surya umumnya belum wajib, kecuali kulit sangat sensitif atau berada lama di luar."],
   [6,"Sedang","#fbbf24","Kulit bisa terbakar jika terpapar lama tanpa perlindungan.",["Aktivitas luar ruangan dengan perlindungan","Mencari tempat teduh saat siang"],["Berjemur lama"],"Disarankan memakai tabir surya SPF 30+ pada kulit yang terpapar."],
   [8,"Tinggi","#fb923c","Kulit bisa terbakar dalam waktu relatif singkat.",["Aktivitas luar dengan topi, kacamata, dan tabir surya","Beraktivitas di tempat teduh"],["Berjemur","Aktivitas lama di bawah matahari terbuka"],"Pakai tabir surya SPF 30+ (lebih baik 50), topi, dan kacamata. Oleskan ulang sekitar tiap 2 jam."],
   [11,"Sangat tinggi","#f87171","Kulit dan mata bisa rusak dengan cepat.",["Aktivitas di dalam ruangan atau tempat teduh","Pakaian lengan panjang bila harus keluar"],["Berjemur","Beraktivitas di luar pukul 10.00–15.00"],"Pakai SPF 50+, pakaian tertutup, topi, dan kacamata. Oleskan ulang tiap 2 jam atau setelah berkeringat."],
   [1e9,"Ekstrem","#a855f7","Risiko sangat tinggi, kulit bisa terbakar dalam hitungan menit.",["Tetap di dalam ruangan atau tempat teduh"],["Semua paparan matahari langsung"],"Hindari paparan langsung. Jika terpaksa keluar, gunakan perlindungan penuh."]]);
  const idx=h.time.map((t,j)=>j).filter(j=>h.time[j].slice(0,10)===today);
  let pk=idx[0];idx.forEach(j=>{if((h.uv_index[j]||0)>(h.uv_index[pk]||0))pk=j;});
  const low=idx.filter(j=>+h.time[j].slice(11,13)<12&&(h.uv_index[j]||0)>0.3&&(h.uv_index[j]||0)<3);
  const win=low.length?`UV masih di bawah 3 sekitar pukul ${h.time[low[0]].slice(11,16)}–${pad((+h.time[low[low.length-1]].slice(11,13)+1)%24)}:00.`:"Pagi ini tidak ada jam dengan UV rendah yang terdeteksi.";
  const extra=`<div class="box"><h3>🕶️ Tabir surya</h3><p>${sun}</p></div>
   <div class="box"><h3>🌤️ Berjemur sehat</h3><p>Untuk vitamin D, umumnya cukup paparan singkat (sekitar 10–15 menit) pada lengan atau kaki saat UV rendah hingga sedang, tanpa sampai kulit memerah. Hindari berjemur saat UV 6 ke atas atau pukul 10.00–15.00.</p>
   <p class="stat">${win}<br>Puncak UV hari ini: <b>${(h.uv_index[pk]||0).toFixed(1)}</b> pukul ${h.time[pk].slice(11,16)}.</p></div>`;
  const rays=Array.from({length:12},(_,i)=>`<line x1="60" y1="8" x2="60" y2="22" stroke="#fde047" stroke-width="4" stroke-linecap="round" transform="rotate(${i*30} 60 60)"/>`).join("");
  return{judul:"☀️ Indeks UV",nilai:v.toFixed(1),kat,warna:w,dampak:v<0.3?"Matahari tidak bersinar sehingga UV mendekati nol. Lihat bagian di bawah untuk jam UV hari ini.":dampak,ok,no,extra,
    anim:v<0.3?'<div class="moon">🌙</div>':`<svg viewBox="0 0 120 120" class="sun" style="filter:drop-shadow(0 0 ${6+v*3}px rgba(253,224,71,.9))"><g class="rot" style="animation-duration:20s;transform-origin:60px 60px">${rays}</g><circle cx="60" cy="60" r="${22+Math.min(v,11)}" fill="#facc15"/></svg>`,
    gauge:gauge(v/12*100,"#4ade80 0%,#fbbf24 30%,#fb923c 55%,#f87171 80%,#a855f7 100%")+`<small class="note">Skala 0–11+ (WHO).</small>`};
}

function bukaModal(k,diam){
  if(!STATE)return;
  const i={hum:infoHum,wind:infoWind,rain:infoRain,uv:infoUv}[k](STATE);
  const sig=k+i.nilai+i.kat;
  if(diam&&sig===SIG)return;
  SIG=sig;OPEN=k;
  const ul=a=>"<ul>"+a.map(x=>`<li>${x}</li>`).join("")+"</ul>";
  q("mBody").innerHTML=`<h2>${i.judul}</h2><div class="mhead"><span class="mval" style="color:${i.warna}">${i.nilai}</span><span>${i.kat}</span></div>
   <div class="stage">${i.anim}</div>${i.gauge}<p>${i.dampak}</p>${i.extra||""}
   <div class="duo"><div><h3>✅ Cocok untuk</h3>${ul(i.ok)}</div><div><h3>⛔ Sebaiknya hindari</h3>${ul(i.no)}</div></div>
   <small class="note">Informasi umum, bukan nasihat medis. Kondisi kulit, kesehatan, atau penyakit tertentu sebaiknya dikonsultasikan ke tenaga kesehatan.</small>`;
  q("modal").hidden=false;
}
function tutupModal(){q("modal").hidden=true;OPEN=null;SIG="";}
function refreshModal(){if(OPEN)try{bukaModal(OPEN,true);}catch(e){console.error(e);}}
document.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>{try{bukaModal(b.dataset.k);}catch(e){console.error(e);}}));
q("tutup").onclick=tutupModal;
q("modal").addEventListener("click",e=>{if(e.target.id==="modal")tutupModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")tutupModal();});
