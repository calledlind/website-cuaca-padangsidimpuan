let GEMPA={},TABG="terbaru";
const JT="https://data.bmkg.go.id/DataMKG/TEWS/";
const jarak=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h)));};
function itemGempa(g){
  const d=document.createElement("div");d.className="eq";
  const p=String(g.Coordinates||"").split(","),la=parseFloat(p[0]),lo=parseFloat(p[1]);
  const km=isFinite(la)&&isFinite(lo)?jarak(GEMPA.la,GEMPA.lo,la,lo):null;
  const b=document.createElement("b");b.textContent="M "+g.Magnitude;
  const s=document.createElement("small");
  s.textContent=`${g.Tanggal}, ${g.Jam} · Kedalaman ${g.Kedalaman}`+(km!==null?` · ±${km} km dari ${GEMPA.nama}`:"")+(g.Potensi?` · ${g.Potensi}`:"")+(g.Dirasakan?` · Dirasakan: ${g.Dirasakan}`:"");
  d.append(b," "+g.Wilayah,document.createElement("br"),s);return d;
}
function renderGempa(){
  const tabs=[["terbaru","Terbaru"],["m5","M 5.0+ (15)"],["rasa","Dirasakan (15)"]].filter(t=>GEMPA[t[0]]&&GEMPA[t[0]].length);
  if(!tabs.length)return;
  if(!tabs.some(t=>t[0]===TABG))TABG=tabs[0][0];
  const bar=document.getElementById("gempaTabs");bar.innerHTML="";
  tabs.forEach(([k,n])=>{const b=document.createElement("button");b.textContent=n;b.className=k===TABG?"on":"";
    b.onclick=()=>{TABG=k;renderGempa();};bar.append(b);});
  const L=document.getElementById("gempaList");L.innerHTML="";
  GEMPA[TABG].forEach(g=>{try{L.append(itemGempa(g));}catch(e){}});
  document.getElementById("gempa").hidden=false;
}
async function muatGempa(la,lo,nama){
  const get=u=>fetch(JT+u).then(r=>{if(!r.ok)throw 0;return r.json();});
  const r=await Promise.allSettled([get("autogempa.json"),get("gempaterkini.json"),get("gempadirasakan.json")]);
  const arr=x=>{try{return x.status==="fulfilled"?[].concat(x.value.Infogempa.gempa):null;}catch(e){return null;}};
  GEMPA={la:+la,lo:+lo,nama,terbaru:arr(r[0]),m5:arr(r[1]),rasa:arr(r[2])};
  try{renderGempa();}catch(e){console.error(e);}
}
