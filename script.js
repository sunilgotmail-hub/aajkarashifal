
const signs = [
  {id:"aries",hi:"मेष",en:"Aries",symbol:"♈"},
  {id:"taurus",hi:"वृषभ",en:"Taurus",symbol:"♉"},
  {id:"gemini",hi:"मिथुन",en:"Gemini",symbol:"♊"},
  {id:"cancer",hi:"कर्क",en:"Cancer",symbol:"♋"},
  {id:"leo",hi:"सिंह",en:"Leo",symbol:"♌"},
  {id:"virgo",hi:"कन्या",en:"Virgo",symbol:"♍"},
  {id:"libra",hi:"तुला",en:"Libra",symbol:"♎"},
  {id:"scorpio",hi:"वृश्चिक",en:"Scorpio",symbol:"♏"},
  {id:"sagittarius",hi:"धनु",en:"Sagittarius",symbol:"♐"},
  {id:"capricorn",hi:"मकर",en:"Capricorn",symbol:"♑"},
  {id:"aquarius",hi:"कुंभ",en:"Aquarius",symbol:"♒"},
  {id:"pisces",hi:"मीन",en:"Pisces",symbol:"♓"}
];

const API_BASE =
  "https://www.freehoroscopeapi.com/api/v1/get-horoscope/all";

const TRANSLATE_API = "/api/translate";

let lang = "hi";
let period = "daily";
let readings = {};
let currentDate = "";
let selectedSign = null;
let modalRequestId = 0;

const translationInFlight = new Map();

const $ = id => document.getElementById(id);

const periodNames = {
  daily:{hi:"दैनिक राशिफल",en:"Daily Horoscope"},
  weekly:{hi:"साप्ताहिक राशिफल",en:"Weekly Horoscope"},
  monthly:{hi:"मासिक राशिफल",en:"Monthly Horoscope"}
};

function dateLabel(dateString){
  const date = dateString
    ? new Date(dateString + "T12:00:00Z")
    : new Date();

  return new Intl.DateTimeFormat(
    lang === "hi" ? "hi-IN" : "en-IN",
    {
      weekday:"long",
      day:"numeric",
      month:"long",
      year:"numeric",
      timeZone:"UTC"
    }
  ).format(date);
}

function setNotice(message,type=""){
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

    button.innerHTML = `
      <span class="zodiac-symbol">${s.symbol}</span>
      <span>
        <span class="zodiac-name">${lang==="hi"?s.hi:s.en}</span>
        <span class="zodiac-en">${lang==="hi"?s.en:s.hi}</span>
      </span>
      <span class="card-arrow">›</span>
    `;

    button.addEventListener("click",()=>openSign(s));
    grid.appendChild(button);
  });

  $("todayDate").textContent =
    currentDate ? dateLabel(currentDate) : dateLabel("");

  document.documentElement.lang = lang;

  document.querySelectorAll("[data-hi][data-en]").forEach(el=>{
    el.innerHTML = el.dataset[lang];
  });

  document.querySelectorAll(".period").forEach(b=>{
    b.classList.toggle("active",b.dataset.period===period);
  });

  $("year").textContent = new Date().getFullYear();
}

// Split long text into pieces accepted by our translation endpoint.
function splitText(text,maxLength=1600){
  const sentences =
    text.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g) || [text];

  const chunks = [];
  let current = "";

  for(const sentence of sentences){
    if(sentence.length > maxLength){
      if(current.trim()){
        chunks.push(current.trim());
        current = "";
      }

      const words = sentence.split(/(\s+)/);

      for(const word of words){
        if((current + word).length > maxLength && current.trim()){
          chunks.push(current.trim());
          current = "";
        }
        current += word;
      }
    }else if((current + sentence).length > maxLength && current.trim()){
      chunks.push(current.trim());
      current = sentence;
    }else{
      current += sentence;
    }
  }

  if(current.trim()) chunks.push(current.trim());

  return chunks;
}

