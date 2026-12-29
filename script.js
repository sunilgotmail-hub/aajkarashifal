const signs = [
  {id:"aries",hi:"मेष",en:"Aries",symbol:"♈"},{id:"taurus",hi:"वृषभ",en:"Taurus",symbol:"♉"},
  {id:"gemini",hi:"मिथुन",en:"Gemini",symbol:"♊"},{id:"cancer",hi:"कर्क",en:"Cancer",symbol:"♋"},
  {id:"leo",hi:"सिंह",en:"Leo",symbol:"♌"},{id:"virgo",hi:"कन्या",en:"Virgo",symbol:"♍"},
  {id:"libra",hi:"तुला",en:"Libra",symbol:"♎"},{id:"scorpio",hi:"वृश्चिक",en:"Scorpio",symbol:"♏"},
  {id:"sagittarius",hi:"धनु",en:"Sagittarius",symbol:"♐"},{id:"capricorn",hi:"मकर",en:"Capricorn",symbol:"♑"},
  {id:"aquarius",hi:"कुंभ",en:"Aquarius",symbol:"♒"},{id:"pisces",hi:"मीन",en:"Pisces",symbol:"♓"}
];

const API_BASE = "https://www.freehoroscopeapi.com/api/v1/get-horoscope/all";
let lang = "hi";
let period = "daily";
let readings = {};
let currentDate = "";
let selectedSign = null;

const $ = id => document.getElementById(id);
const periodNames = {
  daily:{hi:"दैनिक राशिफल",en:"Daily Horoscope"},
  weekly:{hi:"साप्ताहिक राशिफल",en:"Weekly Horoscope"},
  monthly:{hi:"मासिक राशिफल",en:"Monthly Horoscope"}
};

function dateLabel(dateString){
  const date = dateString ? new Date(dateString + "T12:00:00Z") : new Date();
  return new Intl.DateTimeFormat(lang==="hi"?"hi-IN":"en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(date);
}
function setNotice(message, type=""){
  const notice = $("dataNotice");
  notice.className = "notice" + (type ? " " + type : "");
  $("noticeText").textContent = message;
}
function render(){
  const grid = $("zodiacGrid");
  grid.innerHTML = "";
  signs.forEach(s=>{
    const button = document.createElement("button");
    button.className = "zodiac-card";
    button.type = "button";
    button.innerHTML = `<span class="zodiac-symbol">${s.symbol}</span><span><span class="zodiac-name">${lang==="hi"?s.hi:s.en}</span><span class="zodiac-en">${lang==="hi"?s.en:s.hi}</span></span><span class="card-arrow">›</span>`;
    button.addEventListener("click",()=>openSign(s));
    grid.appendChild(button);
  });
  $("todayDate").textContent = currentDate ? dateLabel(currentDate) : dateLabel("");
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-hi][data-en]").forEach(el=>{
    el.innerHTML = el.dataset[lang];
  });
  document.querySelectorAll(".period").forEach(b=>b.classList.toggle("active",b.dataset.period===period));
  $("year").textContent = new Date().getFullYear();
}
function renderMeta(item){
  const meta = $("modalMeta");
  meta.innerHTML = "";
  if(item && Array.isArray(item.lucky_numbers) && item.lucky_numbers.length){
    const span=document.createElement("span");
    span.textContent="Lucky numbers: "+item.lucky_numbers.join(", ");
    meta.appendChild(span);
  }
  if(item && item.lucky_color){
    const color = typeof item.lucky_color === "string" ? item.lucky_color : item.lucky_color.name;
    if(color){const span=document.createElement("span");span.textContent="Lucky colour: "+color;meta.appendChild(span);}
  }
}
async function loadPeriod(which){
  if(readings[which]) return readings[which];
  setNotice(lang==="hi"?"लाइव राशिफल डेटा लोड हो रहा है…":"Loading live horoscope data…");
  try{
    const response = await fetch(`${API_BASE}?period=${encodeURIComponent(which)}`, {
      method:"GET",
      headers:{ "Accept":"application/json" },
      cache:"no-store"
    });
    if(!response.ok) throw new Error(`API request failed (${response.status})`);
    const json = await response.json();
    const data = json && json.data;
    if(!data || !Array.isArray(data.horoscopes) || data.horoscopes.length !== 12){
      throw new Error("The API returned an incomplete horoscope set.");
    }
    const mapped = {};
    data.horoscopes.forEach(item=>{
      const key = String(item.sign || "").toLowerCase();
      if(!item.horoscope || !key) return;
      mapped[key] = item;
    });
    if(signs.some(s=>!mapped[s.id])) throw new Error("One or more zodiac readings are missing.");
    readings[which] = mapped;
    if(which==="daily") currentDate = data.date || "";
    setNotice(
      (lang==="hi"?"लाइव ":"Live ")+periodNames[which].en+" data · "+(data.date || "Current period")+" · "+(lang==="hi"?"स्रोत से प्राप्त":"Fetched from provider"),
      "live"
    );
    render();
    return mapped;
  }catch(error){
    console.error("Horoscope API:",error);
    setNotice(
      lang==="hi"
        ?"लाइव डेटा अभी उपलब्ध नहीं है। कृपया कुछ देर बाद फिर कोशिश करें।"
        :"Live data is temporarily unavailable. Please try again in a moment.",
      "error"
    );
    throw error;
  }
}
async function openSign(sign){
  selectedSign=sign;
  $("modalSymbol").textContent=sign.symbol;
  $("modalTitle").textContent=sign.en+" Horoscope";
  $("modalPeriod").textContent=periodNames[period].en.toUpperCase();
  $("modalCopy").textContent="Loading live horoscope…";
  $("modalMeta").innerHTML="";
  $("modalFootnote").textContent="Live horoscope supplied by FreeHoroscopeAPI. Astrology is for general information and entertainment only.";
  $("modalBackdrop").hidden=false;
  try{
    const set = await loadPeriod(period);
    const item = set[sign.id];
    $("modalTitle").textContent=item.sign+" Horoscope";
    $("modalCopy").textContent=item.horoscope;
    $("modalPeriod").textContent=periodNames[period].en.toUpperCase()+" · "+(item.date || currentDate || "");
    renderMeta(item);
  }catch(error){
    $("modalCopy").textContent="We could not load this reading right now. Please close this window and try again later.";
  }
}

$("languageToggle").addEventListener("click",()=>{
  lang=lang==="hi"?"en":"hi";
  render();
  if(selectedSign && !$("modalBackdrop").hidden){
    $("modalTitle").textContent=selectedSign.en+" Horoscope";
  }
});
document.querySelectorAll(".period").forEach(button=>{
  button.addEventListener("click",async()=>{
    period=button.dataset.period;
    render();
    try{ await loadPeriod(period); }
    catch(e){ /* The status message already explains the issue. */ }
  });
});
$("modalClose").addEventListener("click",()=>$("modalBackdrop").hidden=true);
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))$("modalBackdrop").hidden=true;});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("modalBackdrop").hidden=true;});

render();
loadPeriod("daily").catch(()=>{});
