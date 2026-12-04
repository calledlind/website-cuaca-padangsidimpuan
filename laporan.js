const KON={cerah:["☀️","Cerah"],berawan:["⛅","Berawan"],gerimis:["🌦️","Gerimis"],hujan:["🌧️","Hujan"],badai:["⛈️","Badai"],berangin:["💨","Berangin"]};
const HUJAN=["gerimis","hujan","badai"];
let SB=null,DATA=[],LIVE=false,CD=0;
const L=id=>document.getElementById(id);
const getS=()=>{try{return STATE;}catch(e){return null;}};
const kotaNow=()=>L("kota").value.split(",")[2];
try{CD=+localStorage.getItem("lapor_cd")||0;}catch(e){}

function lalu(t){const m=Math.floor((Date.now()-new Date(t))/60000);return m<1?"baru saja":m<60?m+" menit lalu":Math.floor(m/60)+" jam lalu";}
function pesan(t){L("lapPesan").textContent=t;setTimeout(()=>{L("lapPesan").textContent="";},4000);}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}

function renderLaporan(){
  const mnt=r=>(Date.now()-new Date(r.dibuat))/60000;
  const jam=DATA.filter(r=>mnt(r)<=60),cnt={};
  jam.forEach(r=>{cnt[r.kondisi]=(cnt[r.kondisi]||0)+1;});
  const R=L("lapRingkas");R.innerHTML="";
  if(!jam.length)R.append(el("small","note","Belum ada laporan dalam 1 jam terakhir. Jadilah yang pertama!"));
  Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).forEach(k=>{
    const row=el("div","lrow"),bar=el("div","lbar"),i=el("i");i.style.width=(cnt[k]/jam.length*100)+"%";bar.append(i);
    row.append(el("span","",KON[k][0]+" "+KON[k][1]),bar,el("b","",String(cnt[k])));R.append(row);});
  const F=L("lapFeed");F.innerHTML="";
  DATA.slice(0,8).forEach(r=>{if(KON[r.kondisi])F.append(el("div","eq",`${KON[r.kondisi][0]} ${KON[r.kondisi][1]} · ${r.kota} · ${lalu(r.dibuat)}`));});
  const b=L("lapBanding"),r30=DATA.filter(r=>mnt(r)<=30);
  if(r30.length<3){b.textContent="Belum cukup laporan (minimal 3 dalam 30 menit) untuk dibandingkan dengan data model.";}
  else if(getS()){const ST=getS();
    const ratio=r30.filter(r=>HUJAN.includes(r.kondisi)).length/r30.length;
    const model=(ST.c.precipitation||0)>=0.1||(ST.c.weather_code>=51&&ST.c.weather_code<=82)||ST.c.weather_code>=95;
    b.textContent=ratio>=0.6&&!model?"⚠️ Warga melaporkan hujan di sini, padahal data model belum menunjukkannya."
      :ratio<=0.2&&model?"ℹ️ Data model menunjukkan hujan, tetapi sebagian besar warga melaporkan tidak hujan."
      :"✅ Laporan warga sejalan dengan data model.";
  }
}
function statusLabel(){const s=L("lapLive");s.style.color=LIVE?"#4ade80":"#fbbf24";s.nextSibling.textContent=LIVE?" Live (langsung)":" Menyambung... (data tetap diperbarui tiap 30 detik)";}

async function muatLaporan(){
  if(!SB)return;
  try{
    const {data,error}=await SB.from("laporan").select("id,kota,kondisi,dibuat").eq("kota",kotaNow())
      .gte("dibuat",new Date(Date.now()-6*3600e3).toISOString()).order("dibuat",{ascending:false}).limit(50);
    if(error)throw error;
    DATA=data||[];renderLaporan();
  }catch(e){console.error("Laporan:",e);}
}
async function kirim(k){
  const sisa=Math.ceil((CD-Date.now())/1000);
  if(sisa>0){pesan(`Tunggu ${sisa} detik sebelum melapor lagi.`);return;}
  try{
    const {error}=await SB.from("laporan").insert({kota:kotaNow(),kondisi:k});
    if(error)throw error;
    CD=Date.now()+60000;try{localStorage.setItem("lapor_cd",String(CD));}catch(e){}
    pesan("Terima kasih! Laporanmu terkirim.");muatLaporan();
  }catch(e){console.error(e);pesan("Gagal mengirim laporan. Coba lagi nanti.");}
}

(function(){
  try{
    if(!SUPABASE_URL||!SUPABASE_KEY){console.warn("Laporan warga nonaktif: SUPABASE_URL / SUPABASE_KEY di config.js masih kosong.");return;}
    if(!/^https:\/\/.+\.supabase\.co\/?$/.test(SUPABASE_URL)){console.warn("Laporan warga nonaktif: SUPABASE_URL harus berbentuk https://xxxx.supabase.co");return;}
    if(/^sb_secret_|service_role/.test(SUPABASE_KEY)){console.warn("BERBAHAYA: itu secret key. Pakai publishable key (sb_publishable_...).");return;}
    if(!window.supabase){console.warn("Laporan warga nonaktif: library Supabase gagal dimuat dari CDN (cek internet atau ad-blocker).");return;}
    SB=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
    const T=L("lapTombol");
    Object.keys(KON).forEach(k=>{const b=el("button","chip",KON[k][0]+" "+KON[k][1]);b.onclick=()=>kirim(k);T.append(b);});
    L("laporan").hidden=false;statusLabel();muatLaporan();
    SB.channel("laporan-live").on("postgres_changes",{event:"INSERT",schema:"public",table:"laporan"},p=>{
      const r=p.new;
      if(r&&r.kota===kotaNow()&&!DATA.some(x=>x.id===r.id)){DATA=[r].concat(DATA).slice(0,50);renderLaporan();}
    }).subscribe(st=>{LIVE=st==="SUBSCRIBED";statusLabel();});
    setInterval(muatLaporan,30000);setInterval(renderLaporan,30000);
    L("kota").addEventListener("change",()=>{DATA=[];muatLaporan();});
  }catch(e){console.error(e);}
})();