// Translate English horoscope into Hindi.
async function translateToHindi(text,cacheKey){
  const storageKey = "aajkarashifal_hi_" + cacheKey;

  try{
    const saved = localStorage.getItem(storageKey);

    if(saved){
      const cached = JSON.parse(saved);

      if(cached.source === text && cached.translation){
        return cached.translation;
      }
    }
  }catch(e){
    console.warn("Translation cache unavailable.");
  }

  if(translationInFlight.has(storageKey)){
    return translationInFlight.get(storageKey);
  }

  const task = (async()=>{
    const chunks = splitText(text);
    const translated = [];

    for(const chunk of chunks){
      const response = await fetch(TRANSLATE_API,{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Accept":"application/json"
        },
        body:JSON.stringify({text:chunk})
      });

      if(!response.ok){
        throw new Error("Translation API failed: " + response.status);
      }

      const result = await response.json();

      if(!result.ok || !result.translation){
        throw new Error("Hindi translation unavailable.");
      }

      translated.push(result.translation);
    }

    const finalText = translated.join(" ");

    try{
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          source:text,
          translation:finalText
        })
      );
    }catch(e){
      console.warn("Could not save translation cache.");
    }

    return finalText;
  })();

  translationInFlight.set(storageKey,task);

  try{
    return await task;
  }finally{
    translationInFlight.delete(storageKey);
  }
}

function renderMeta(item){
  const meta = $("modalMeta");
  meta.innerHTML = "";

  if(item && Array.isArray(item.lucky_numbers) &&
     item.lucky_numbers.length){

    const span = document.createElement("span");

    span.textContent =
      (lang==="hi"?"शुभ अंक: ":"Lucky numbers: ") +
      item.lucky_numbers.join(", ");

    meta.appendChild(span);
  }

  if(item && item.lucky_color){
    const color = typeof item.lucky_color === "string"
      ? item.lucky_color
      : item.lucky_color.name;

    if(color){
      const span = document.createElement("span");

      span.textContent =
        (lang==="hi"?"शुभ रंग: ":"Lucky colour: ") + color;

      meta.appendChild(span);
    }
  }
}

async function loadPeriod(which){
  if(readings[which]) return readings[which];

  setNotice(
    lang==="hi"
      ?"लाइव राशिफल डेटा लोड हो रहा है…"
      :"Loading live horoscope data…"
  );

  try{
    const response = await fetch(
      `${API_BASE}?period=${encodeURIComponent(which)}`,
      {
        method:"GET",
        headers:{"Accept":"application/json"},
        cache:"no-store"
      }
    );

    if(!response.ok){
      throw new Error("API request failed ("+response.status+")");
    }

    const json = await response.json();
    const data = json && json.data;

    if(!data ||
       !Array.isArray(data.horoscopes) ||
       data.horoscopes.length !== 12){
      throw new Error("Incomplete horoscope data.");
    }

    const mapped = {};

    data.horoscopes.forEach(item=>{
      const key = String(item.sign || "").toLowerCase();

      if(item.horoscope && key){
        mapped[key] = item;
      }
    });

    if(signs.some(s=>!mapped[s.id])){
      throw new Error("Some zodiac readings are missing.");
    }

    readings[which] = mapped;

    if(which==="daily"){
      currentDate = data.date || "";
    }

    setNotice(
      (lang==="hi"?"लाइव ":"Live ") +
      periodNames[which].en +
      " data · " +
      (data.date || "Current period") +
      (lang==="hi"?" · स्रोत से प्राप्त":" · Fetched from provider"),
      "live"
    );

    render();

    return mapped;

  }catch(error){
    console.error("Horoscope API:",error);

    setNotice(
      lang==="hi"
        ?"लाइव डेटा अभी उपलब्ध नहीं है। कृपया बाद में कोशिश करें।"
        :"Live data is temporarily unavailable. Please try again later.",
      "error"
    );

    throw error;
  }
}

