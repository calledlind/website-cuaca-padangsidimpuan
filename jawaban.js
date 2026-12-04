const PROFIL=[["umum","Umum","🌤️"],["motor","Motor","🏍️"],["olahraga","Olahraga","🏃"],["rumah","Rumah tangga","🏠"],["pedagang","Pedagang","🛒"],["petani","Petani","🌾"],["mahasiswa","Mahasiswa","🎓"]];
let PROF="umum";
try{const s=localStorage.getItem("profil");if(PROFIL.some(p=>p[0]===s))PROF=s;}catch(e){}
const E=id=>document.getElementById(id);

function situasi(S){
  const {c,h,i0}=S,pr=h.precipitation_probability,pc=h.precipitation;
  let fr=-1;
  for(let k=0;k<12&&i0+k<h.time.length;k++){if((pr[i0+k]||0)>=60||(pc[i0+k]||0)>=0.3){fr=k;break;}}
  const uv=h.uv_index[i0]||0,rainNow=(c.precipitation||0)>=0.1||(c.weather_code>=51&&c.weather_code<=82);
  return{t:c.temperature_2m,w:c.wind_speed_10m,rh:c.relative_humidity_2m,uv,code:c.weather_code,mm:c.precipitation||0,day:c.is_day,dl:S.dl,rainNow,
    soon:fr>=0&&fr<=5&&!rainNow,kapan:fr===0?"dalam waktu dekat":"sekitar "+(fr>0?h.time[i0+fr].slice(11,16):""),
    p6:Math.max(...pr.slice(i0,i0+6).map(x=>x||0)),storm:c.weather_code>=95,hot:c.temperature_2m>=33||uv>=8};
}

const R={
 umum:s=>s.storm?["bad","⛈️","Hindari area terbuka, ada badai petir."]:s.rainNow?["warn","☔","Sedang hujan. Bawa payung atau tunda keluar."]:s.soon?["warn","☂️",`Bawa payung, hujan mungkin mulai ${s.kapan}.`]:s.w>=30?["warn","💨","Angin kencang, hati-hati di luar ruangan."]:s.hot?["warn","🔥","Panas dan UV tinggi. Pakai pelindung dan minum cukup."]:["ok","✅","Cuaca aman untuk beraktivitas."],
 motor:s=>s.storm?["bad","⛈️","Jangan berkendara dulu, ada petir dan badai."]:s.rainNow?[s.mm>=2.5?"bad":"warn","🌧️","Jalan licin. Siapkan jas hujan atau tunda perjalanan."]:s.code===45||s.code===48?["warn","🌫️","Berkabut. Nyalakan lampu dan jaga jarak aman."]:s.w>=30?["warn","💨","Angin kencang, waspada di jalan terbuka dan jembatan."]:s.soon?["warn","🧥",`Bawa jas hujan, hujan mungkin mulai ${s.kapan}.`]:["ok","🏍️","Aman untuk berkendara motor."],
 olahraga:s=>s.storm?["bad","⛈️","Tunda olahraga di luar, ada petir dan badai."]:s.rainNow?["warn","🌧️","Sedang hujan. Pilih olahraga dalam ruangan."]:s.hot?["warn","🔥","Panas dan UV tinggi. Olahraga pagi atau sore, bawa air."]:s.soon?["warn","⏱️",`Selesaikan olahragamu lebih awal, hujan mungkin datang ${s.kapan}.`]:["ok","🏃","Waktu yang bagus untuk olahraga di luar."],
 rumah:s=>s.rainNow?["bad","🌧️","Sedang hujan. Angkat jemuran."]:s.soon?["warn","🏠",`Angkat jemuran lebih awal, hujan mungkin datang ${s.kapan}.`]:!s.day?["warn","🌙","Sudah malam. Rencanakan jemur besok pagi."]:s.rh>=85?["warn","💧","Udara sangat lembap, jemuran akan lama kering."]:["ok","👕","Aman menjemur pakaian hari ini."],
 pedagang:s=>s.storm?["bad","⛈️","Bahaya untuk lapak terbuka. Amankan dagangan dan berlindung."]:s.rainNow?["warn","☔","Sedang hujan. Lindungi dagangan dengan terpal."]:s.w>=30?["warn","💨","Angin kencang. Amankan tenda dan barang ringan."]:s.soon?["warn","☂️",`Siapkan terpal, hujan mungkin mulai ${s.kapan}.`]:s.hot?["warn","🔥","Cuaca panas. Simpan barang yang tidak tahan panas di tempat teduh."]:["ok","🛒","Cuaca mendukung berjualan di luar."],
 petani:s=>s.storm?["bad","⛈️","Hentikan kerja di lahan terbuka, ada petir."]:s.rainNow?["warn","🌧️","Sedang hujan. Tunda penyemprotan dan pemupukan."]:s.w>=20?["warn","💨","Angin cukup kencang. Tunda penyemprotan agar tidak terbawa angin."]:s.soon?["warn","⏱️",`Tunda penyemprotan atau pemupukan, hujan mungkin mulai ${s.kapan}.`]:["ok","🌾","Kondisi baik untuk bekerja di lahan."],
 mahasiswa:s=>s.storm?["bad","⛈️","Tunda perjalanan ke kampus, ada badai petir."]:s.rainNow?["warn","☔","Sedang hujan. Bawa payung atau jas hujan ke kampus."]:s.soon?["warn","☂️",`Bawa payung, hujan mungkin mulai ${s.kapan}.`]:s.hot?["warn","🔥","Panas terik. Bawa air minum dan topi."]:["ok","🎓","Cuaca aman untuk ke kampus."]
};

function renderJawaban(){
  if(!STATE)return;
  try{
    const s=situasi(STATE),[lv,ic,hd]=R[PROF](s);
    let d=`Peluang hujan 6 jam ke depan ${s.p6}% · ${Math.round(s.t)}°C · angin ${s.w} km/j`;
    if(PROF==="petani"&&s.dl)d+=` · hujan 7 hari ke depan ±${Math.round(s.dl.precipitation_sum.slice(8,15).reduce((a,b)=>a+(b||0),0))} mm`;
    E("jawaban").className="card answer "+lv;
    E("ansIc").textContent=ic;E("ansH").textContent=hd;E("ansD").textContent=d;
  }catch(e){console.error(e);}
}
function buatChip(){
  const bar=E("chips");bar.innerHTML="";
  PROFIL.forEach(([k,n,i])=>{
    const b=document.createElement("button");b.textContent=i+" "+n;b.className="chip"+(k===PROF?" on":"");
    b.setAttribute("aria-pressed",k===PROF);
    b.onclick=()=>{PROF=k;try{localStorage.setItem("profil",k);}catch(e){}buatChip();renderJawaban();};
    bar.append(b);});
}
buatChip();
