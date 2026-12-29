const signs = [
  {id:"aries",hi:"मेष",en:"Aries",symbol:"♈",color:"लाल / Red",number:"9",copyHi:"आज किसी नए काम की शुरुआत करने से पहले योजना पर ध्यान दें। बातचीत में धैर्य रखें और जल्दबाज़ी से बचें।",copyEn:"Plan carefully before starting something new today. Be patient in conversations and avoid rushing decisions."},
  {id:"taurus",hi:"वृषभ",en:"Taurus",symbol:"♉",color:"सफेद / White",number:"6",copyHi:"आज नियमित कामों को व्यवस्थित करने का अच्छा अवसर है। खर्चों पर नज़र रखें और परिवार के साथ समय बिताएं।",copyEn:"Today is a good time to organise routine tasks. Keep an eye on expenses and make time for family."},
  {id:"gemini",hi:"मिथुन",en:"Gemini",symbol:"♊",color:"हरा / Green",number:"5",copyHi:"नई जानकारी और बातचीत से उपयोगी विचार मिल सकते हैं। किसी महत्वपूर्ण बात को समझने के लिए सवाल पूछें।",copyEn:"Conversations and new information may offer useful ideas. Ask questions when you need clarity on an important matter."},
  {id:"cancer",hi:"कर्क",en:"Cancer",symbol:"♋",color:"क्रीम / Cream",number:"2",copyHi:"आज अपनी प्राथमिकताओं को समय दें। भावनात्मक फैसलों में संतुलन रखें और आराम के लिए भी समय निकालें।",copyEn:"Give your priorities proper attention today. Stay balanced with emotional decisions and make time to rest."},
  {id:"leo",hi:"सिंह",en:"Leo",symbol:"♌",color:"सुनहरा / Gold",number:"1",copyHi:"अपनी बात आत्मविश्वास से रखें, लेकिन दूसरों की राय भी सुनें। टीम के साथ मिलकर काम करने से मदद मिल सकती है।",copyEn:"Express yourself with confidence while listening to others. Working together may help move a shared task forward."},
  {id:"virgo",hi:"कन्या",en:"Virgo",symbol:"♍",color:"नेवी / Navy",number:"5",copyHi:"छोटी-छोटी बातों पर ध्यान देने से काम बेहतर हो सकता है। दिन की शुरुआत प्राथमिकताएं तय करके करें।",copyEn:"Attention to detail can improve your work today. Start by setting clear priorities for the day."},
  {id:"libra",hi:"तुला",en:"Libra",symbol:"♎",color:"गुलाबी / Pink",number:"6",copyHi:"किसी उलझन को बातचीत से सुलझाने की कोशिश करें। अपने समय और जिम्मेदारियों के बीच संतुलन बनाए रखें।",copyEn:"Try resolving a concern through an open conversation. Maintain balance between your time and responsibilities."},
  {id:"scorpio",hi:"वृश्चिक",en:"Scorpio",symbol:"♏",color:"मरून / Maroon",number:"9",copyHi:"किसी निर्णय से पहले पूरी जानकारी जुटाएं। शांत रहकर आगे बढ़ना आज आपके लिए उपयोगी रहेगा।",copyEn:"Gather the full facts before making a decision. A calm and measured approach may serve you well today."},
  {id:"sagittarius",hi:"धनु",en:"Sagittarius",symbol:"♐",color:"बैंगनी / Purple",number:"3",copyHi:"सीखने या नई योजना बनाने के लिए समय निकालें। बड़े लक्ष्य को छोटे और व्यावहारिक कदमों में बांटें।",copyEn:"Make time to learn or shape a new plan. Break a larger goal into smaller, practical steps."},
  {id:"capricorn",hi:"मकर",en:"Capricorn",symbol:"♑",color:"भूरा / Brown",number:"8",copyHi:"लगातार प्रयास से अधूरे काम आगे बढ़ सकते हैं। अपनी क्षमता के अनुसार काम लें और अनावश्यक दबाव न बनाएं।",copyEn:"Consistent effort can help progress unfinished work. Take on what is manageable and avoid unnecessary pressure."},
  {id:"aquarius",hi:"कुंभ",en:"Aquarius",symbol:"♒",color:"आसमानी / Sky blue",number:"4",copyHi:"किसी समस्या को अलग नजरिए से देखने पर नया रास्ता मिल सकता है। उपयोगी सुझावों के लिए खुले रहें।",copyEn:"A fresh perspective may reveal another way forward. Stay open to practical suggestions from others."},
  {id:"pisces",hi:"मीन",en:"Pisces",symbol:"♓",color:"समुद्री हरा / Sea green",number:"7",copyHi:"रचनात्मक कामों और निजी समय के लिए अच्छा मौका है। जरूरी काम पहले पूरे करें, फिर आराम करें।",copyEn:"This can be a useful time for creative tasks and personal space. Finish essential work before taking a break."}
];
let lang = "hi";
let period = "daily";
const grid = document.getElementById("zodiacGrid");
const backdrop = document.getElementById("modalBackdrop");
const $ = id => document.getElementById(id);
function dateLabel(){
  const locale = lang === "hi" ? "hi-IN" : "en-IN";
  return new Intl.DateTimeFormat(locale,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
}
function render(){
  grid.innerHTML = "";
  signs.forEach(s=>{
    const button = document.createElement("button");
    button.className = "zodiac-card";
    button.type = "button";
    button.innerHTML = `<span class="zodiac-symbol">${s.symbol}</span><span><span class="zodiac-name">${lang==="hi"?s.hi:s.en}</span><span class="zodiac-en">${lang==="hi"?s.en:s.hi}</span></span><span class="card-arrow">›</span>`;
    button.addEventListener("click",()=>openSign(s));
    grid.appendChild(button);
  });
  $("todayDate").textContent = dateLabel();
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-hi][data-en]").forEach(el=>{
    const value = el.dataset[lang];
    if(value !== undefined) el.innerHTML = value;
  });
  document.querySelectorAll(".period").forEach(b=>b.classList.toggle("active",b.dataset.period===period));
  $("year").textContent = new Date().getFullYear();
}
function openSign(s){
  $("modalSymbol").textContent=s.symbol;
  $("modalTitle").textContent=lang==="hi"?s.hi+" राशिफल":s.en+" Horoscope";
  $("modalPeriod").textContent=({daily:lang==="hi"?"आज का राशिफल":"DAILY HOROSCOPE",weekly:lang==="hi"?"साप्ताहिक राशिफल":"WEEKLY HOROSCOPE",monthly:lang==="hi"?"मासिक राशिफल":"MONTHLY HOROSCOPE"})[period];
  let copy = lang==="hi"?s.copyHi:s.copyEn;
  if(period==="weekly") copy += lang==="hi"?" आने वाले दिनों में योजनाबद्ध तरीके से आगे बढ़ें और जरूरी बातचीत समय पर करें।":" Over the coming days, move ahead with a plan and have important conversations on time.";
  if(period==="monthly") copy += lang==="hi"?" पूरे महीने छोटे लक्ष्यों पर लगातार काम करना बेहतर रहेगा।":" Throughout the month, steady progress on smaller goals may be more helpful.";
  $("modalCopy").textContent=copy;
  $("luckyColor").textContent=(lang==="hi"?"शुभ रंग: ":"Lucky colour: ")+s.color;
  $("luckyNumber").textContent=(lang==="hi"?"शुभ अंक: ":"Lucky number: ")+s.number;
  backdrop.hidden=false;
}
$("languageToggle").addEventListener("click",()=>{lang=lang==="hi"?"en":"hi";render();});
document.querySelectorAll(".period").forEach(b=>b.addEventListener("click",()=>{period=b.dataset.period;render();}));
$("modalClose").addEventListener("click",()=>backdrop.hidden=true);
backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.hidden=true;});
document.addEventListener("keydown",e=>{if(e.key==="Escape")backdrop.hidden=true;});
render();