async function openSign(sign){
  selectedSign = sign;

  const requestId = ++modalRequestId;
  const selectedPeriod = period;

  $("modalSymbol").textContent = sign.symbol;

  $("modalTitle").textContent =
    lang==="hi" ? sign.hi+" राशिफल" : sign.en+" Horoscope";

  $("modalPeriod").textContent =
    periodNames[selectedPeriod][lang].toUpperCase();

  $("modalCopy").textContent =
    lang==="hi" ? "राशिफल लोड हो रहा है…" : "Loading horoscope…";

  $("modalMeta").innerHTML = "";

  $("modalFootnote").textContent =
    lang==="hi"
      ?"ज्योतिष सामान्य जानकारी और मनोरंजन के उद्देश्य से है।"
      :"Astrology is for general information and entertainment only.";

  $("modalBackdrop").hidden = false;

  try{
    const set = await loadPeriod(selectedPeriod);
    const item = set[sign.id];

    if(!item) throw new Error("Horoscope not found.");

    let displayText = item.horoscope;
    let translationFailed = false;

    if(lang==="hi"){
      $("modalCopy").textContent = "हिंदी में अनुवाद हो रहा है…";

      const dateKey =
        currentDate || new Date().toISOString().slice(0,10);

      const cacheKey =
        `${dateKey}_${selectedPeriod}_${sign.id}`;

      try{
        displayText = await translateToHindi(
          item.horoscope,
          cacheKey
        );
      }catch(error){
        console.error("Hindi translation:",error);
        translationFailed = true;
        displayText = item.horoscope;
      }
    }

    // Prevent an older request from replacing a newer selection.
    if(requestId !== modalRequestId) return;

    $("modalTitle").textContent =
      lang==="hi" ? sign.hi+" राशिफल" : sign.en+" Horoscope";

    $("modalCopy").textContent = displayText;

    $("modalPeriod").textContent =
      periodNames[selectedPeriod][lang].toUpperCase() +
      " · " + (item.date || currentDate || "");

    renderMeta(item);

    if(lang==="hi" && translationFailed){
      $("modalFootnote").textContent =
        "हिंदी अनुवाद अभी उपलब्ध नहीं है। नीचे मूल English राशिफल दिखाया गया है।";
    }else{
      $("modalFootnote").textContent =
        lang==="hi"
          ?"स्रोत: FreeHoroscopeAPI। ज्योतिष सामान्य जानकारी और मनोरंजन के लिए है।"
          :"Source: FreeHoroscopeAPI. Astrology is for general information and entertainment only.";
    }

  }catch(error){
    if(requestId !== modalRequestId) return;

    $("modalCopy").textContent =
      lang==="hi"
        ?"यह राशिफल अभी उपलब्ध नहीं है। कृपया दोबारा कोशिश करें।"
        :"We could not load this reading. Please try again later.";

    $("modalFootnote").textContent = "";
  }
}

// Hindi / English toggle
$("languageToggle").addEventListener("click",()=>{
  lang = lang==="hi" ? "en" : "hi";

  render();

  if(selectedSign && !$("modalBackdrop").hidden){
    openSign(selectedSign);
  }
});

// Daily / Weekly / Monthly tabs
document.querySelectorAll(".period").forEach(button=>{
  button.addEventListener("click",async()=>{
    period = button.dataset.period;

    render();

    if(selectedSign && !$("modalBackdrop").hidden){
      openSign(selectedSign);
    }else{
      try{
        await loadPeriod(period);
      }catch(e){}
    }
  });
});

// Close modal
$("modalClose").addEventListener("click",()=>{
  modalRequestId++;
  $("modalBackdrop").hidden = true;
});

$("modalBackdrop").addEventListener("click",e=>{
  if(e.target === $("modalBackdrop")){
    modalRequestId++;
    $("modalBackdrop").hidden = true;
  }
});

document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
    modalRequestId++;
    $("modalBackdrop").hidden = true;
  }
});

render();
loadPeriod("daily").catch(()=>{});
