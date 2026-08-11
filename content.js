(function(){
'use strict';
var bootAttempts=0;
function boot(){
  bootAttempts++;
  if(typeof mw==='undefined'||!mw.AllRows||Object.keys(mw.AllRows).length===0){
    if(bootAttempts<120)setTimeout(boot,500);return;}
  if(window.__TSE_HEATMAP__)return;
  initFAB();startDashboard();
}
function initFAB(){
  var fab=document.createElement('button');fab.id='tse-dash-fab';fab.textContent='📊';
  fab.style.cssText='position:fixed;bottom:20px;right:20px;z-index:999999;width:48px;height:48px;border-radius:50%;background:#161b22;border:2px solid #30363d;color:#58a6ff;font-size:22px;cursor:pointer;box-shadow:0 4px 20px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;transition:all 0.2s;';
  fab.title='داشبورد بازار (Alt+D)';
  fab.onmouseover=function(){fab.style.borderColor='#58a6ff';fab.style.transform='scale(1.1)';};
  fab.onmouseout=function(){fab.style.borderColor='#30363d';fab.style.transform='scale(1)';};
  fab.onclick=function(){if(window.__TSE_HEATMAP__)window.__TSE_HEATMAP__.toggle();};
  document.body.appendChild(fab);
  document.addEventListener('keydown',function(e){
    if(e.altKey&&(e.key==='d'||e.key==='D'||e.key==='ی')){e.preventDefault();
      if(window.__TSE_HEATMAP__)window.__TSE_HEATMAP__.toggle();}});
}

function startDashboard(){

/* ════════════════════════════════════════════════════════════
   بخش ۱: ثابت‌ها و پیکربندی
════════════════════════════════════════════════════════════ */
var C_REAL='#58a6ff',C_LEGAL='#a371f7';
var C_REAL_SOFT='rgba(88,166,255,0.75)',C_LEGAL_SOFT='rgba(163,113,247,0.75)';
var C_REAL_FAINT='rgba(88,166,255,0.55)',C_LEGAL_FAINT='rgba(163,113,247,0.55)';
var C_UP='#00c853',C_DOWN='#ff1744',C_WARN='#e3b341';
var C_QB='#00bfa5',C_QS='#ef5350';
var C_GOLD='#ffd700';
var QWATCH_MIN_REMAIN=10;
var DEFAULT_USD_RATE=2000000;

var SITE_FILTERS=[
  {key:'ShowSaham',label:'سهام',short:'saham'},
  {key:'ShowPayeFarabourse',label:'پایه فرابورس',short:'paye'},
  {key:'ShowHaghTaghaddom',label:'حق تقدم',short:'hagh'},
  {key:'ShowOraghMosharekat',label:'اوراق بدهی',short:'oragh'},
  {key:'ShowEkhtiarForoush',label:'اختیار معامله',short:'ekhtiar'},
  {key:'ShowAti',label:'آتی',short:'ati'},
  {key:'ShowSandoogh',label:'صندوق',short:'sandoogh'},
  {key:'ShowKala',label:'بورس کالا',short:'kala'},
  {key:'ShowTAL',label:'معاملات پایانی',short:'tal'},
  {key:'ShowEnergy',label:'انرژی',short:'energy'},
  {key:'ShowHousingFacilities',label:'تسهیلات مسکن',short:'housing'}
];

var SOUND_TYPES={
  classic:{freq:[880],dur:0.15,gap:0.25},
  rising:{freq:[440,660,880],dur:0.12,gap:0.15},
  alarm:{freq:[1200,1200,1200],dur:0.08,gap:0.12},
  soft:{freq:[520],dur:0.2,gap:0.3},
  double:{freq:[700,900],dur:0.1,gap:0.2}
};

var CFG={sizeBy:'realbuy',colorBy:'plp',colorRange:'auto',customRange:5,
  showPercent:true,showPrice:false,showSectorLabel:true,
  minCellPx:4,minValue:0,sectorFilter:'',
  refreshMs:2000,gap:1,viewMode:'normal',queueMode:'all',
  groupMode:'grouped',sortBySize:false,sortByColor:false,
  intradayMode:'percent'};

var ST={visible:true,minimized:false,fullscreen:false,
  data:[],sectors:{},sectorMap:{},maxVal:3,lastRender:0,lastValueRender:0,lastWatchRender:0,lastQWatchRender:0,lastTVRender:0,
  dragStart:null,timer:null,saveTimer:null,
  activeTab:'map',valueClosedDone:false,
  snapshot:null,snapshotTime:null,snapMode:'normal',
  queueMax:{},soundAlert:false,alertState:'below',alertLevel:null,
  sectorZoom:null,storagePrefix:'tsehm_',
  siteFilterState:{saham:true,paye:true,hagh:false,oragh:false,ekhtiar:false,ati:false,sandoogh:false,kala:false,tal:false,energy:false,housing:false},
  storageSync:true,hiddenSectors:[],
  usdRate:DEFAULT_USD_RATE,
  intraPts:[],intraHover:null,
  symHistory:{},watchlist:[],watchNotifs:{},watchThresholds:{},watchLastPct:{},
  qwatchExcludedBuy:[],qwatchExcludedSell:[],qwatchMode:'falling',
  qwatchLastHash:'',
  qPeaksCache:null,qPeaksCacheTime:0,qPeaksCacheDate:'',
  notifSettings:{enabled:true,sound:true,browserNotif:false,soundType:'classic',queueAlerts:true,badgeThreshold:70},
  lastAutoSnap:0,lastAutoSnapCheck:0,lastTval:0,lastHistRec:0,lastTVCalc:0,
  modalOpen:false,modalSelection:[],
  tvList:[],
  intradayCache:null,intradayCacheTime:0};

/* ════════════════════════════════════════════════════════════
   بخش ۲: تاریخ شمسی
════════════════════════════════════════════════════════════ */
function g2j(gy,gm,gd){var gdm=[0,31,59,90,120,151,181,212,243,273,304,334];
var jy=(gy<=1600)?0:979;gy-=(gy<=1600)?621:1600;var gy2=(gm>2)?(gy+1):gy;
var days=365*gy+parseInt((gy2+3)/4)-parseInt((gy2+99)/100)+parseInt((gy2+399)/400)-80+gd+gdm[gm-1];
jy+=33*parseInt(days/12053);days%=12053;jy+=4*parseInt(days/1461);days%=1461;
jy+=parseInt((days-1)/365);if(days>365)days=(days-1)%365;
var jm=(days<186)?1+parseInt(days/31):7+parseInt((days-186)/30);
var jd=1+((days<186)?(days%31):((days-186)%30));return[jy,jm,jd];}
function jMonthName(m){return['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'][m-1];}
function jDateStr(j){return j[0]+'/'+(j[1]<10?'0'+j[1]:j[1])+'/'+(j[2]<10?'0'+j[2]:j[2]);}
function todayJ(){var d=new Date();return g2j(d.getFullYear(),d.getMonth()+1,d.getDate());}
function todayJStr(){return jDateStr(todayJ());}
function jKey(j){return j[0]+''+(j[1]<10?'0'+j[1]:j[1])+(j[2]<10?'0'+j[2]:j[2]);}
function parseJKey(k){if(!k||k.length!==8)return null;return[parseInt(k.substring(0,4)),parseInt(k.substring(4,6)),parseInt(k.substring(6,8))];}
function jShortStr(j){return j?j[2]+' '+jMonthName(j[1]):'';}
function isAfterClose(){var d=new Date();return(d.getHours()*60+d.getMinutes())>=905;}

/* ════════════════════════════════════════════════════════════
   بخش ۳: تنظیمات سایت TSETMC
════════════════════════════════════════════════════════════ */
function applySiteFilters(){
  var changed=false;
  for(var i=0;i<SITE_FILTERS.length;i++){
    var f=SITE_FILTERS[i];
    var desired=ST.siteFilterState[f.short];
    if(desired===undefined)continue;
    var current=mw.Settings[f.key]||0;
    var want=desired?1:0;
    if(current!==want){mw.Settings[f.key]=want;changed=true;}}
  if(changed){
    try{mw.SaveParams();}catch(e){}
    try{mw.RemoveAllData();mw.RenderData();mw.SortData();}catch(e){}}}
function applySiteSettings(){
  try{mw.Settings.LoadClientType=1;mw.Settings.GroupBySector=1;}catch(e){}
  applySiteFilters();
  try{if(typeof mw.SaveParams==='function')mw.SaveParams();
    if(typeof mw.LoadClientType==='function')mw.LoadClientType();}catch(e){}}
function getActiveFlowLabels(){
  var labels=[];
  for(var i=0;i<SITE_FILTERS.length;i++){
    if(ST.siteFilterState[SITE_FILTERS[i].short])labels.push(SITE_FILTERS[i].label);}
  return labels;}

/* ════════════════════════════════════════════════════════════
   بخش ۴: صنایع و فیلتر نماد
════════════════════════════════════════════════════════════ */
function loadSectorMap(){
  var map={};
  try{var raw=localStorage.getItem('t_g');
    if(raw){var parsed=null;
      try{parsed=JSON.parse(raw);}catch(e){parsed=null;}
      if(parsed&&Array.isArray(parsed)){
        for(var i=0;i<parsed.length;i++){
          if(parsed[i]&&parsed[i].length>=2)map[String(parsed[i][0])]=parsed[i][1];}}}}catch(e){}
  return map;}
function sectorName(cs){
  cs=String(cs);
  if(ST.sectors[cs]&&ST.sectors[cs].length>3)return ST.sectors[cs];
  if(ST.sectorMap[cs])return'گروه '+cs+' · '+ST.sectorMap[cs];
  return'گروه '+cs;}
function saveHiddenSectors(){try{localStorage.setItem(ST.storagePrefix+'hiddenSectors',JSON.stringify(ST.hiddenSectors));}catch(e){}}
function isSectorVisible(cs){cs=String(cs);
  if(ST.hiddenSectors.indexOf(cs)!==-1)return false;return true;}
function isSymbolVisible(key){
  var domEl=document.getElementById(key);
  if(!domEl||domEl.hidden)return false;
  var r=mw.AllRows[key];
  if(!r)return false;
  if(!isSectorVisible(String(r.cs||'')))return false;
  return true;}

/* ════════════════════════════════════════════════════════════
   بخش ۵: مارکت‌کپ
════════════════════════════════════════════════════════════ */
function getMarketCap(r){
  var pl=parseFloat(r.pl)||0;
  var py=parseFloat(r.py)||0;
  var price=pl>0?pl:py;
  var mv=parseFloat(r.mv);
  if(isFinite(mv)&&mv>1e6)return mv;
  var z=parseFloat(r.z);
  if(isFinite(z)&&z>0&&price>0)return z*price;
  var pc=parseFloat(r.pc)||0;
  if(isFinite(z)&&z>0&&pc>0)return z*pc;
  return 0;}
function computeMarketCapTotal(){
  var keys=Object.keys(mw.AllRows);var sum=0;
  for(var i=0;i<keys.length;i++){
    if(!isSymbolVisible(keys[i]))continue;
    var mc=getMarketCap(mw.AllRows[keys[i]]);
    if(mc>0)sum+=mc;}
  return sum;}

/* ════════════════════════════════════════════════════════════
   بخش ۶: صف خرید/فروش
════════════════════════════════════════════════════════════ */
function getQueueInfo(r){
  var pd1=parseFloat(r.pd1)||0,po1=parseFloat(r.po1)||0;
  var qd1=parseFloat(r.qd1)||0,qo1=parseFloat(r.qo1)||0;
  var tmax=parseFloat(r.tmax)||0,tmin=parseFloat(r.tmin)||0;
  var py=parseFloat(r.py)||0;
  var eps=py>0?Math.max(1,Math.round(py/2000)):0.5;
  var buyQ=tmax>0&&qd1>0&&Math.abs(pd1-tmax)<=eps;
  var sellQ=tmin>0&&qo1>0&&Math.abs(po1-tmin)<=eps;
  return{buyQ:buyQ,sellQ:sellQ,buyVal:buyQ?(qd1*pd1):0,sellVal:sellQ?(qo1*po1):0};}

/* ════════════════════════════════════════════════════════════
   بخش ۷: فرمت‌بندی پول
   - زیر ۱۰ میلیون ریال → ریال
   - ≥ ۱۰ میلیون ریال → تومان
   - ≥ ۱۰۰۰ میلیارد تومان → همت
════════════════════════════════════════════════════════════ */
function fmtMoney(rial){
  var abs=Math.abs(rial);var sign=rial<0?'-':'';
  if(abs>=1e7){
    var toman=abs/10;
    if(toman>=1e12)return sign+(toman/1e12).toFixed(2)+' همت';
    if(toman>=1e9)return sign+(toman/1e9).toFixed(1)+' میلیارد تومان';
    if(toman>=1e6)return sign+(toman/1e6).toFixed(1)+' میلیون تومان';
    if(toman>=1e3)return sign+(toman/1e3).toFixed(1)+' هزار تومان';
    return sign+Math.round(toman)+' تومان';}
  if(abs>=1e6)return sign+(abs/1e6).toFixed(1)+' میلیون ریال';
  if(abs>=1e3)return sign+(abs/1e3).toFixed(1)+' هزار ریال';
  return sign+Math.round(abs)+' ریال';}
function fmtBT(n){
  var abs=Math.abs(n);var sign=n<0?'-':'';
  if(abs>=1e7){
    var toman=abs/10;
    if(toman>=1e12)return sign+(toman/1e12).toFixed(2)+' همت';
    if(toman>=1e9)return sign+(toman/1e9).toFixed(1)+' میلیارد';
    if(toman>=1e6)return sign+(toman/1e6).toFixed(1)+' میلیون';
    return sign+Math.round(toman);}
  if(abs>=1e6)return sign+(abs/1e6).toFixed(1);
  return sign+Math.round(abs);}
function fmtUSD(rial){
  var usd=rial/ST.usdRate;var abs=Math.abs(usd);var sign=usd<0?'-':'';
  if(abs>=1e9)return sign+(abs/1e9).toFixed(2)+' میلیارد دلار';
  if(abs>=1e6)return sign+(abs/1e6).toFixed(1)+' میلیون دلار';
  if(abs>=1e3)return sign+(abs/1e3).toFixed(1)+' هزار دلار';
  return sign+Math.round(abs)+' دلار';}
function fmtNum(n){if(Math.abs(n)>=1e9)return(n/1e9).toFixed(1)+'B';if(Math.abs(n)>=1e6)return(n/1e6).toFixed(1)+'M';if(Math.abs(n)>=1e3)return(n/1e3).toFixed(1)+'K';return String(Math.round(n));}
function fmtPrice(n){return n?Math.round(n).toLocaleString('fa-IR'):'-';}
function fmtPct(n){return(n>=0?'+':'')+n.toFixed(2)+'%';}
function fmtPct2(n){return n.toFixed(2)+'٪';}
function fmtVol(n){return fmtNum(n)+' سهم';}
function fmtCount(n){return fmtNum(n)+' مورد';}
function fmtSpeed(s){if(s>=1)return s.toFixed(1)+' معامله/ثانیه';return(s*60).toFixed(1)+' معامله/دقیقه';}
function fmtMoneyPerMin(rial){
  var abs=Math.abs(rial);var sign=rial<0?'-':'';
  if(abs>=1e7){var toman=abs/10;
    if(toman>=1e12)return sign+(toman/1e12).toFixed(2)+' همت/دقیقه';
    if(toman>=1e9)return sign+(toman/1e9).toFixed(1)+' میلیارد/دقیقه';
    if(toman>=1e6)return sign+(toman/1e6).toFixed(1)+' میلیون/دقیقه';
    return sign+(toman/1e3).toFixed(1)+' هزار/دقیقه';}
  if(abs>=1e6)return sign+(abs/1e6).toFixed(1)+' میلیون ریال/دقیقه';
  return sign+Math.round(abs)+' ریال/دقیقه';}
function el(id){return document.getElementById(id);}
function closestByClass(target,cls){while(target&&target!==document){if(target.classList&&target.classList.contains(cls))return target;target=target.parentElement;}return null;}
function shareBar(pctA,cA,cB){var a=Math.max(0,Math.min(100,pctA));
return'<div style="display:flex;height:8px;border-radius:4px;overflow:hidden;margin:2px 0;background:#21262d;"><div style="width:'+a+'%;background:'+cA+';"></div><div style="flex:1;background:'+cB+';"></div></div>';}
function ttAttr(html){return'data-tt="'+encodeURIComponent(html)+'"';}
function fmtColorVal(d){var cb=CFG.colorBy;
  if(d.queueData&&cb==='queuecolor')return Math.round(d.queueData.ratio*100)+'% صف';
  if(cb==='queuesize')return fmtBT(d.colorVal);
  if(cb==='queueratio')return Math.abs(d.colorVal).toFixed(2)+'% بازار';
  if(cb==='rangepos')return Math.round(d.colorVal+50)+'٪ دامنه';
  if(cb==='volatility')return Math.abs(d.colorVal).toFixed(2)+'٪ نوسان';
  if(cb==='realpower')return d.colorVal.toFixed(1);
  return fmtPct(d.colorVal);}

/* ════════════════════════════════════════════════════════════
   بخش ۸: صدا و نوتیفیکیشن
════════════════════════════════════════════════════════════ */
var audioCtx=null;
function playSound(type){
  if(!ST.notifSettings.sound)return;
  var t=SOUND_TYPES[type]||SOUND_TYPES.classic;
  try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  var t0=audioCtx.currentTime;
  for(var i=0;i<t.freq.length;i++){
    var osc=audioCtx.createOscillator();var gain=audioCtx.createGain();
    osc.connect(gain);gain.connect(audioCtx.destination);
    osc.frequency.value=t.freq[i];osc.type='sine';
    var start=t0+i*(t.dur+t.gap);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(0.25,start+0.02);
    gain.gain.linearRampToValueAtTime(0,start+t.dur);
    osc.start(start);osc.stop(start+t.dur+0.01);}}catch(e){}}
function notifyBrowser(title,body){
  try{if(!('Notification' in window))return;
  if(Notification.permission==='granted'){new Notification(title,{body:body});}
  else if(Notification.permission!=='denied'){
    Notification.requestPermission().then(function(p){
      if(p==='granted')new Notification(title,{body:body});});}}catch(e){}}
function beep(times){
  if(!ST.notifSettings.sound)return;
  var t=SOUND_TYPES[ST.notifSettings.soundType]||SOUND_TYPES.classic;
  try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  var t0=audioCtx.currentTime;
  for(var i=0;i<times;i++){
    var osc=audioCtx.createOscillator();var gain=audioCtx.createGain();
    osc.connect(gain);gain.connect(audioCtx.destination);
    osc.frequency.value=t.freq[t.freq.length-1]||880;osc.type='sine';
    var start=t0+i*(t.dur+t.gap);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(0.25,start+0.02);
    gain.gain.linearRampToValueAtTime(0,start+t.dur);
    osc.start(start);osc.stop(start+t.dur+0.01);}}catch(e){}}
function showToast(msg,color){
  var wrap=el('tse-hm-wrap');if(!wrap)return;
  var t=document.createElement('div');
  t.style.cssText='position:absolute;top:50px;left:50%;transform:translateX(-50%);z-index:100;background:'+(color||'#d29922')+';color:#000;padding:8px 18px;border-radius:8px;font-size:11px;font-weight:bold;font-family:Tahoma;box-shadow:0 8px 25px rgba(0,0,0,0.5);direction:rtl;';
  t.textContent=msg;wrap.appendChild(t);
  setTimeout(function(){t.style.opacity='0';t.style.transition='opacity 0.5s';},6000);
  setTimeout(function(){if(t.parentNode)t.remove();},6600);}
function showAlertBadge(text){
  var badge=el('hm-alert-badge');var btxt=el('hm-alert-text');
  if(badge&&btxt){badge.style.display='inline-flex';btxt.textContent=text;badge.style.background='#d29922';}}
function hideAlertBadge(){var badge=el('hm-alert-badge');if(badge)badge.style.display='none';}
function fireAlert(level,msg){
  if(!ST.notifSettings.enabled)return;
  showToast(msg,level<=20?'#da3633':'#d29922');
  if(ST.notifSettings.sound){if(level<=20)beep(3);else playSound(ST.notifSettings.soundType);}
  if(ST.notifSettings.browserNotif)notifyBrowser('هشدار صف',msg);}
function checkWeightedAlert(pctTotal,pctWeighted){
  if(!ST.notifSettings.queueAlerts){hideAlertBadge();return;}
  var threshold=ST.notifSettings.badgeThreshold||70;
  var totalAlert=pctTotal<threshold;
  var weightedAlert=pctWeighted<threshold;
  if(!totalAlert&&!weightedAlert){ST.alertLevel=null;hideAlertBadge();return;}
  var messages=[];
  if(totalAlert)messages.push('صف خرید کل: '+Math.round(pctTotal)+'٪');
  if(weightedAlert)messages.push('صف خرید هم‌وزن: '+Math.round(pctWeighted)+'٪');
  showAlertBadge(messages.join(' | '));
  var level=Math.min(pctTotal,pctWeighted);
  var levelStep=level<20?10:Math.ceil(level/10)*10;
  if(ST.alertLevel===null){ST.alertLevel=levelStep;fireAlert(levelStep,'⚠️ '+messages.join(' | '));}
  else if(levelStep<ST.alertLevel){ST.alertLevel=levelStep;fireAlert(levelStep,(levelStep<=20?'🚨 بحرانی: ':'⚠️ ')+messages.join(' | '));}}
function showSymbolAlert(msg){
  var banner=el('hm-symbol-alerts');if(!banner)return;
  banner.style.display='block';
  banner.innerHTML='<span style="font-weight:bold;">🚨 '+msg+'</span>';
  if(ST.notifSettings.sound)beep(1);
  if(ST.notifSettings.browserNotif)notifyBrowser('هشدار نماد',msg);}
function hideSymbolAlerts(){var b=el('hm-symbol-alerts');if(b)b.style.display='none';}
function checkSymbolThresholds(){
  if(!ST.notifSettings.enabled)return;
  var alerts=[];
  var peaks=getQPeaksCached();
  for(var i=0;i<ST.watchlist.length;i++){
    var key=ST.watchlist[i];
    var th=ST.watchThresholds[key];
    if(!th||th<=0)continue;
    var r=mw.AllRows[key];if(!r)continue;
    var q=getQueueInfo(r);
    if(!q.buyQ&&!q.sellQ)continue;
    var side=q.buyQ?'buy':'sell';
    var pk=peaks[key]?((side==='buy')?(peaks[key].bv||0):(peaks[key].sv||0)):0;
    var sess=ST.queueMax[key+'_'+side]||0;
    var cur=q.buyQ?q.buyVal:q.sellVal;
    var peak=Math.max(pk,sess,cur);
    var pct=peak>0?Math.round(cur/peak*100):100;
    if(pct<th){alerts.push((r.l18||key)+': صف '+(q.buyQ?'خرید':'فروش')+' به '+pct+'٪ رسید');}}
  if(alerts.length>0)showSymbolAlert(alerts[0]);
  else hideSymbolAlerts();}

/* ════════════════════════════════════════════════════════════
   بخش ۹: ذخیره‌سازی
════════════════════════════════════════════════════════════ */
function getQPeaksCached(){
  var now=Date.now();var td=todayJStr();
  if(ST.qPeaksCache&&ST.qPeaksCacheDate===td&&(now-ST.qPeaksCacheTime)<10000)return ST.qPeaksCache;
  try{var raw=localStorage.getItem(ST.storagePrefix+'qpeaks_'+td);
  ST.qPeaksCache=raw?JSON.parse(raw):{};}catch(e){ST.qPeaksCache={};}
  ST.qPeaksCacheTime=now;ST.qPeaksCacheDate=td;
  return ST.qPeaksCache;}
function getActiveFilterShorts(){
  var act=[];
  for(var i=0;i<SITE_FILTERS.length;i++){
    if(ST.siteFilterState[SITE_FILTERS[i].short])act.push(SITE_FILTERS[i].short);}
  return act;}
function storageSave(){
  try{var todayKey=todayJStr();var now=Date.now();
  var tvalSum=0,buyIVal=0,buyNVal=0,sellIVal=0,sellNVal=0;
  var mcapSum=0;
  var keys=Object.keys(mw.AllRows);
  var hasCT=mw.ClientType&&typeof mw.ClientType==='object';
  var qBuyMap={},qSellMap={};
  for(var i=0;i<keys.length;i++){
    var key=keys[i];var r=mw.AllRows[key];
    if(!isSymbolVisible(key))continue;
    var tval=parseFloat(r.tval)||0;var py=parseFloat(r.py)||0;
    tvalSum+=tval;
    if(hasCT&&mw.ClientType[key]){var ct=mw.ClientType[key];
      buyIVal+=(parseFloat(ct.Buy_I_Volume)||0)*py;
      buyNVal+=(parseFloat(ct.Buy_N_Volume)||0)*py;
      sellIVal+=(parseFloat(ct.Sell_I_Volume)||0)*py;
      sellNVal+=(parseFloat(ct.Sell_N_Volume)||0)*py;}
    var mc=getMarketCap(r);
    if(mc>0)mcapSum+=mc;
    var qi=getQueueInfo(r);
    if(qi.buyQ)qBuyMap[key]=qi.buyVal;
    if(qi.sellQ)qSellMap[key]=qi.sellVal;}
  var qPeaksRaw=localStorage.getItem(ST.storagePrefix+'qpeaks_'+todayKey);
  var qPeaks=qPeaksRaw?JSON.parse(qPeaksRaw):{};
  for(var kb in qBuyMap){if(qBuyMap.hasOwnProperty(kb)){
    if(!qPeaks[kb]||qBuyMap[kb]>qPeaks[kb].bv){
      qPeaks[kb]=qPeaks[kb]||{};qPeaks[kb].bv=qBuyMap[kb];
      qPeaks[kb].bn=mw.AllRows[kb]?mw.AllRows[kb].l18:'';
      qPeaks[kb].bt=parseFloat(mw.AllRows[kb].tmax)||0;}}}
  for(var ks in qSellMap){if(qSellMap.hasOwnProperty(ks)){
    if(!qPeaks[ks]||qSellMap[ks]>qPeaks[ks].sv){
      qPeaks[ks]=qPeaks[ks]||{};qPeaks[ks].sv=qSellMap[ks];
      qPeaks[ks].sn=mw.AllRows[ks]?mw.AllRows[ks].l18:'';
      qPeaks[ks].st=parseFloat(mw.AllRows[ks].tmin)||0;}}}
  localStorage.setItem(ST.storagePrefix+'qpeaks_'+todayKey,JSON.stringify(qPeaks));
  ST.qPeaksCache=qPeaks;ST.qPeaksCacheTime=now;ST.qPeaksCacheDate=todayKey;
  var realBuy=buyIVal+sellIVal,legalBuy=buyNVal+sellNVal;
  var totalVal=realBuy+legalBuy;
  var pctReal=totalVal>0?(realBuy/totalVal*100):50;
  var pctLegal=totalVal>0?(legalBuy/totalVal*100):50;
  var raw=localStorage.getItem(ST.storagePrefix+'daily');
  var daily=raw?JSON.parse(raw):{};
  daily[todayKey]={t:tvalSum,real:pctReal,legal:pctLegal,mv:mcapSum,u:now,flows:getActiveFilterShorts()};
  var tj=todayJ();
  var cutoff=new Date(tj[0],tj[1]-1,tj[2]);cutoff.setDate(cutoff.getDate()-30);
  var cutoffJ=g2j(cutoff.getFullYear(),cutoff.getMonth()+1,cutoff.getDate());
  var cutoffKey=jKey(cutoffJ);
  for(var k in daily){if(daily.hasOwnProperty(k)&&k<cutoffKey)delete daily[k];}
  localStorage.setItem(ST.storagePrefix+'daily',JSON.stringify(daily));
  saveIntradayBucket(todayKey,now,tvalSum,pctReal,pctLegal,mcapSum);
  }catch(e){}}
function saveIntradayBucket(todayKey,now,tval,real,legal,marketCap){
  try{
    var raw=localStorage.getItem(ST.storagePrefix+'intraday_'+todayKey);
    var arr=raw?JSON.parse(raw):[];
    var d=new Date(now);
    var minute=d.getHours()*60+d.getMinutes();
    var existing=null;
    for(var i=0;i<arr.length;i++){if(arr[i].m===minute){existing=arr[i];break;}}
    if(existing){existing.t=tval;existing.r=real;existing.l=legal;existing.mv=marketCap;existing.ts=now;}
    else{arr.push({m:minute,t:tval,r:real,l:legal,mv:marketCap,ts:now});}
    arr.sort(function(a,b){return a.m-b.m;});
    localStorage.setItem(ST.storagePrefix+'intraday_'+todayKey,JSON.stringify(arr));
    ST.intradayCache=null;
  }catch(e){}}
function getIntradayData(){
  var todayKey=todayJStr();
  var now=Date.now();
  if(ST.intradayCache&&(now-ST.intradayCacheTime)<15000)return ST.intradayCache;
  try{var raw=localStorage.getItem(ST.storagePrefix+'intraday_'+todayKey);
  ST.intradayCache=raw?JSON.parse(raw):[];}catch(e){ST.intradayCache=[];}
  ST.intradayCacheTime=now;
  return ST.intradayCache;}
function storageGetDaily(){try{var r=localStorage.getItem(ST.storagePrefix+'daily');return r?JSON.parse(r):{};}catch(e){return{};}}
function get30DayAvg(){var daily=storageGetDaily();var keys=Object.keys(daily);
  if(keys.length===0)return null;var sum=0,count=0;
  for(var i=0;i<keys.length;i++){if(daily[keys[i]].t){sum+=daily[keys[i]].t;count++;}}
  return count>0?(sum/count):null;}

/* ════════════════════════════════════════════════════════════
   بخش ۱۰: تنظیمات کاربر
════════════════════════════════════════════════════════════ */
function saveUserPrefs(){
  try{localStorage.setItem(ST.storagePrefix+'userPrefs',JSON.stringify({
    cfg:{sizeBy:CFG.sizeBy,colorBy:CFG.colorBy,colorRange:CFG.colorRange,customRange:CFG.customRange,
      showPercent:CFG.showPercent,showSectorLabel:CFG.showSectorLabel,minValue:CFG.minValue,gap:CFG.gap,refreshMs:CFG.refreshMs,
      groupMode:CFG.groupMode,sortBySize:CFG.sortBySize,sortByColor:CFG.sortByColor,intradayMode:CFG.intradayMode},
    siteFilterState:ST.siteFilterState,
    storageSync:ST.storageSync,hiddenSectors:ST.hiddenSectors,activeTab:ST.activeTab,
    notifSettings:ST.notifSettings,qwatchMode:ST.qwatchMode,
    watchlist:ST.watchlist,watchNotifs:ST.watchNotifs,watchThresholds:ST.watchThresholds,
    usdRate:ST.usdRate
  }));}catch(e){}}
function loadUserPrefs(){
  try{var raw=localStorage.getItem(ST.storagePrefix+'userPrefs');
  if(!raw)return;var p=JSON.parse(raw);
  if(p.cfg){for(var k in p.cfg){if(p.cfg.hasOwnProperty(k)&&CFG.hasOwnProperty(k))CFG[k]=p.cfg[k];}}
  if(p.siteFilterState)ST.siteFilterState=p.siteFilterState;
  if(p.storageSync!==undefined)ST.storageSync=p.storageSync;
  if(p.hiddenSectors)ST.hiddenSectors=p.hiddenSectors;
  if(p.activeTab)ST.activeTab=p.activeTab;
  if(p.notifSettings)ST.notifSettings=p.notifSettings;
  if(p.qwatchMode)ST.qwatchMode=p.qwatchMode;
  if(p.watchlist)ST.watchlist=p.watchlist;
  if(p.watchNotifs)ST.watchNotifs=p.watchNotifs;
  if(p.watchThresholds)ST.watchThresholds=p.watchThresholds;
  if(p.usdRate)ST.usdRate=p.usdRate;
  }catch(e){}}
function loadSessionExcluded(){
  try{var rb=sessionStorage.getItem(ST.storagePrefix+'qex_buy');
  if(rb)ST.qwatchExcludedBuy=JSON.parse(rb);
  var rs=sessionStorage.getItem(ST.storagePrefix+'qex_sell');
  if(rs)ST.qwatchExcludedSell=JSON.parse(rs);}catch(e){}}
function saveSessionExcluded(){
  try{sessionStorage.setItem(ST.storagePrefix+'qex_buy',JSON.stringify(ST.qwatchExcludedBuy));
  sessionStorage.setItem(ST.storagePrefix+'qex_sell',JSON.stringify(ST.qwatchExcludedSell));}catch(e){}}
function resetSessionExcluded(){
  ST.qwatchExcludedBuy=[];ST.qwatchExcludedSell=[];
  try{sessionStorage.removeItem(ST.storagePrefix+'qex_buy');
  sessionStorage.removeItem(ST.storagePrefix+'qex_sell');}catch(e){}
  ST.qwatchLastHash='';renderQWatchTab(true);
  showToast('لیست صف‌بان بازنشانی شد','#238636');}

/* ════════════════════════════════════════════════════════════
   بخش ۱۱: تاریخچه نمادها
════════════════════════════════════════════════════════════ */
function computeTvalTotal(){
  var keys=Object.keys(mw.AllRows);var sum=0;
  for(var i=0;i<keys.length;i++){
    if(!isSymbolVisible(keys[i]))continue;
    sum+=parseFloat(mw.AllRows[keys[i]].tval)||0;}
  return sum;}
function maybeAutoSnap(currentTval){
  var now=Date.now();
  var timeSince=now-ST.lastAutoSnap;
  var changed=ST.lastTval>0?Math.abs(currentTval-ST.lastTval)/ST.lastTval*100:100;
  var should=false;
  if(timeSince>=60000)should=true;
  else if(changed>=0.5&&timeSince>=10000)should=true;
  if(should){storageSave();ST.lastAutoSnap=now;ST.lastTval=currentTval;}}
function recordHistoryLight(){
  var now=Date.now();var keys=Object.keys(mw.AllRows);
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    if(!isSymbolVisible(key))continue;
    var r=mw.AllRows[key];
    var arr=ST.symHistory[key];
    if(!arr){arr=ST.symHistory[key]=[];}
    var q=getQueueInfo(r);
    arr.push({ts:now,tval:parseFloat(r.tval)||0,pl:parseFloat(r.pl)||0,
      tvol:parseFloat(r.tvol)||0,tno:parseFloat(r.tno)||0,qv:q.buyVal+q.sellVal});
    if(arr.length>90)arr.shift();}}
function getHist60(key){
  var arr=ST.symHistory[key];
  if(!arr||arr.length<2)return null;
  var target=Date.now()-60000;
  var best=arr[0];
  for(var i=0;i<arr.length;i++){
    if(Math.abs(arr[i].ts-target)<Math.abs(best.ts-target))best=arr[i];}
  var last=arr[arr.length-1];
  var tnoDiff=Math.max(0,(last.tno||0)-(best.tno||0));
  var elapsed=Math.max(1,(last.ts-best.ts)/1000);
  var elapsedMin=elapsed/60;
  var tvalDiff=Math.max(0,(last.tval||0)-(best.tval||0));
  return{plChange:best.pl>0?((last.pl-best.pl)/best.pl*100):0,
    volChange:Math.max(0,(last.tvol||0)-(best.tvol||0)),
    tvalChange:tvalDiff,
    tvalPerMin:tvalDiff/Math.max(0.01,elapsedMin),
    tnoChange:tnoDiff,speed:tnoDiff/elapsed,elapsedSec:elapsed};}
function getDirection60(key){
  var arr=ST.symHistory[key];
  if(!arr||arr.length<2)return 0;
  var target=Date.now()-60000;
  var best=arr[0];
  for(var i=0;i<arr.length;i++){
    if(Math.abs(arr[i].ts-target)<Math.abs(best.ts-target))best=arr[i];}
  var last=arr[arr.length-1];
  if(best.pl<=0)return 0;
  var chg=(last.pl-best.pl)/best.pl*100;
  if(chg>0.01)return 1;
  if(chg<-0.01)return -1;
  return 0;}

/* ════════════════════════════════════════════════════════════
   بخش ۱۲: معیارها و رنگ
════════════════════════════════════════════════════════════ */
function getMetric(key,r,metric){
  var py=parseFloat(r.py)||0,pl=parseFloat(r.pl)||0;
  var price=pl>0?pl:py;
  if(metric==='tval')return parseFloat(r.tval)||0;
  if(metric==='tvol')return parseFloat(r.tvol)||0;
  if(metric==='tno')return parseFloat(r.tno)||0;
  if(metric==='mcap')return getMarketCap(r);
  if(metric==='equal')return 1;
  if(metric==='rangeval'){var pmax=parseFloat(r.pmax)||0,pmin=parseFloat(r.pmin)||0,tv=parseFloat(r.tvol)||0;
    return Math.max(0,(pmax-pmin)*tv);}
  if(metric==='liquidity'){var tv2=parseFloat(r.tval)||0,mc=getMarketCap(r);
    return mc>0?(tv2/mc*100):0;}
  if(mw.ClientType&&mw.ClientType[key]){
    var ct=mw.ClientType[key];
    var bI=parseFloat(ct.Buy_I_Volume)||0,bN=parseFloat(ct.Buy_N_Volume)||0;
    var sI=parseFloat(ct.Sell_I_Volume)||0,sN=parseFloat(ct.Sell_N_Volume)||0;
    if(metric==='realbuy')return bI*price;
    if(metric==='realsell')return sI*price;
    if(metric==='realtotal')return(bI+sI)*price;
    if(metric==='legalbuy')return bN*price;
    if(metric==='legalsell')return sN*price;
    if(metric==='legaltotal')return(bN+sN)*price;}
  if(metric==='queueval'||metric==='queuesize'||metric==='queueratio'||metric==='queuemaxpct'){
    var q=getQueueInfo(r);return Math.max(q.buyVal,q.sellVal);}
  return parseFloat(r.tval)||0;}
function computeNormalColor(key,r,plp,pcp,pc,pl,qd1,qo1){
  var cb=CFG.colorBy;
  if(cb==='plp')return plp;if(cb==='pcp')return pcp;
  if(cb==='plvspc')return pc>0?((pl-pc)/pc)*100:0;
  if(cb==='queue'){var t=qd1+qo1;return t===0?0:((qd1-qo1)/t)*100;}
  if(cb==='legal'){if(mw.ClientType&&mw.ClientType[key]){
    var ct=mw.ClientType[key];
    var bi=parseFloat(ct.Buy_I_Volume)||0,bn=parseFloat(ct.Buy_N_Volume)||0;
    var si=parseFloat(ct.Sell_I_Volume)||0,sn=parseFloat(ct.Sell_N_Volume)||0;
    var tot=bi+bn+si+sn;return tot===0?0:((bi+si)/tot-0.5)*200;}return 0;}
  if(cb==='fromhigh'){var pm=parseFloat(r.pmax)||0;return pm===0?0:((pl-pm)/pm)*100;}
  if(cb==='rangepos'){var pmax=parseFloat(r.pmax)||0,pmin=parseFloat(r.pmin)||0;
    var range=pmax-pmin;return range>0?((pl-pmin)/range*100-50):0;}
  if(cb==='volatility'){var pmax2=parseFloat(r.pmax)||0,pmin2=parseFloat(r.pmin)||0;
    var py2=parseFloat(r.py)||0;return py2>0?-((pmax2-pmin2)/py2*100):0;}
  if(cb==='realpower'){
    if(mw.ClientType&&mw.ClientType[key]){
      var ct2=mw.ClientType[key];
      var price=pl>0?pl:(parseFloat(r.py)||0);
      var bIv=(parseFloat(ct2.Buy_I_Volume)||0)*price;
      var sIv=(parseFloat(ct2.Sell_I_Volume)||0)*price;
      var total=bIv+sIv;
      return total>0?((bIv-sIv)/total)*100:0;}
    return 0;}
  return plp;}

/* ════════════════════════════════════════════════════════════
   بخش ۱۳: استخراج داده
════════════════════════════════════════════════════════════ */
function extractSectorNames(){
  var s={};var els=document.querySelectorAll('.secSep');
  for(var i=0;i<els.length;i++){var id=els[i].id.replace(/^S/,'');s[id]=els[i].innerText.trim();}
  return s;}
function extractData(){
  var keys=Object.keys(mw.AllRows);var result=[];
  var isSnapshot=(CFG.viewMode==='snapshot'&&ST.snapshot);
  var isQueuePlay=(CFG.viewMode==='queueplay');
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    if(!isSymbolVisible(key))continue;
    var r=mw.AllRows[key];
    var tno=parseFloat(r.tno)||0,tval=parseFloat(r.tval)||0,tvol=parseFloat(r.tvol)||0;
    var pl=parseFloat(r.pl)||0,pc=parseFloat(r.pc)||0,py=parseFloat(r.py)||0;
    var pf=parseFloat(r.pf)||0;
    var plp=parseFloat(r.plp)||0,pcp=parseFloat(r.pcp)||0;
    var tmax=parseFloat(r.tmax)||0,tmin=parseFloat(r.tmin)||0;
    var pd1=parseFloat(r.pd1)||0,po1=parseFloat(r.po1)||0;
    var qd1=parseFloat(r.qd1)||0,qo1=parseFloat(r.qo1)||0;
    var cs=String(r.cs||''),flow=parseInt(r.flow)||0;
    var qInfo=getQueueInfo(r);var hasQueue=qInfo.buyQ||qInfo.sellQ;
    if(isQueuePlay){
      if(CFG.queueMode==='buy'&&!qInfo.buyQ)continue;
      if(CFG.queueMode==='sell'&&!qInfo.sellQ)continue;
      if(CFG.queueMode==='all'&&!hasQueue)continue;}
    var sizeVal=0,colorVal=plp;var queueData=null;
    if(isQueuePlay){
      var side=qInfo.buyQ?'buy':'sell';
      var qVal=qInfo.buyQ?qInfo.buyVal:qInfo.sellVal;
      var pkKey=key+'_'+side;
      var pk=getQPeaksCached()[key];
      var storedPeak=side==='buy'?((pk&&pk.bv)||0):((pk&&pk.sv)||0);
      var sessionPeak=ST.queueMax[pkKey]||0;
      var maxQ=Math.max(qVal,sessionPeak,storedPeak);
      ST.queueMax[pkKey]=maxQ;
      var ratio=maxQ>0?(qVal/maxQ):1;
      queueData={side:side,val:qVal,max:maxQ,ratio:ratio};
      if(CFG.sizeBy==='queuesize')sizeVal=qVal;
      else if(CFG.sizeBy==='queueratio'){var mc=getMarketCap(r);sizeVal=mc>0?(qVal/mc*100):qVal;}
      else if(CFG.sizeBy==='queuemaxpct')sizeVal=ratio*100;
      else sizeVal=getMetric(key,r,CFG.sizeBy);
      if(CFG.colorBy==='queuecolor')colorVal=0;
      else if(CFG.colorBy==='queuesize')colorVal=(side==='buy'?1:-1)*qVal;
      else if(CFG.colorBy==='queueratio'){var mc2=getMarketCap(r);colorVal=mc2>0?(side==='buy'?1:-1)*(qVal/mc2*100):0;}
      else colorVal=computeNormalColor(key,r,plp,pcp,pc,pl,qd1,qo1);}
    else if(isSnapshot){
      var snap=ST.snapshot[key];
      var curSize=getMetric(key,r,'tval');var curColor=pl;
      var baseSize=(snap&&typeof snap.size==='number')?snap.size:0;
      var baseColor=(snap&&typeof snap.color==='number')?snap.color:0;
      sizeVal=Math.max(0,curSize-baseSize);
      colorVal=baseColor>0?((curColor-baseColor)/baseColor)*100:0;}
    else{
      if(CFG.sizeBy==='equal')sizeVal=1;
      else sizeVal=getMetric(key,r,CFG.sizeBy);
      colorVal=computeNormalColor(key,r,plp,pcp,pc,pl,qd1,qo1);}
    if(!isQueuePlay&&sizeVal<CFG.minValue)continue;
    if(sizeVal<=0)sizeVal=isQueuePlay?0:1;
    result.push({key:key,name:r.l18||'',fullName:r.l30||'',
      sizeVal:sizeVal,colorVal:colorVal,
      pl:pl,pc:pc,py:py,pf:pf,plp:plp,pcp:pcp,
      tno:tno,tvol:tvol,tval:tval,
      pmax:parseFloat(r.pmax)||0,pmin:parseFloat(r.pmin)||0,
      tmax:tmax,tmin:tmin,qd1:qd1,qo1:qo1,pd1:pd1,po1:po1,
      cs:cs,flow:flow,raw:r,qInfo:qInfo,queueData:queueData});}
  return result;}

/* ════════════════════════════════════════════════════════════
   بخش ۱۴: Snapshot
════════════════════════════════════════════════════════════ */
function applySnapshotDefaults(){
  CFG.sizeBy='realtotal';CFG.colorBy='plp';
  var sb=el('hm-sizeby');if(sb)sb.value='realtotal';
  var cb=el('hm-colorby');if(cb)cb.value='plp';}
function updateSnapButtons(){
  var b1=el('hm-btn-snapshot'),b2=el('hm-btn-snap60');
  if(b1)b1.style.background=(CFG.viewMode==='snapshot'&&ST.snapMode==='now')?'#238636':'';
  if(b2)b2.style.background=(CFG.viewMode==='snapshot'&&ST.snapMode==='sec60')?'#1f6feb':'';}
function takeSnapshot(){
  ST.snapMode='now';ST.snapshot={};
  var keys=Object.keys(mw.AllRows);
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    if(!isSymbolVisible(key))continue;
    var r=mw.AllRows[key];
    ST.snapshot[key]={size:parseFloat(r.tval)||0,color:parseFloat(r.pl)||0};}
  ST.snapshotTime=new Date().toLocaleTimeString('fa-IR');
  var snTime=el('hm-snapshot-time');if(snTime)snTime.textContent='از: '+ST.snapshotTime;
  applySnapshotDefaults();updateSnapButtons();render();}
function takeSnapshot60(){
  ST.snapMode='sec60';ST.snapshot={};
  var target=Date.now()-60000;var found=0;var approx=false;
  for(var key in ST.symHistory){
    if(!ST.symHistory.hasOwnProperty(key))continue;
    var arr=ST.symHistory[key];if(arr.length===0)continue;
    var best=arr[0];
    for(var i=0;i<arr.length;i++){
      if(Math.abs(arr[i].ts-target)<Math.abs(best.ts-target))best=arr[i];}
    if(Math.abs(best.ts-target)>10000)approx=true;
    ST.snapshot[key]={size:best.tval,color:best.pl};found++;}
  if(found===0){showToast('تاریخچه کافی نیست','#d29922');ST.snapMode='normal';return;}
  ST.snapshotTime=(approx?'~':'')+'۶۰ ثانیه پیش';
  var snTime=el('hm-snapshot-time');if(snTime)snTime.textContent='مبدأ: '+ST.snapshotTime;
  applySnapshotDefaults();updateSnapButtons();render();}
function clearSnapshot(){
  ST.snapshot=null;ST.snapshotTime=null;ST.snapMode='normal';
  var snTime=el('hm-snapshot-time');if(snTime)snTime.textContent='';
  updateSnapButtons();render();}
function toggleSnapshot(){
  if(CFG.viewMode==='snapshot'&&ST.snapMode==='now'){CFG.viewMode='normal';clearSnapshot();}
  else{CFG.viewMode='snapshot';takeSnapshot();}}
function toggleSnapshot60(){
  if(CFG.viewMode==='snapshot'&&ST.snapMode==='sec60'){CFG.viewMode='normal';clearSnapshot();}
  else{CFG.viewMode='snapshot';takeSnapshot60();}}
function setQueueMode(mode){
  if(CFG.viewMode==='queueplay'&&CFG.queueMode===mode){CFG.viewMode='normal';ST.queueMax={};}
  else{CFG.viewMode='queueplay';CFG.queueMode=mode;ST.queueMax={};
    CFG.sizeBy='queuesize';CFG.colorBy='queuecolor';
    var sb=el('hm-sizeby');if(sb)sb.value='queuesize';
    var cb=el('hm-colorby');if(cb)cb.value='queuecolor';}
  updateQueueBtnStyles();render();}
function updateQueueBtnStyles(){
  var a=el('hm-btn-q-all'),b=el('hm-btn-q-buy'),s=el('hm-btn-q-sell');
  if(a)a.style.background=(CFG.viewMode==='queueplay'&&CFG.queueMode==='all')?'#6e40c9':'';
  if(b)b.style.background=(CFG.viewMode==='queueplay'&&CFG.queueMode==='buy')?'#238636':'';
  if(s)s.style.background=(CFG.viewMode==='queueplay'&&CFG.queueMode==='sell')?'#da3633':'';}
function getQueueColor(qd){
  if(!qd)return{bg:'#4b5563',fg:'#e5e7eb'};
  var ratio=Math.max(0,Math.min(1,qd.ratio));
  var h=qd.side==='buy'?145:0;var l=30+ratio*22;var s=50+ratio*30;
  return{bg:'hsl('+h+','+s+'%,'+l+'%)',fg:'#ffffff'};}

/* ════════════════════════════════════════════════════════════
   بخش ۱۵: Treemap
════════════════════════════════════════════════════════════ */
function groupBySector(items){
  var groups={};
  for(var i=0;i<items.length;i++){var it=items[i];var cs=it.cs||'0';
    if(!groups[cs])groups[cs]={id:cs,name:sectorName(cs),items:[],total:0};
    groups[cs].items.push(it);groups[cs].total+=it.sizeVal;}
  var arr=[];
  for(var k in groups){if(groups.hasOwnProperty(k)){
    groups[k].items.sort(function(a,b){return b.sizeVal-a.sizeVal;});
    groups[k].sizeVal=groups[k].total;arr.push(groups[k]);}}
  arr.sort(function(a,b){return b.total-a.total;});return arr;}
function squarify(items,x,y,w,h){
  if(!items.length||w<=0||h<=0)return;
  var total=0;for(var i=0;i<items.length;i++)total+=items[i].sizeVal;
  if(total<=0)return;var scale=(w*h)/total;var arr=[];
  for(var j=0;j<items.length;j++)arr.push({data:items[j],area:items[j].sizeVal*scale});
  layoutTreemap(arr,x,y,w,h);}
function layoutTreemap(arr,x,y,w,h){
  if(arr.length===0)return;
  if(arr.length===1){arr[0].data.rect={x:x,y:y,w:w,h:h};return;}
  var horizontal=w>=h;var side=horizontal?h:w;
  var row=[];var rest=arr.slice();
  while(rest.length>0){
    var candidate=row.concat([rest[0]]);
    if(row.length===0||worstRatio(candidate,side)<=worstRatio(row,side)){row=candidate;rest=rest.slice(1);}
    else break;}
  var rowArea=0;for(var i=0;i<row.length;i++)rowArea+=row[i].area;
  var off=0;
  if(horizontal){var rw=rowArea/h;
    for(var a=0;a<row.length;a++){var rh=row[a].area/rw;row[a].data.rect={x:x,y:y+off,w:rw,h:rh};off+=rh;}
    layoutTreemap(rest,x+rw,y,w-rw,h);}
  else{var rh2=rowArea/w;
    for(var b=0;b<row.length;b++){var rw2=row[b].area/rh2;row[b].data.rect={x:x+off,y:y,w:rw2,h:rh2};off+=rw2;}
    layoutTreemap(rest,x,y+rh2,w,h-rh2);}}
function worstRatio(row,side){
  var area=0;for(var i=0;i<row.length;i++)area+=row[i].area;
  var thick=area/side;var worst=0;
  for(var j=0;j<row.length;j++){var other=row[j].area/thick;var ratio=Math.max(thick/other,other/thick);if(ratio>worst)worst=ratio;}
  return worst;}
function calcMaxRange(data){
  if(CFG.colorRange==='fixed3')return 3;if(CFG.colorRange==='fixed5')return 5;
  if(CFG.colorRange==='fixed7')return 7;if(CFG.colorRange==='custom')return CFG.customRange||5;
  if(CFG.colorBy==='rangepos')return 50;
  if(CFG.colorBy==='realpower')return 100;
  var maxAbs=0;for(var i=0;i<data.length;i++){var av=Math.abs(data[i].colorVal);if(av>maxAbs)maxAbs=av;}
  return Math.max(0.5,Math.ceil(maxAbs*2)/2);}
function getColor(val,maxRange){
  var ratio=Math.max(-1,Math.min(1,val/maxRange));
  if(Math.abs(ratio)<0.01)return{bg:'#3d4450',fg:'#e5e7eb'};
  var abs=Math.abs(ratio);var h,s,l;
  if(ratio>0){h=145;s=50+abs*40;l=38-abs*8;}
  else{h=0;s=50+abs*40;l=38-abs*8;}
  var fg=l<45?'#ffffff':'#111111';
  return{bg:'hsl('+h+','+s+'%,'+l+'%)',fg:fg};}
function fitCellContent(name,w,h){
  var pad=2;var availW=w-pad*2;var availH=h-pad*2;
  if(availW<14||availH<11)return{fsName:0,fsPct:0,showName:false,showPct:false};
  var nameLen=Math.max(name.length,3);
  var fsName=Math.min(availH*0.5,availW/(nameLen*0.6),13);
  fsName=Math.floor(fsName);
  var nameFits=fsName>=6&&availW>=15;
  if(!nameFits){
    var pctOnly=availH>=14&&availW>=18&&CFG.showPercent;
    return{fsName:0,fsPct:pctOnly?Math.min(9,availH-2):0,showName:false,showPct:pctOnly};}
  var fsPct=Math.max(6,Math.floor(fsName*0.8));
  var pctFits=availH>=(fsName+fsPct+2)&&availW>=18&&CFG.showPercent;
  return{fsName:nameFits?fsName:0,fsPct:pctFits?fsPct:0,showName:nameFits,showPct:pctFits};}

/* ════════════════════════════════════════════════════════════
   بخش ۱۶: کندل و صف
════════════════════════════════════════════════════════════ */
function buildCandleHTML(key,d){
  var tmin=d.tmin,tmax=d.tmax,py=d.py,pl=d.pl,pc=d.pc,pf=d.pf;
  var pmin=d.pmin||tmin,pmax=d.pmax||tmax;
  if(tmax<=tmin||!py)return'<div style="font-size:9px;color:#8b949e;padding:4px;">داده کافی نیست</div>';
  function pos(price){if(!price||price<=0)return 50;
    return Math.max(3,Math.min(97,(price-tmin)/(tmax-tmin)*100));}
  var pyPos=pos(py),plPos=pos(pl),pcPos=pos(pc);
  var pfPos=pf>0?pos(pf):null;
  var pminPos=pos(pmin),pmaxPos=pos(pmax);
  var pctLast=(pl-py)/py*100;
  var pctClose=(pc-py)/py*100;
  var pctFirst=pf>0?(pf-py)/py*100:null;
  var openPrice=pf>0?pf:pc;
  var openPos=pfPos!==null?pfPos:pcPos;
  var bodyL=Math.min(openPos,plPos);
  var bodyW=Math.max(Math.abs(plPos-openPos),2);
  var wickCenter=bodyL+bodyW/2;
  var isUp=pl>=openPrice;
  var cBody=isUp?C_UP:C_DOWN;
  var dir=getDirection60(key);
  var h='<div style="position:relative;height:64px;margin:4px 0;background:linear-gradient(180deg,#0d1117,#131a24);border-radius:8px;border:1px solid #21262d;direction:ltr;">';
  h+='<div style="position:absolute;top:30px;left:10px;right:10px;height:1px;background:#30363d;"></div>';
  h+='<div style="position:absolute;top:29px;left:'+pminPos+'%;width:'+(pmaxPos-pminPos)+'%;height:2px;background:'+cBody+';opacity:0.5;border-radius:1px;" title="سایه"></div>';
  h+='<div style="position:absolute;top:14px;height:32px;left:calc('+wickCenter+'% - 0.5px);width:1px;background:'+cBody+';opacity:0.7;"></div>';
  h+='<div style="position:absolute;top:22px;height:16px;left:calc('+bodyL+'% - 2px);width:calc('+bodyW+'% + 4px);min-width:5px;background:linear-gradient(180deg,'+cBody+','+(isUp?'#009624':'#c62828')+');border-radius:3px;border:1px solid rgba(255,255,255,0.15);box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>';
  h+='<div style="position:absolute;top:42px;left:calc('+pcPos+'% - 5px);width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:7px solid '+C_GOLD+';" title="پایانی: '+fmtPrice(pc)+'"></div>';
  if(pfPos!==null)h+='<div style="position:absolute;top:26px;width:8px;height:8px;border-radius:50%;background:#ffa726;left:calc('+pfPos+'% - 4px);border:1.5px solid #fff;z-index:2;" title="اولین: '+fmtPrice(pf)+'"></div>';
  if(dir===1)h+='<div style="position:absolute;top:18px;left:calc('+plPos+'% - 5px);width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:9px solid '+C_GOLD+';z-index:3;" title="آخرین ▲"></div>';
  else if(dir===-1)h+='<div style="position:absolute;top:26px;left:calc('+plPos+'% - 5px);width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:9px solid '+C_GOLD+';z-index:3;" title="آخرین ▼"></div>';
  else h+='<div style="position:absolute;top:26px;width:8px;height:8px;border-radius:50%;background:'+C_GOLD+';left:calc('+plPos+'% - 4px);border:1.5px solid #fff;z-index:3;" title="آخرین"></div>';
  h+='<div style="position:absolute;top:14px;bottom:14px;left:'+pyPos+'%;width:1.5px;background:'+C_WARN+';opacity:0.9;" title="دیروز"></div>';
  h+='<span style="position:absolute;bottom:2px;left:6px;font-size:7px;color:'+C_DOWN+';">'+fmtPrice(tmin)+'</span>';
  h+='<span style="position:absolute;bottom:2px;right:6px;font-size:7px;color:'+C_UP+';">'+fmtPrice(tmax)+'</span>';
  h+='</div>';
  h+='<div style="display:flex;justify-content:center;gap:10px;font-size:8px;margin-top:2px;flex-wrap:wrap;">';
  h+='<span style="color:#8b949e;">اولین: <b style="color:'+(pctFirst!==null?(pctFirst>=0?C_UP:C_DOWN):'#8b949e')+';">'+(pctFirst!==null?fmtPct(pctFirst):'-')+'</b></span>';
  h+='<span style="color:#8b949e;">پایانی: <b style="color:'+(pctClose>=0?C_UP:C_DOWN)+';">'+fmtPct(pctClose)+'</b></span>';
  h+='<span style="color:#8b949e;">آخرین: <b style="color:'+(pctLast>=0?C_UP:C_DOWN)+';">'+fmtPct(pctLast)+'</b></span>';
  h+='</div>';
  return h;}
function buildQueueBar(label,pct,val,side,compact){
  var color=side==='buy'?C_QB:C_QS;
  var active=pct>0;
  var h='<div style="flex:1;min-width:110px;">';
  h+='<div style="display:flex;justify-content:space-between;font-size:8px;color:#8b949e;margin-bottom:2px;">';
  h+='<span style="color:'+color+';">'+label+'</span>';
  h+='<span><b style="color:'+(active?color:'#8b949e')+';">'+pct+'٪</b> '+fmtMoney(active?val:0)+'</span></div>';
  h+='<div style="height:'+(compact?'12px':'16px')+';background:#21262d;border-radius:8px;overflow:hidden;position:relative;border:1px solid '+(active?color:'#3d4450')+';">';
  h+='<div style="position:absolute;top:0;bottom:0;right:0;width:'+pct+'%;background:'+color+';transition:width 0.5s;opacity:'+(active?'1':'0.35')+';border-radius:8px;"></div>';
  h+='</div></div>';
  return h;}

/* ════════════════════════════════════════════════════════════
   بخش ۱۷: دیده‌بان
════════════════════════════════════════════════════════════ */
function addWatchSymbol(key){
  if(ST.watchlist.indexOf(key)!==-1){showToast('قبلاً اضافه شده','#d29922');return;}
  if(ST.watchlist.length>=10){showToast('حداکثر ۱۰ نماد','#da3633');return;}
  ST.watchlist.push(key);saveUserPrefs();renderWatchTab();updateWatchCount();}
function removeWatchSymbol(key){
  var idx=ST.watchlist.indexOf(key);
  if(idx!==-1)ST.watchlist.splice(idx,1);
  delete ST.watchNotifs[key];delete ST.watchLastPct[key];delete ST.watchThresholds[key];
  saveUserPrefs();renderWatchTab();updateWatchCount();}
function updateWatchCount(){var c=el('hm-watch-count');if(c)c.textContent=ST.watchlist.length+'/۱۰ نماد';}
function buildSymbolCard(key,opts){
  var r=mw.AllRows[key];if(!r)return'';
  var name=r.l18||key;
  var pl=parseFloat(r.pl)||0,plp=parseFloat(r.plp)||0;
  var tmax=parseFloat(r.tmax)||0,tmin=parseFloat(r.tmin)||0;
  var pmin=parseFloat(r.pmin)||0,pmax=parseFloat(r.pmax)||0;
  var py=parseFloat(r.py)||0,pf=parseFloat(r.pf)||0,pc=parseFloat(r.pc)||0;
  var q=getQueueInfo(r);
  var peaks=getQPeaksCached();
  var pk=peaks[key]||{};
  var peakBuy=Math.max(pk.bv||0,ST.queueMax[key+'_buy']||0);
  var peakSell=Math.max(pk.sv||0,ST.queueMax[key+'_sell']||0);
  if(q.buyQ&&q.buyVal>peakBuy){peakBuy=q.buyVal;ST.queueMax[key+'_buy']=peakBuy;}
  if(q.sellQ&&q.sellVal>peakSell){peakSell=q.sellVal;ST.queueMax[key+'_sell']=peakSell;}
  var h60=getHist60(key);
  var notifOn=ST.watchNotifs[key]?'checked':'';
  var thVal=ST.watchThresholds[key]||'';
  var upDown=plp>=0?C_UP:C_DOWN;
  var mc=getMarketCap(r);
  var compact=opts&&opts.compact;
  var h='<div style="background:#161b22;border:1px solid #30363d;border-radius:10px;padding:'+(compact?'8px 10px':'10px 12px')+';">';
  h+='<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
  h+='<b style="color:#58a6ff;font-size:'+(compact?'12px':'13px')+';">'+name+'</b>';
  h+='<span style="font-size:'+(compact?'10px':'11px')+';color:#e6edf3;">'+fmtPrice(pl)+' ریال</span>';
  h+='<span style="font-size:'+(compact?'10px':'11px')+';color:'+upDown+';font-weight:bold;">'+fmtPct(plp)+'</span>';
  if(opts&&opts.showNotif){
    h+='<span '+ttAttr('<b>🔔 نوتیفیکیشن صف</b><br>هر ۵٪ کاهش صف هشدار می‌دهد')+' style="font-size:9px;display:flex;align-items:center;gap:3px;margin-right:auto;color:#8b949e;cursor:help;"><input type="checkbox" data-watch-notif="'+key+'" '+notifOn+'> 🔔</span>';}
  if(opts&&opts.showRemove)h+='<button class="hm-btn" data-watch-remove="'+key+'" style="width:22px;height:22px;font-size:11px;color:#ff1744;">✕</button>';
  if(opts&&opts.showQEx)h+='<button class="hm-btn" data-qex="'+key+'" data-qex-side="'+(opts.qSide||'buy')+'" style="width:22px;height:22px;font-size:11px;color:#ff1744;margin-right:auto;" '+ttAttr('حذف — نماد بعدی جایگزین')+'>−</button>';
  h+='</div>';
  if(opts&&opts.showNotif){
    var hasTh=thVal&&parseInt(thVal)>0;
    var thBg=hasTh?'rgba(255,215,0,0.15)':'rgba(255,255,255,0.03)';
    var thBorder=hasTh?'1px solid rgba(255,215,0,0.5)':'1px solid rgba(255,255,255,0.1)';
    h+='<div style="display:flex;align-items:center;gap:6px;background:'+thBg+';border:'+thBorder+';border-radius:8px;padding:4px 8px;margin:6px 0;">';
    h+='<span style="font-size:14px;">🔔</span>';
    h+='<span style="font-size:10px;color:#e3b341;font-weight:bold;">آستانه هشدار صف:</span>';
    h+='<input type="number" data-watch-th="'+key+'" value="'+thVal+'" min="0" max="100" placeholder="٪" style="width:55px;background:#21262d;border:1px solid #30363d;color:#e3b341;border-radius:4px;padding:3px 6px;font-size:11px;font-weight:bold;">';
    h+='<span style="font-size:9px;color:#8b949e;">٪ از حداکثر صف</span>';
    if(hasTh)h+='<span style="font-size:9px;color:#00c853;font-weight:bold;">✓ فعال</span>';
    h+='</div>';}
  if(opts&&opts.rankBadge){
    var speedLabel=opts.tvElapsedSec<60?('بر اساس '+Math.round(opts.tvElapsedSec)+' ثانیه'):'در ۶۰ ثانیه';
    h+='<div style="display:inline-block;background:#1f6feb;color:#fff;border-radius:6px;padding:1px 8px;font-size:10px;margin:3px 0;">رتبه '+opts.rankBadge+' — '+fmtMoneyPerMin(opts.tvSpeed||0)+' '+speedLabel+'</div>';}
  if(opts&&opts.queueInfo)h+='<div style="font-size:10px;color:'+(opts.queueInfo.side==='buy'?C_QB:C_QS)+';margin:3px 0;">'+opts.queueInfo.html+'</div>';
  h+=buildCandleHTML(key,{tmin:tmin,tmax:tmax,py:py,pl:pl,pc:pc,pf:pf,pmin:pmin,pmax:pmax});
  h+='<div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;">';
  if(peakBuy>0){
    var buyPct=q.buyQ?Math.min(100,Math.round(q.buyVal/peakBuy*100)):0;
    h+=buildQueueBar('🟢 صف خرید',buyPct,q.buyQ?q.buyVal:0,'buy',compact);}
  if(peakSell>0){
    var sellPct=q.sellQ?Math.min(100,Math.round(q.sellVal/peakSell*100)):0;
    h+=buildQueueBar('🔴 صف فروش',sellPct,q.sellQ?q.sellVal:0,'sell',compact);}
  if(peakBuy===0&&peakSell===0)h+='<span style="font-size:9px;color:#8b949e;">صفی ثبت نشده</span>';
  h+='</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin-top:6px;font-size:9px;color:#c9d1d9;">';
  if(h60){
    var elapsedLabel=h60.elapsedSec<60?(' ('+Math.round(h60.elapsedSec)+' ثانیه)'):' (۶۰ ثانیه)';
    h+='<span>تغییر قیمت'+elapsedLabel+': <b style="color:'+(h60.plChange>=0?C_UP:C_DOWN)+';">'+fmtPct(h60.plChange)+'</b></span>';
    h+='<span>سرعت: <b style="color:#58a6ff;">'+fmtSpeed(h60.speed)+'</b></span>';
    h+='<span>حجم: <b>'+fmtVol(h60.volChange)+'</b></span>';
    h+='<span>ارزش/دقیقه: <b style="color:#e3b341;">'+fmtMoneyPerMin(h60.tvalPerMin)+'</b></span>';}
  else h+='<span style="grid-column:1/3;color:#8b949e;">در حال جمع‌آوری...</span>';
  if(mc>0)h+='<span style="grid-column:1/3;color:#6e7681;">ارزش بازار: '+fmtMoney(mc)+'</span>';
  h+='</div></div>';
  return h;}
function renderWatchTab(){
  var list=el('hm-watch-list');if(!list)return;
  if(ST.watchlist.length===0){
    list.style.display='block';
    list.innerHTML='<div style="text-align:center;color:#8b949e;padding:30px;">نمادی انتخاب نشده</div>';return;}
  var n=ST.watchlist.length;
  var compact=n>=5;
  var cols=n<=2?1:2;
  list.style.display='grid';
  list.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
  list.style.gap='8px';
  var html='';
  for(var i=0;i<ST.watchlist.length;i++)html+=buildSymbolCard(ST.watchlist[i],{compact:compact,showNotif:true,showRemove:true});
  list.innerHTML=html;}

/* ════════════════════════════════════════════════════════════
   بخش ۱۸: صف‌بان
════════════════════════════════════════════════════════════ */
function setQWatchMode(mode){
  ST.qwatchMode=mode;saveUserPrefs();
  var btns=document.querySelectorAll('[data-qw-mode]');
  for(var i=0;i<btns.length;i++)btns[i].style.background=btns[i].getAttribute('data-qw-mode')===mode?'#1f6feb':'#21262d';
  ST.qwatchLastHash='';renderQWatchTab(true);}
function collectQueueData(){
  var keys=Object.keys(mw.AllRows);
  var peaks=getQPeaksCached();
  var buyList=[],sellList=[],destroyedList=[];
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    if(!isSymbolVisible(key))continue;
    var r=mw.AllRows[key];
    var q=getQueueInfo(r);
    var pk=peaks[key]||{};
    var mc=getMarketCap(r);
    var pl=parseFloat(r.pl)||0;
    if(q.buyQ){
      var maxB=Math.max(q.buyVal,pk.bv||0,ST.queueMax[key+'_buy']||0);
      ST.queueMax[key+'_buy']=maxB;
      var remainB=maxB>0?(q.buyVal/maxB)*100:100;
      var relB=mc>0?(q.buyVal/mc)*100:0;
      buyList.push({key:key,name:r.l18||'',raw:r,val:q.buyVal,peak:maxB,remain:remainB,rel:relB});}
    if(q.sellQ){
      var maxS=Math.max(q.sellVal,pk.sv||0,ST.queueMax[key+'_sell']||0);
      ST.queueMax[key+'_sell']=maxS;
      var remainS=maxS>0?(q.sellVal/maxS)*100:100;
      var relS=mc>0?(q.sellVal/mc)*100:0;
      sellList.push({key:key,name:r.l18||'',raw:r,val:q.sellVal,peak:maxS,remain:remainS,rel:relS});}
    if(!q.buyQ&&(pk.bv||0)>0){
      var qPrice=pk.bt||parseFloat(r.tmax)||0;
      var gapB=qPrice>0?Math.abs(pl-qPrice)/qPrice*100:0;
      destroyedList.push({key:key,name:r.l18||'',raw:r,side:'buy',peak:pk.bv,qPrice:qPrice,gap:gapB});}
    if(!q.sellQ&&(pk.sv||0)>0){
      var qPriceS=pk.st||parseFloat(r.tmin)||0;
      var gapS=qPriceS>0?Math.abs(pl-qPriceS)/qPriceS*100:0;
      destroyedList.push({key:key,name:r.l18||'',raw:r,side:'sell',peak:pk.sv,qPrice:qPriceS,gap:gapS});}}
  return{buy:buyList,sell:sellList,destroyed:destroyedList};}
function renderQWatchTab(force){
  var container=el('hm-qwatch-grid');if(!container)return;
  var data=collectQueueData();
  var mode=ST.qwatchMode;
  var hash=mode+'_'+data.buy.length+'_'+data.sell.length+'_'+data.destroyed.length;
  if(data.buy.length>0)hash+='_'+data.buy[0].key+'_'+Math.round(data.buy[0].val);
  if(data.sell.length>0)hash+='_'+data.sell[0].key+'_'+Math.round(data.sell[0].val);
  if(!force&&hash===ST.qwatchLastHash)return;
  ST.qwatchLastHash=hash;
  var scrollTop=container.scrollTop;
  var html='';
  if(mode==='falling'){
    var fb=data.buy.filter(function(x){return x.remain>=QWATCH_MIN_REMAIN&&x.remain<100&&ST.qwatchExcludedBuy.indexOf(x.key)===-1;});
    fb.sort(function(a,b){return a.remain-b.remain;});fb=fb.slice(0,20);
    var fs=data.sell.filter(function(x){return x.remain>=QWATCH_MIN_REMAIN&&x.remain<100&&ST.qwatchExcludedSell.indexOf(x.key)===-1;});
    fs.sort(function(a,b){return a.remain-b.remain;});fs=fs.slice(0,20);
    html+=renderQColumn('🟢 صف خرید در حال ریزش',C_QB,fb,'buy');
    html+=renderQColumn('🔴 صف فروش در حال ریزش',C_QS,fs,'sell');}
  else if(mode==='strongest'){
    var sb=data.buy.slice();sb.sort(function(a,b){return b.val-a.val;});sb=sb.slice(0,20);
    var ss=data.sell.slice();ss.sort(function(a,b){return b.val-a.val;});ss=ss.slice(0,20);
    html+=renderQColumn('🟢 قوی‌ترین صف‌های خرید',C_QB,sb,'buy');
    html+=renderQColumn('🔴 قوی‌ترین صف‌های فروش',C_QS,ss,'sell');}
  else if(mode==='relative'){
    var rb=data.buy.slice();rb.sort(function(a,b){return Math.abs(b.rel)-Math.abs(a.rel);});rb=rb.slice(0,20);
    var rs=data.sell.slice();rs.sort(function(a,b){return Math.abs(b.rel)-Math.abs(a.rel);});rs=rs.slice(0,20);
    html+=renderQColumn('🟢 صف خرید نسبت به ارزش شرکت',C_QB,rb,'buy');
    html+=renderQColumn('🔴 صف فروش نسبت به ارزش شرکت',C_QS,rs,'sell');}
  else if(mode==='destroyed'){
    var db=data.destroyed.filter(function(x){return x.side==='buy';});
    db.sort(function(a,b){return b.gap-a.gap;});db=db.slice(0,20);
    var ds=data.destroyed.filter(function(x){return x.side==='sell';});
    ds.sort(function(a,b){return b.gap-a.gap;});ds=ds.slice(0,20);
    html+=renderQColumn('🟢 صف خرید نابود شده',C_QB,db,'buy');
    html+=renderQColumn('🔴 صف فروش نابود شده',C_QS,ds,'sell');}
  container.innerHTML=html;
  container.scrollTop=scrollTop;}
function renderQColumn(title,color,list,side){
  var h='<div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;min-height:0;">';
  h+='<div style="display:flex;align-items:center;justify-content:space-between;">';
  h+='<b style="color:'+color+';font-size:12px;">'+title+'</b>';
  h+='<span style="font-size:9px;color:#8b949e;">'+list.length+' نماد</span></div>';
  for(var i=0;i<list.length;i++){
    var it=list[i];
    var info='';
    if(ST.qwatchMode==='falling')info='باقی‌مانده: <b>'+Math.round(it.remain)+'٪</b>';
    else if(ST.qwatchMode==='strongest')info='ارزش: <b>'+fmtMoney(it.val)+'</b>';
    else if(ST.qwatchMode==='relative')info='نسبت: <b>'+it.rel.toFixed(2)+'٪</b>';
    else info='قیمت صف: '+fmtPrice(it.qPrice)+' | فاصله: <b>'+it.gap.toFixed(2)+'٪</b>';
    h+=buildSymbolCard(it.key,{compact:true,showQEx:true,qSide:side,queueInfo:{side:side,html:info}});}
  if(list.length===0)h+='<div style="color:#8b949e;font-size:10px;text-align:center;padding:20px;">موردی یافت نشد</div>';
  h+='</div>';
  return h;}

/* ════════════════════════════════════════════════════════════
   بخش ۱۹: TV
════════════════════════════════════════════════════════════ */
function calcTVList(){
  var keys=Object.keys(mw.AllRows);
  var results=[];
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    if(!isSymbolVisible(key))continue;
    var h60=getHist60(key);
    if(!h60||h60.tvalChange<=0)continue;
    results.push({key:key,tvalSpeed:h60.tvalChange,tvalPerMin:h60.tvalPerMin,elapsedSec:h60.elapsedSec});}
  results.sort(function(a,b){return b.tvalSpeed-a.tvalSpeed;});
  ST.tvList=results.slice(0,10);}
function renderTVTab(force){
  var list=el('hm-tv-list');if(!list)return;
  var now=Date.now();
  if(!force&&(now-ST.lastTVRender)<2000)return;
  ST.lastTVRender=now;
  if((now-ST.lastTVCalc)>=10000){ST.lastTVCalc=now;calcTVList();}
  var scrollTop=list.scrollTop;
  var html='';
  if(ST.tvList.length===0)html='<div style="text-align:center;color:#8b949e;padding:30px;">در حال جمع‌آوری داده — چند ثانیه صبر کنید</div>';
  else{for(var i=0;i<ST.tvList.length;i++)html+=buildSymbolCard(ST.tvList[i].key,{compact:true,rankBadge:i+1,tvSpeed:ST.tvList[i].tvalPerMin,tvElapsedSec:ST.tvList[i].elapsedSec});}
  list.innerHTML=html;
  list.scrollTop=scrollTop;}

/* ════════════════════════════════════════════════════════════
   بخش ۲۰: مودال لیست نمادها
════════════════════════════════════════════════════════════ */
function openSymbolListModal(){
  var modal=el('hm-symbol-modal');if(!modal)return;
  modal.style.display='flex';ST.modalOpen=true;
  ST.modalSelection=ST.watchlist.slice();
  renderModalList('');}
function closeSymbolListModal(){var modal=el('hm-symbol-modal');if(!modal)return;modal.style.display='none';ST.modalOpen=false;}
function renderModalList(query){
  var listEl=el('hm-modal-list');if(!listEl)return;
  var keys=Object.keys(mw.AllRows);var matches=[];
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    if(!isSymbolVisible(key))continue;
    var r=mw.AllRows[key];
    var name=(r.l18||'');var full=(r.l30||'');
    if(query&&(name+' '+full).indexOf(query)===-1)continue;
    matches.push({key:key,name:name,full:full});}
  var html='';
  for(var m=0;m<matches.length;m++){
    var checked=ST.modalSelection.indexOf(matches[m].key)!==-1?'checked':'';
    html+='<label style="display:flex;align-items:center;gap:8px;padding:5px 8px;cursor:pointer;border-bottom:1px solid #21262d;font-size:10px;">';
    html+='<input type="checkbox" data-modal-check="'+matches[m].key+'" '+checked+'>';
    html+='<b style="color:#58a6ff;">'+matches[m].name+'</b>';
    html+='<span style="color:#8b949e;">'+matches[m].full+'</span></label>';}
  if(matches.length===0)html='<div style="padding:15px;text-align:center;color:#8b949e;">نمادی یافت نشد</div>';
  listEl.innerHTML=html;
  updateModalCount();}
function updateModalCount(){var c=el('hm-modal-count');if(c)c.textContent=ST.modalSelection.length+'/۱۰ انتخاب شده';}
function applyModalSelection(){
  ST.watchlist=ST.modalSelection.slice();
  saveUserPrefs();closeSymbolListModal();
  renderWatchTab();updateWatchCount();}

/* ════════════════════════════════════════════════════════════
   بخش ۲۱: ساخت UI اصلی
   ⚠️ نکته مهم: tooltip داخل wrap قرار می‌گیرد (نه body)
   تا در حالت فول‌اسکرین هم نمایش داده شود
════════════════════════════════════════════════════════════ */
function buildMarketFilterHTML(){
  var h='';
  for(var i=0;i<SITE_FILTERS.length;i++){
    var f=SITE_FILTERS[i];
    var checked=ST.siteFilterState[f.short]?'checked':'';
    h+='<label class="hm-dd-item"><input type="checkbox" data-site-filter="'+f.short+'" '+checked+'> '+f.label+'</label>';}
  return h;}

function buildUI(){
  var wrap=document.createElement('div');wrap.id='tse-hm-wrap';
  wrap.style.cssText='position:fixed;top:20px;left:20px;z-index:999999;width:92vw;max-width:1550px;height:88vh;max-height:960px;background:#0d1117;border:1px solid #30363d;border-radius:12px;box-shadow:0 25px 80px rgba(0,0,0,0.7);font-family:Tahoma,Arial;display:flex;flex-direction:column;overflow:hidden;direction:rtl;';
  wrap.innerHTML=
  '<div id="tse-hm-header" style="display:flex;align-items:center;gap:8px;padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;cursor:move;user-select:none;flex-wrap:wrap;">'+
    '<span style="font-size:13px;font-weight:bold;color:#58a6ff;">🗺️</span>'+
    '<div style="display:flex;gap:2px;">'+
      '<button class="hm-tab hm-tab-active" id="hm-tab-map">🗺️ نقشه بازار</button>'+
      '<button class="hm-tab" id="hm-tab-value">📊 ارزش معاملات</button>'+
      '<button class="hm-tab" id="hm-tab-watch">👁️ دیده‌بان</button>'+
      '<button class="hm-tab" id="hm-tab-qwatch">📉 صف‌بان</button>'+
      '<button class="hm-tab" id="hm-tab-tv">📺 TV</button>'+
    '</div>'+
    '<span id="hm-alert-badge" style="display:none;align-items:center;gap:4px;background:#d29922;color:#000;padding:2px 10px;border-radius:6px;font-size:9px;font-weight:bold;">⚠️ <span id="hm-alert-text"></span></span>'+
    '<span id="hm-clock" style="font-size:10px;color:#8b949e;font-family:monospace;">--:--:--</span>'+
    '<span id="hm-count" style="font-size:10px;color:#8b949e;"></span>'+
    '<div style="margin-right:auto;display:flex;gap:5px;align-items:center;flex-wrap:wrap;">'+
      '<button id="hm-btn-snapshot" class="hm-btn" style="width:auto;padding:0 10px;font-size:10px;">⏱️ لحظه اکنون</button>'+
      '<button id="hm-btn-snap60" class="hm-btn" style="width:auto;padding:0 10px;font-size:10px;">⏱️ ۶۰ ثانیه</button>'+
      '<button id="hm-btn-q-all" class="hm-btn" style="width:auto;padding:0 8px;font-size:10px;">🎯 صف‌ها</button>'+
      '<button id="hm-btn-q-buy" class="hm-btn" style="width:auto;padding:0 8px;font-size:10px;">🟢 صف خرید</button>'+
      '<button id="hm-btn-q-sell" class="hm-btn" style="width:auto;padding:0 8px;font-size:10px;">🔴 صف فروش</button>'+
      '<span id="hm-snapshot-time" style="font-size:9px;color:#58a6ff;"></span>'+
      '<button id="hm-btn-settings" class="hm-btn">⚙️</button>'+
      '<button id="hm-btn-minimize" class="hm-btn">─</button>'+
      '<button id="hm-btn-fullscreen" class="hm-btn">⛶</button>'+
      '<button id="hm-btn-close" class="hm-btn">✕</button>'+
    '</div>'+
  '</div>'+
  '<div id="hm-symbol-alerts" style="display:none;background:#da3633;color:#fff;padding:6px 14px;font-size:10px;font-weight:bold;text-align:center;"></div>'+
  '<div id="tse-hm-toolbar" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:5px 14px;background:#161b22;border-bottom:1px solid #30363d;font-size:10px;color:#c9d1d9;">'+
    '<div class="hm-dd" id="hm-dd-market">'+
      '<button class="hm-dd-btn">نوع بازار ▾</button>'+
      '<div class="hm-dd-panel">'+buildMarketFilterHTML()+'</div>'+
    '</div>'+
    '<div class="hm-dd" id="hm-dd-group">'+
      '<button class="hm-dd-btn">گروه‌بندی ▾</button>'+
      '<div class="hm-dd-panel">'+
        '<label class="hm-dd-item"><input type="radio" name="hm-groupmode" value="grouped" checked> گروه‌بندی صنایع</label>'+
        '<label class="hm-dd-item"><input type="radio" name="hm-groupmode" value="flat"> بدون گروه‌بندی</label>'+
        '<hr style="border-color:#30363d;margin:4px 0;">'+
        '<label class="hm-dd-item"><input type="checkbox" id="hm-sort-size"> چیدمان سایزی (بزرگ چپ)</label>'+
        '<label class="hm-dd-item"><input type="checkbox" id="hm-sort-color"> چیدمان رنگی (مثبت چپ)</label>'+
      '</div>'+
    '</div>'+
    '<label>📐 سایز: <select id="hm-sizeby" class="hm-sel">'+
      '<option value="tval">ارزش معاملات</option>'+
      '<option value="tvol">حجم</option><option value="tno">تعداد</option>'+
      '<option value="mcap">ارزش بازار</option>'+
      '<option value="equal">هم‌وزن (هم‌اندازه)</option>'+
      '<option value="realbuy">خرید حقیقی</option><option value="realsell">فروش حقیقی</option>'+
      '<option value="realtotal">معاملات حقیقی</option>'+
      '<option value="legalbuy">خرید حقوقی</option><option value="legalsell">فروش حقوقی</option>'+
      '<option value="legaltotal">معاملات حقوقی</option>'+
      '<option value="queuesize">ارزش صف فعلی</option>'+
      '<option value="queueratio">صف/ارزش بازار ٪</option>'+
      '<option value="queuemaxpct">٪ باقی‌مانده صف</option>'+
      '<option value="rangeval">نوسان روز</option><option value="liquidity">نقدشوندگی ٪</option>'+
    '</select></label>'+
    '<label>🎨 رنگ: <select id="hm-colorby" class="hm-sel">'+
      '<option value="plp">٪ آخرین</option><option value="pcp">٪ پایانی</option>'+
      '<option value="plvspc">آخر از پایان</option><option value="queue">قدرت صف</option>'+
      '<option value="legal">نسبت حقیقی</option><option value="realpower">قدرت خرید حقیقی</option>'+
      '<option value="fromhigh">فاصله از سقف</option>'+
      '<option value="queuecolor">جهت صف</option><option value="queuesize">شدت ارزش صف</option>'+
      '<option value="queueratio">صف/ارزش بازار</option>'+
      '<option value="rangepos">موقعیت در دامنه</option><option value="volatility">نوسان روز ٪</option>'+
    '</select></label>'+
    '<label>📏 دامنه: <select id="hm-range" class="hm-sel">'+
      '<option value="auto" selected>خودکار</option><option value="fixed3">±۳٪</option>'+
      '<option value="fixed5">±۵٪</option><option value="fixed7">±۷٪</option>'+
      '<option value="custom">سفارشی</option>'+
    '</select></label>'+
    '<input type="number" id="hm-custom-range" value="5" min="0.5" max="20" step="0.5" style="width:45px;display:none;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:2px 4px;font-size:10px;">'+
    '<label>🏭 صنعت: <select id="hm-sector" class="hm-sel"><option value="" selected>همه صنایع</option></select></label>'+
  '</div>'+
  '<div id="tse-hm-mapview" style="flex:1;display:flex;flex-direction:column;overflow:hidden;min-height:0;">'+
    '<div id="tse-hm-summary" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:5px 14px;background:linear-gradient(90deg,#0d1117,#101826);border-bottom:1px solid #21262d;font-size:10px;color:#c9d1d9;min-height:26px;">'+
      '<span id="hm-sum-info" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;"></span></div>'+
    '<div id="tse-hm-body" style="flex:1;position:relative;overflow:hidden;background:#0d1117;min-height:0;">'+
      '<div id="tse-hm-map" style="position:absolute;inset:0;padding:4px;"></div></div>'+
    '<div id="tse-hm-legend" style="display:flex;align-items:center;gap:8px;padding:6px 14px;background:#161b22;border-top:1px solid #30363d;font-size:9px;color:#8b949e;">'+
      '<span>منفی</span>'+
      '<div style="flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,hsl(0,80%,35%),hsl(0,40%,50%),#3d4450,hsl(145,40%,50%),hsl(145,80%,35%));"></div>'+
      '<span>مثبت</span>'+
      '<span id="hm-range-label" style="margin-right:8px;color:#58a6ff;"></span>'+
      '<span style="color:'+C_REAL+';">🔵 حقیقی</span>'+
      '<span style="color:'+C_LEGAL+';">🟣 حقوقی</span>'+
      '<span id="hm-mode-label" style="margin-right:6px;color:#d29922;font-weight:bold;"></span></div>'+
  '</div>'+
  '<div id="tse-hm-valueview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;">'+
    '<div id="hm-val-grid" style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:4px;padding:4px;min-height:0;">'+
      '<div class="hm-panel"><div class="hm-panel-title">📈 ارزش معاملات امروز</div>'+
        '<div style="display:flex;align-items:center;gap:8px;padding:2px 8px;font-size:9px;color:#8b949e;flex-wrap:wrap;">'+
          '<label style="display:flex;align-items:center;gap:3px;cursor:pointer;"><input type="radio" name="hm-intraday-mode" value="percent" checked> درصدی</label>'+
          '<label style="display:flex;align-items:center;gap:3px;cursor:pointer;"><input type="radio" name="hm-intraday-mode" value="value"> مقداری</label>'+
        '</div>'+
        '<div class="hm-cv-wrap"><canvas id="hm-cv-intraday"></canvas></div></div>'+
      '<div class="hm-panel"><div class="hm-panel-title">📊 مقایسه ۳۰ روز</div><div class="hm-cv-wrap"><canvas id="hm-cv-30day"></canvas></div></div>'+
      '<div class="hm-panel"><div class="hm-panel-title">🟢🔴 وضعیت صف‌ها</div><div id="hm-queue-gauges" style="flex:1;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px;min-height:0;overflow:auto;flex-wrap:wrap;"></div></div>'+
      '<div class="hm-panel"><div class="hm-panel-title">💰 ارزش کل بازار (مارکت‌کپ)</div>'+
        '<div style="display:flex;align-items:center;gap:6px;padding:2px 8px;font-size:9px;color:#8b949e;flex-wrap:wrap;">'+
          '<span>قیمت دلار (ریال):</span>'+
          '<input type="number" id="hm-usd-rate" value="2000000" min="1000" step="1000" style="width:85px;background:#21262d;border:1px solid #30363d;color:#e3b341;border-radius:4px;padding:2px 4px;font-size:10px;font-weight:bold;">'+
          '<span id="hm-mcap-usd" style="color:#e3b341;font-weight:bold;"></span>'+
          '<span id="hm-tval-usd" style="color:#8b949e;"></span>'+
          '<span id="hm-turnover" style="color:#e3b341;font-weight:bold;"></span>'+
        '</div>'+
        '<div class="hm-cv-wrap"><canvas id="hm-cv-marketcap"></canvas></div></div>'+
    '</div>'+
  '</div>'+
  '<div id="tse-hm-watchview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;">'+
    '<div style="padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;">'+
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">'+
        '<input id="hm-watch-search" placeholder="جستجوی نماد..." style="flex:1;min-width:120px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:6px;padding:6px 10px;font-size:10px;font-family:Tahoma;">'+
        '<button id="hm-btn-symbol-list" class="hm-btn" style="width:auto;padding:0 12px;font-size:10px;">📋 لیست نمادها</button>'+
        '<span style="font-size:9px;color:#8b949e;" id="hm-watch-count">۰/۱۰ نماد</span></div>'+
      '<div id="hm-watch-results" style="display:none;background:#21262d;border:1px solid #30363d;border-radius:6px;margin-top:4px;max-height:200px;overflow-y:auto;"></div></div>'+
    '<div id="hm-watch-list" style="flex:1;overflow-y:auto;padding:8px;"></div>'+
  '</div>'+
  '<div id="tse-hm-qwatchview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;">'+
    '<div style="padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">'+
      '<div style="display:flex;gap:4px;flex-wrap:wrap;">'+
        '<button class="hm-btn" data-qw-mode="falling" style="width:auto;padding:0 12px;font-size:10px;">صف‌های در حال ریزش</button>'+
        '<button class="hm-btn" data-qw-mode="strongest" style="width:auto;padding:0 12px;font-size:10px;">قوی‌ترین صف‌ها</button>'+
        '<button class="hm-btn" data-qw-mode="relative" style="width:auto;padding:0 12px;font-size:10px;">نسبت به ارزش شرکت</button>'+
        '<button class="hm-btn" data-qw-mode="destroyed" style="width:auto;padding:0 12px;font-size:10px;">صف نابود شده</button></div>'+
      '<button id="hm-btn-qwatch-reset" class="hm-btn" style="width:auto;padding:0 14px;font-size:10px;">↺ بازنشانی</button></div>'+
    '<div id="hm-qwatch-grid" style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px;overflow-y:auto;"></div>'+
  '</div>'+
  '<div id="tse-hm-tvview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;">'+
    '<div style="padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;">'+
      '<b style="color:#58a6ff;font-size:12px;">📺 TV — ۱۰ نماد برتر سرعت ارزش معاملات</b>'+
      '<span style="font-size:9px;color:#8b949e;margin-right:8px;">بروزرسانی هر ۱۰ ثانیه</span></div>'+
    '<div id="hm-tv-list" style="flex:1;overflow-y:auto;padding:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;"></div>'+
  '</div>'+
  '<div id="hm-symbol-modal" style="display:none;position:fixed;inset:0;z-index:1000004;background:rgba(0,0,0,0.7);align-items:center;justify-content:center;">'+
    '<div style="background:#161b22;border:1px solid #30363d;border-radius:12px;width:420px;max-height:80vh;display:flex;flex-direction:column;box-shadow:0 25px 80px rgba(0,0,0,0.8);">'+
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #30363d;">'+
        '<span style="font-weight:bold;color:#58a6ff;font-size:13px;">📋 انتخاب نماد</span>'+
        '<button id="hm-modal-close" class="hm-btn" style="width:26px;height:26px;">✕</button></div>'+
      '<div style="padding:8px 16px;"><input id="hm-modal-search" placeholder="جستجو..." style="width:100%;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:6px;padding:7px 10px;font-size:10px;font-family:Tahoma;box-sizing:border-box;"></div>'+
      '<div id="hm-modal-list" style="flex:1;overflow-y:auto;max-height:45vh;padding:0 8px;"></div>'+
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-top:1px solid #30363d;">'+
        '<span id="hm-modal-count" style="font-size:10px;color:#8b949e;">۰/۱۰</span>'+
        '<div style="display:flex;gap:6px;">'+
          '<button id="hm-modal-cancel" class="hm-btn" style="width:auto;padding:0 14px;font-size:10px;">انصراف</button>'+
          '<button id="hm-modal-apply" class="hm-btn" style="width:auto;padding:0 14px;font-size:10px;background:#238636;border-color:#2ea043;">✓ اعمال</button></div></div></div></div>'+
  '<style>'+
    '#tse-hm-wrap:fullscreen{width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;top:0!important;left:0!important;border-radius:0!important;}'+
    '.hm-btn{background:#21262d;border:1px solid #30363d;color:#c9d1d9;width:28px;height:28px;border-radius:6px;cursor:pointer;font-size:13px;display:flex;align-items:center;justify-content:center;transition:all 0.2s;}'+
    '.hm-btn:hover{background:#30363d;border-color:#58a6ff;}'+
    '.hm-tab{background:#21262d;border:1px solid #30363d;color:#8b949e;padding:5px 14px;border-radius:6px 6px 0 0;cursor:pointer;font-size:11px;font-family:Tahoma;transition:all 0.2s;border-bottom:none;}'+
    '.hm-tab:hover{background:#30363d;color:#c9d1d9;}'+
    '.hm-tab-active{background:#0d1117;color:#58a6ff;border-color:#30363d;border-bottom:1px solid #0d1117;font-weight:bold;}'+
    '.hm-sel{background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px 6px;font-size:10px;font-family:Tahoma;}'+
    '.hm-dd{position:relative;display:inline-block;}'+
    '.hm-dd-btn{background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px 8px;font-size:10px;font-family:Tahoma;cursor:pointer;}'+
    '.hm-dd-btn:hover{background:#30363d;border-color:#58a6ff;}'+
    '.hm-dd-panel{display:none;position:absolute;top:100%;right:0;background:#21262d;border:1px solid #30363d;border-radius:6px;padding:6px;z-index:100;min-width:160px;box-shadow:0 8px 20px rgba(0,0,0,0.5);max-height:250px;overflow-y:auto;}'+
    '.hm-dd.open .hm-dd-panel{display:block;}'+
    '.hm-dd-item{display:flex;align-items:center;gap:4px;padding:3px 4px;font-size:10px;cursor:pointer;white-space:nowrap;border-radius:4px;}'+
    '.hm-dd-item:hover{background:#30363d;}'+
    '#hm-val-grid{min-height:0;}#hm-val-grid>.hm-panel{min-height:0;min-width:0;}'+
    '.hm-panel{background:#161b22;border:1px solid #30363d;border-radius:8px;display:flex;flex-direction:column;overflow:hidden;padding:6px;}'+
    '.hm-panel-title{font-size:9px;color:#58a6ff;font-weight:bold;margin-bottom:4px;text-align:center;flex:0 0 auto;}'+
    '.hm-cv-wrap{flex:1;position:relative;min-height:0;min-width:0;}'+
    '.hm-cv-wrap canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;}'+
    '.hm-sector{position:absolute;border:1px solid #3a4250;border-radius:4px;background:rgba(255,255,255,0.015);overflow:hidden;box-sizing:border-box;}'+
    '.hm-sector-label{font-size:9px;color:#b0bcc9;padding:1px 5px;height:13px;line-height:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(13,17,23,0.8);direction:rtl;text-align:right;cursor:pointer;}'+
    '.hm-sector-label:hover{background:#1f6feb;color:#fff;}'+
    '.hm-backbar{position:absolute;top:0;left:0;right:0;height:22px;line-height:22px;background:linear-gradient(90deg,#1f6feb33,#a371f733);border-bottom:1px solid #30363d;color:#58a6ff;font-size:11px;font-weight:bold;text-align:center;cursor:pointer;z-index:30;}'+
    '.hm-backbar:hover{background:#1f6feb55;color:#fff;}'+
    '.hm-cell{position:absolute;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;border-radius:2px;box-sizing:border-box;line-height:1.18;padding:1px 2px;transition:filter 0.12s;}'+
    '.hm-cell:hover{filter:brightness(1.35);z-index:20;outline:1px solid rgba(255,255,255,0.7);}'+
    '.hm-cell-name{font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;text-shadow:0 1px 3px rgba(0,0,0,0.9);}'+
    '.hm-cell-pct{white-space:nowrap;overflow:hidden;max-width:100%;opacity:0.95;text-shadow:0 1px 2px rgba(0,0,0,0.8);}'+
    '[data-tt]{cursor:help;}'+
    '#tse-hm-tooltip{position:fixed;z-index:1000002;background:#1c2128;border:1px solid #444c56;border-radius:10px;padding:12px 16px;font-family:Tahoma;font-size:11px;color:#e6edf3;direction:rtl;box-shadow:0 15px 40px rgba(0,0,0,0.6);pointer-events:none;display:none;max-width:360px;}'+
    '.hm-tt-grid{display:grid;grid-template-columns:auto auto;gap:3px 12px;font-size:10px;}'+
    '.hm-tt-grid .k{color:#8b949e;}'+
    '.hm-tt-tbl{width:100%;border-collapse:collapse;font-size:9px;margin-top:4px;}'+
    '.hm-tt-tbl td,.hm-tt-tbl th{padding:2px 4px;border-bottom:1px solid #21262d;text-align:center;}'+
    '.hm-tt-tbl th{color:#8b949e;font-weight:normal;}'+
    '.hm-info-tip{background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:8px 12px;font-size:9px;color:#c9d1d9;max-width:320px;line-height:1.7;}'+
    '.hm-info-tip b{color:#58a6ff;}'+
    '#tse-hm-settings{position:fixed;z-index:1000003;background:#161b22;border:1px solid #30363d;border-radius:12px;padding:16px;font-family:Tahoma;font-size:11px;color:#c9d1d9;direction:rtl;box-shadow:0 20px 60px rgba(0,0,0,0.7);display:none;width:370px;max-height:85vh;overflow-y:auto;}'+
    '.hm-set-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #21262d;}'+
    '.hm-set-row label{color:#8b949e;}'+
    '.hm-set-section{font-weight:bold;color:#58a6ff;margin:14px 0 8px;font-size:12px;border-bottom:2px solid #30363d;padding-bottom:4px;}'+
    '.hm-hidden-item{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;margin:3px 0;background:#21262d;border-radius:6px;font-size:10px;}'+
    '.hm-hidden-item .hm-remove{color:#ff1744;cursor:pointer;font-weight:bold;font-size:16px;line-height:1;padding:0 4px;border-radius:4px;}'+
    '.hm-hidden-item .hm-remove:hover{background:rgba(255,23,68,0.2);}'+
    '.hm-watch-result{padding:4px 8px;cursor:pointer;font-size:10px;border-bottom:1px solid #30363d;}'+
    '.hm-watch-result:hover{background:#30363d;}'+
  '</style>';
  document.body.appendChild(wrap);

  /* ⚠️ نکته مهم: tooltip داخل wrap قرار می‌گیرد (نه body)
     تا در حالت فول‌اسکرین هم نمایش داده شود */
  var tooltip=document.createElement('div');tooltip.id='tse-hm-tooltip';
  wrap.appendChild(tooltip);

  var settings=document.createElement('div');settings.id='tse-hm-settings';
  settings.innerHTML=
    '<div style="font-weight:bold;color:#58a6ff;margin-bottom:12px;font-size:14px;">⚙️ تنظیمات</div>'+
    '<div class="hm-set-section">🗺️ نمایش نقشه</div>'+
    '<div class="hm-set-row"><label>نمایش درصد داخل سلول</label><input type="checkbox" id="hm-set-pct" checked></div>'+
    '<div class="hm-set-row"><label>نمایش برچسب صنایع</label><input type="checkbox" id="hm-set-seclabel" checked></div>'+
    '<div class="hm-set-row"><label>حداقل ارزش معاملات</label><input type="number" id="hm-set-minval" value="0" min="0" step="1000000" style="width:110px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px;font-size:10px;"></div>'+
    '<div class="hm-set-row"><label>فاصله سلول‌ها</label><input type="number" id="hm-set-gap" value="1" min="0" max="8" style="width:60px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px;font-size:10px;"></div>'+
    '<div class="hm-set-section">🔔 نوتیفیکیشن</div>'+
    '<div class="hm-set-row"><label>فعال‌سازی</label><input type="checkbox" id="hm-ns-enabled"></div>'+
    '<div class="hm-set-row"><label>صدای بوق</label><input type="checkbox" id="hm-ns-sound"></div>'+
    '<div class="hm-set-row"><label>نوع صدا</label><select id="hm-ns-soundtype" class="hm-sel"><option value="classic">کلاسیک</option><option value="rising">صعودی</option><option value="alarm">آلارم</option><option value="soft">ملایم</option><option value="double">دوبل</option></select></div>'+
    '<div class="hm-set-row"><label>نوتیفیکیشن مرورگر</label><input type="checkbox" id="hm-ns-browser"></div>'+
    '<div class="hm-set-row"><label>هشدار صف هم‌وزن</label><input type="checkbox" id="hm-ns-queue"></div>'+
    '<div class="hm-set-row"><label>آستانه Badge (٪)</label><input type="number" id="hm-ns-badge-threshold" value="70" min="20" max="90" step="5" style="width:60px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px;font-size:10px;"></div>'+
    '<div style="margin-bottom:8px;"><button id="hm-ns-test" class="hm-btn" style="width:auto;padding:0 14px;font-size:9px;">🔊 تست صدا</button></div>'+
    '<div class="hm-set-section">🙈 مخفی‌سازی گروه‌ها</div>'+
    '<div style="display:flex;gap:6px;margin-bottom:8px;">'+
      '<input type="text" id="hm-hide-sector-input" placeholder="کد گروه" style="flex:1;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:4px 8px;font-size:10px;font-family:Tahoma;">'+
      '<button id="hm-hide-sector-btn" class="hm-btn" style="width:auto;padding:0 12px;font-size:9px;">مخفی شود</button></div>'+
    '<div id="hm-hidden-list" style="max-height:150px;overflow-y:auto;"></div>'+
    '<div class="hm-set-section">⏱️ بروزرسانی</div>'+
    '<div class="hm-set-row"><label>فاصله بروزرسانی</label><select id="hm-set-refresh" class="hm-sel"><option value="1000">۱ ثانیه</option><option value="2000" selected>۲ ثانیه</option><option value="3000">۳ ثانیه</option><option value="5000">۵ ثانیه</option><option value="10000">۱۰ ثانیه</option></select></div>'+
    '<div style="text-align:left;margin-top:14px;"><button id="hm-set-close" class="hm-btn" style="width:auto;padding:0 20px;">بستن</button></div>';
  document.body.appendChild(settings);
  populateSectorDropdown();
  syncUIState();
  bindAllEvents(wrap);
  return wrap;}

function populateSectorDropdown(){
  ST.sectors=extractSectorNames();
  var sel=el('hm-sector');if(!sel)return;
  var keys=Object.keys(mw.AllRows);var csSet={};
  for(var i=0;i<keys.length;i++){
    var cs=String(mw.AllRows[keys[i]].cs||'');if(cs)csSet[cs]=1;}
  var arr=Object.keys(csSet);
  arr.sort(function(a,b){return sectorName(a).localeCompare(sectorName(b),'fa');});
  for(var j=0;j<arr.length;j++){
    var opt=document.createElement('option');
    opt.value=arr[j];opt.textContent=sectorName(arr[j]);sel.appendChild(opt);}}
function syncUIState(){
  var sb=el('hm-sizeby');if(sb)sb.value=CFG.sizeBy;
  var cb=el('hm-colorby');if(cb)cb.value=CFG.colorBy;
  var rb=el('hm-range');if(rb)rb.value=CFG.colorRange;
  var cr=el('hm-custom-range');if(cr)cr.value=CFG.customRange;
  if(CFG.colorRange==='custom'&&cr)cr.style.display='inline-block';
  var pct=el('hm-set-pct');if(pct)pct.checked=CFG.showPercent;
  var scl=el('hm-set-seclabel');if(scl)scl.checked=CFG.showSectorLabel;
  var mv=el('hm-set-minval');if(mv)mv.value=CFG.minValue;
  var gp=el('hm-set-gap');if(gp)gp.value=CFG.gap;
  var rf=el('hm-set-refresh');if(rf)rf.value=CFG.refreshMs;
  var gm=CFG.groupMode==='flat'?'flat':'grouped';
  var radios=document.querySelectorAll('input[name="hm-groupmode"]');
  for(var i=0;i<radios.length;i++)radios[i].checked=(radios[i].value===gm);
  var ss=el('hm-sort-size');if(ss)ss.checked=CFG.sortBySize;
  var sc=el('hm-sort-color');if(sc)sc.checked=CFG.sortByColor;
  var usd=el('hm-usd-rate');if(usd)usd.value=ST.usdRate;
  var intraRadios=document.querySelectorAll('input[name="hm-intraday-mode"]');
  for(var j=0;j<intraRadios.length;j++)intraRadios[j].checked=(intraRadios[j].value===CFG.intradayMode);
  syncNotifUI();
  var btns=document.querySelectorAll('[data-qw-mode]');
  for(var i2=0;i2<btns.length;i2++)btns[i2].style.background=btns[i2].getAttribute('data-qw-mode')===ST.qwatchMode?'#1f6feb':'#21262d';}
function syncNotifUI(){
  var e=el('hm-ns-enabled');if(e)e.checked=ST.notifSettings.enabled;
  var s=el('hm-ns-sound');if(s)s.checked=ST.notifSettings.sound;
  var t=el('hm-ns-soundtype');if(t)t.value=ST.notifSettings.soundType;
  var b=el('hm-ns-browser');if(b)b.checked=ST.notifSettings.browserNotif;
  var q=el('hm-ns-queue');if(q)q.checked=ST.notifSettings.queueAlerts;
  var th=el('hm-ns-badge-threshold');if(th)th.value=ST.notifSettings.badgeThreshold||70;}
function renderHiddenList(){
  var container=el('hm-hidden-list');if(!container)return;
  var html='';
  for(var i=0;i<ST.hiddenSectors.length;i++){
    var code=ST.hiddenSectors[i];
    html+='<div class="hm-hidden-item"><span>'+sectorName(code)+' (کد: '+code+')</span>';
    html+='<span class="hm-remove" data-remove-sector="'+code+'">−</span></div>';}
  if(ST.hiddenSectors.length===0)html='<div style="color:#8b949e;font-size:9px;text-align:center;padding:8px;">گروهی مخفی نشده</div>';
  container.innerHTML=html;}

/* ════════════════════════════════════════════════════════════
   بخش ۲۲: نوار خلاصه و رندر نقشه
════════════════════════════════════════════════════════════ */
function updateSummaryBar(data){
  var infoEl=el('hm-sum-info');if(!infoEl)return;
  var tvalSum=0,up=0,dn=0,bIv=0,bNv=0,sIv=0,sNv=0,bqV=0,sqV=0,bqN=0,sqN=0;
  for(var i=0;i<data.length;i++){
    var d=data[i];tvalSum+=d.tval;
    if(d.plp>0)up++;else if(d.plp<0)dn++;
    var price=d.pl>0?d.pl:d.py;
    if(mw.ClientType&&mw.ClientType[d.key]){var ct=mw.ClientType[d.key];
      bIv+=(parseFloat(ct.Buy_I_Volume)||0)*price;
      bNv+=(parseFloat(ct.Buy_N_Volume)||0)*price;
      sIv+=(parseFloat(ct.Sell_I_Volume)||0)*price;
      sNv+=(parseFloat(ct.Sell_N_Volume)||0)*price;}
    var qi=d.qInfo||getQueueInfo(d.raw);
    if(qi.buyQ){bqN++;bqV+=qi.buyVal;}
    if(qi.sellQ){sqN++;sqV+=qi.sellVal;}}
  var realTotal=bIv+sIv,legalTotal=bNv+sNv,all=realTotal+legalTotal;
  var pctReal=all>0?(realTotal/all*100):50;
  var transI=bIv-sIv;
  var activeLabels=getActiveFlowLabels();
  var flowsText=activeLabels.length>0?activeLabels.join('، '):'هیچ';
  var html='';
  html+='<span '+ttAttr('<b>ارزش معاملات</b><br>از جمع بازارهای: '+flowsText)+'><span style="color:#8b949e;">ارزش معاملات:</span> <span style="color:#e3b341;font-weight:bold;">'+fmtMoney(tvalSum)+'</span></span>';
  html+='<span><span style="color:'+C_UP+';">⬆'+up+' مثبت</span> <span style="color:'+C_DOWN+';">⬇'+dn+' منفی</span></span>';
  html+='<span style="display:flex;align-items:center;gap:4px;min-width:150px;"><span style="color:'+C_REAL+';">حقیقی '+Math.round(pctReal)+'٪</span><span style="flex:1;min-width:60px;">'+shareBar(pctReal,C_REAL,C_LEGAL)+'</span><span style="color:'+C_LEGAL+';">حقوقی '+Math.round(100-pctReal)+'٪</span></span>';
  html+='<span><span style="color:#8b949e;">انتقال:</span> <b style="color:'+(transI>=0?C_REAL:C_LEGAL)+';">'+(transI>=0?'به حقیقی':'به حقوقی')+' '+fmtMoney(Math.abs(transI))+'</b></span>';
  html+='<span style="color:'+C_QB+';">🟢 '+bqN+' ('+fmtMoney(bqV)+')</span>';
  html+='<span style="color:'+C_QS+';">🔴 '+sqN+' ('+fmtMoney(sqV)+')</span>';
  infoEl.innerHTML=html;}
function render(){
  var now=Date.now();
  if(now-ST.lastRender<100)return;
  ST.lastRender=now;
  if(ST.activeTab!=='map')return;
  var mapEl=el('tse-hm-map');if(!mapEl)return;
  var data=extractData();ST.data=data;
  updateSummaryBar(data);
  if(data.length===0){
    mapEl.innerHTML='<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#8b949e;font-size:14px;">هیچ نمادی یافت نشد</div>';return;}
  var rect=mapEl.getBoundingClientRect();
  var W=rect.width-8,H=rect.height-8;
  if(W<50||H<50)return;
  ST.maxVal=calcMaxRange(data);
  var fragment=document.createDocumentFragment();
  if(ST.sectorZoom){
    var zoomItems=[];var zSum=0;
    for(var z=0;z<data.length;z++){if(data[z].cs===ST.sectorZoom){zoomItems.push(data[z]);zSum+=data[z].tval;}}
    var back=document.createElement('div');back.className='hm-backbar';
    back.textContent='🏭 '+sectorName(ST.sectorZoom)+' · '+zoomItems.length+' نماد · '+fmtMoney(zSum)+' — بازگشت ↩';
    back.addEventListener('click',function(){ST.sectorZoom=null;render();});
    fragment.appendChild(back);
    zoomItems.sort(function(a,b){return b.sizeVal-a.sizeVal;});
    squarify(zoomItems,0,24,W,H-24);
    for(var zc=0;zc<zoomItems.length;zc++){
      var cr0=zoomItems[zc].rect;
      if(cr0&&cr0.w>=CFG.minCellPx&&cr0.h>=CFG.minCellPx)fragment.appendChild(buildCell(zoomItems[zc],cr0));}}
  else if(CFG.groupMode==='grouped'){
    var sectorArr=groupBySector(data);
    squarify(sectorArr,0,0,W,H);
    for(var s=0;s<sectorArr.length;s++){
      var sec=sectorArr[s];var sr=sec.rect;
      if(!sr||sr.w<4||sr.h<4)continue;
      var secDiv=document.createElement('div');secDiv.className='hm-sector';
      secDiv.style.left=sr.x+'px';secDiv.style.top=sr.y+'px';
      secDiv.style.width=sr.w+'px';secDiv.style.height=sr.h+'px';
      var labelH=0;
      if(CFG.showSectorLabel&&sr.w>=40&&sr.h>=28){
        var lab=document.createElement('div');lab.className='hm-sector-label';
        lab.dataset.cs=sec.id;
        lab.textContent=sec.name+' ('+sec.items.length+') 🔍';
        secDiv.appendChild(lab);labelH=13;}
      var innerW=sr.w-2;var innerH=sr.h-labelH-2;
      if(innerW<4||innerH<4)continue;
      if(CFG.sortBySize)sec.items.sort(function(a,b){return b.sizeVal-a.sizeVal;});
      if(CFG.sortByColor)sec.items.sort(function(a,b){return b.colorVal-a.colorVal;});
      squarify(sec.items,1,labelH+1,innerW,innerH);
      for(var c=0;c<sec.items.length;c++){
        var cr=sec.items[c].rect;
        if(cr&&cr.w>=CFG.minCellPx&&cr.h>=CFG.minCellPx)secDiv.appendChild(buildCell(sec.items[c],cr));}
      fragment.appendChild(secDiv);}}
  else{
    if(CFG.sortBySize)data.sort(function(a,b){return b.sizeVal-a.sizeVal;});
    if(CFG.sortByColor)data.sort(function(a,b){return b.colorVal-a.colorVal;});
    squarify(data,0,0,W,H);
    for(var f=0;f<data.length;f++){
      var cr2=data[f].rect;
      if(cr2&&cr2.w>=CFG.minCellPx&&cr2.h>=CFG.minCellPx)fragment.appendChild(buildCell(data[f],cr2));}}
  mapEl.innerHTML='';mapEl.appendChild(fragment);
  el('hm-count').textContent=data.length+' نماد';
  el('hm-range-label').textContent=(CFG.colorBy==='queuesize')?'مقیاس: تومان':'±'+ST.maxVal+'٪';
  var ml='';
  if(CFG.viewMode==='snapshot')ml=ST.snapMode==='sec60'?'⏱️ ۶۰ ثانیه':'⏱️ لحظه اکنون';
  else if(CFG.viewMode==='queueplay')ml=CFG.queueMode==='buy'?'🟢 صف خرید':CFG.queueMode==='sell'?'🔴 صف فروش':'🎯 صف‌ها';
  el('hm-mode-label').textContent=ml;
  try{if(typeof RealServerTime!=='undefined')el('hm-clock').textContent=RealServerTime;else el('hm-clock').textContent=new Date().toLocaleTimeString('fa-IR');}catch(e){}}
function buildCell(d,cr){
  var cell=document.createElement('div');cell.className='hm-cell';cell.dataset.key=d.key;
  var color;
  if(d.queueData&&CFG.colorBy==='queuecolor')color=getQueueColor(d.queueData);
  else color=getColor(d.colorVal,ST.maxVal);
  var g=CFG.gap;
  cell.style.left=(cr.x+g/2)+'px';cell.style.top=(cr.y+g/2)+'px';
  cell.style.width=(cr.w-g)+'px';cell.style.height=(cr.h-g)+'px';
  cell.style.background=color.bg;cell.style.color=color.fg;
  var fit=fitCellContent(d.name,cr.w-g,cr.h-g);
  var html='';
  if(fit.showName)html+='<div class="hm-cell-name" style="font-size:'+fit.fsName+'px;">'+d.name+'</div>';
  if(fit.showPct)html+='<div class="hm-cell-pct" style="font-size:'+fit.fsPct+'px;">'+fmtColorVal(d)+'</div>';
  cell.innerHTML=html;return cell;}

/* ════════════════════════════════════════════════════════════
   بخش ۲۳: Tooltip نماد و صنعت
════════════════════════════════════════════════════════════ */
function buildTooltip(d){
  var sName=sectorName(d.cs);
  var price=d.pl>0?d.pl:(d.py||0);
  var qInfo=d.qInfo||getQueueInfo(d.raw);
  var mc=getMarketCap(d.raw);
  var h='<div style="font-weight:bold;font-size:14px;color:#58a6ff;margin-bottom:6px;">'+d.name+' <span style="font-size:10px;color:#8b949e;">'+d.fullName+'</span></div>';
  h+='<div class="hm-tt-grid">';
  h+='<span class="k">آخرین قیمت:</span><span>'+fmtPrice(d.pl)+' ریال <span style="color:'+(d.plp>=0?C_UP:C_DOWN)+';">('+fmtPct(d.plp)+')</span></span>';
  h+='<span class="k">قیمت پایانی:</span><span>'+fmtPrice(d.pc)+' ریال <span style="color:'+(d.pcp>=0?C_UP:C_DOWN)+';">('+fmtPct(d.pcp)+')</span></span>';
  h+='<span class="k">ارزش معاملات:</span><span>'+fmtMoney(d.tval)+'</span>';
  h+='<span class="k">ارزش بازار:</span><span>'+fmtMoney(mc)+'</span>';
  h+='<span class="k">حجم معاملات:</span><span>'+fmtVol(d.tvol)+'</span>';
  h+='<span class="k">تعداد معاملات:</span><span>'+fmtCount(d.tno)+'</span>';
  h+='<span class="k">صنعت:</span><span>'+sName+'</span></div>';
  if(qInfo.buyQ||qInfo.sellQ){
    var qVal=qInfo.buyQ?qInfo.buyVal:qInfo.sellVal;
    var qSide=qInfo.buyQ?'buy':'sell';
    var pk=getQPeaksCached()[d.key]||{};
    var pkv=qSide==='buy'?(pk.bv||0):(pk.sv||0);
    var mx=Math.max(qVal,pkv,ST.queueMax[d.key+'_'+qSide]||0);
    var pct=mx>0?Math.round(qVal/mx*100):100;
    h+='<div style="margin-top:6px;padding:6px 8px;border-radius:6px;font-size:10px;background:'+(qInfo.buyQ?'rgba(0,191,165,0.15)':'rgba(239,83,80,0.15)')+';">';
    h+='<b>'+(qInfo.buyQ?'🟢 صف خرید':'🔴 صف فروش')+'</b> · '+fmtMoney(qVal)+' · باقی: '+pct+'٪</div>';}
  var ct=(mw.ClientType&&mw.ClientType[d.key])?mw.ClientType[d.key]:null;
  if(ct){
    var bI=parseFloat(ct.Buy_I_Volume)||0,bN=parseFloat(ct.Buy_N_Volume)||0;
    var sI=parseFloat(ct.Sell_I_Volume)||0,sN=parseFloat(ct.Sell_N_Volume)||0;
    var bIv=bI*price,bNv=bN*price,sIv=sI*price,sNv=sN*price;
    var powerI=sIv>0?(bIv/sIv):0;
    var transI=(bI-sI)*price;
    h+='<div style="margin-top:6px;padding-top:6px;border-top:1px solid #30363d;font-size:9px;">';
    h+='<span style="color:'+C_REAL+';">حقیقی:</span> خرید '+fmtMoney(bIv)+' | فروش '+fmtMoney(sIv)+' | قدرت '+powerI.toFixed(2)+'<br>';
    h+='<span style="color:'+C_LEGAL+';">حقوقی:</span> خرید '+fmtMoney(bNv)+' | فروش '+fmtMoney(sNv)+'<br>';
    h+='انتقال: <span style="color:'+(transI>=0?C_REAL:C_LEGAL)+';">'+(transI>=0?'به حقیقی':'به حقوقی')+' '+fmtMoney(Math.abs(transI))+'</span></div>';}
  return h;}
function buildSectorTooltip(cs){
  var o={count:0,up:0,dn:0,eq:0,tval:0,tvol:0,tno:0,bIv:0,bNv:0,sIv:0,sNv:0,bqN:0,sqN:0,bqV:0,sqV:0,sumPlp:0,mcap:0,bestName:'',bestPlp:-999,worstName:'',worstPlp:999};
  var totalMarketTval=0;
  for(var i=0;i<ST.data.length;i++){
    var d=ST.data[i];
    totalMarketTval+=d.tval;
    if(d.cs!==cs)continue;
    o.count++;o.tval+=d.tval;o.tvol+=d.tvol;o.tno+=d.tno;o.sumPlp+=d.plp;
    o.mcap+=getMarketCap(d.raw);
    if(d.plp>0)o.up++;else if(d.plp<0)o.dn++;else o.eq++;
    if(d.plp>o.bestPlp){o.bestPlp=d.plp;o.bestName=d.name;}
    if(d.plp<o.worstPlp){o.worstPlp=d.plp;o.worstName=d.name;}
    var price=d.pl>0?d.pl:d.py;
    if(mw.ClientType&&mw.ClientType[d.key]){var ct=mw.ClientType[d.key];
      o.bIv+=(parseFloat(ct.Buy_I_Volume)||0)*price;
      o.bNv+=(parseFloat(ct.Buy_N_Volume)||0)*price;
      o.sIv+=(parseFloat(ct.Sell_I_Volume)||0)*price;
      o.sNv+=(parseFloat(ct.Sell_N_Volume)||0)*price;}
    var qi=d.qInfo||getQueueInfo(d.raw);
    if(qi.buyQ){o.bqN++;o.bqV+=qi.buyVal;}
    if(qi.sellQ){o.sqN++;o.sqV+=qi.sellVal;}}
  o.avgPlp=o.count>0?(o.sumPlp/o.count):0;
  var name=sectorName(cs);
  var transI=o.bIv-o.sIv;
  var realTotal=o.bIv+o.sIv,legalTotal=o.bNv+o.sNv;
  var all=realTotal+legalTotal;
  var pctReal=all>0?(realTotal/all*100):50;
  var shareOfMarket=totalMarketTval>0?(o.tval/totalMarketTval*100):0;
  var h='<div style="font-weight:bold;font-size:13px;color:#58a6ff;margin-bottom:6px;">🏭 '+name+'</div>';
  h+='<div class="hm-tt-grid">';
  h+='<span class="k">نمادها:</span><span>'+o.count+' (<span style="color:'+C_UP+';">⬆'+o.up+'</span> <span style="color:'+C_DOWN+';">⬇'+o.dn+'</span> ⬌'+o.eq+')</span>';
  h+='<span class="k">میانگین تغییر:</span><span style="color:'+(o.avgPlp>=0?C_UP:C_DOWN)+';">'+fmtPct(o.avgPlp)+'</span>';
  h+='<span class="k">ارزش معاملات:</span><span>'+fmtMoney(o.tval)+' ('+shareOfMarket.toFixed(2)+'٪ بازار)</span>';
  h+='<span class="k">ارزش بازار صنعت:</span><span>'+fmtMoney(o.mcap)+'</span>';
  h+='<span class="k">حجم معاملات:</span><span>'+fmtVol(o.tvol)+'</span>';
  h+='<span class="k">تعداد معاملات:</span><span>'+fmtCount(o.tno)+'</span>';
  h+='<span class="k">پیشرو:</span><span style="color:'+C_UP+';">'+o.bestName+' ('+fmtPct(o.bestPlp)+')</span>';
  h+='<span class="k">عقب‌مانده:</span><span style="color:'+C_DOWN+';">'+o.worstName+' ('+fmtPct(o.worstPlp)+')</span>';
  h+='</div>';
  h+='<div style="margin-top:6px;padding-top:6px;border-top:1px solid #30363d;font-size:9px;">';
  h+='<span style="color:'+C_REAL+';">حقیقی:</span> خرید '+fmtMoney(o.bIv)+' | فروش '+fmtMoney(o.sIv)+'<br>';
  h+='<span style="color:'+C_LEGAL+';">حقوقی:</span> خرید '+fmtMoney(o.bNv)+' | فروش '+fmtMoney(o.sNv)+'<br>';
  h+='سهم حقیقی: '+Math.round(pctReal)+'٪ | انتقال: <span style="color:'+(transI>=0?C_REAL:C_LEGAL)+';">'+(transI>=0?'به حقیقی':'به حقوقی')+' '+fmtMoney(Math.abs(transI))+'</span>';
  h+='</div>';
  h+='<div style="margin-top:4px;font-size:9px;">'+shareBar(pctReal,C_REAL,C_LEGAL)+'</div>';
  if(o.bqN>0||o.sqN>0){
    h+='<div style="margin-top:6px;font-size:9px;">';
    if(o.bqN>0)h+='<span style="color:'+C_QB+';">🟢 صف خرید: '+o.bqN+' نماد ('+fmtMoney(o.bqV)+')</span><br>';
    if(o.sqN>0)h+='<span style="color:'+C_QS+';">🔴 صف فروش: '+o.sqN+' نماد ('+fmtMoney(o.sqV)+')</span>';
    h+='</div>';}
  h+='<div style="margin-top:6px;font-size:8px;color:#8b949e;">🔍 کلیک برای زوم به این صنعت</div>';
  return h;}

/* ═══ Tooltip یکپارچه — اصلاح‌شده برای فول‌اسکرین ═══ */
function bindUnifiedTooltip(wrap){
  var tt=el('tse-hm-tooltip');var lastKey=null;
  wrap.addEventListener('mousemove',function(e){
    var cell=closestByClass(e.target,'hm-cell');
    if(cell){var key=cell.dataset.key;
      if(key!==lastKey){var d=findDataByKey(key);
        if(d){tt.innerHTML=buildTooltip(d);tt.style.display='block';lastKey=key;}}
      positionTooltipInWrap(e);return;}
    var lab=closestByClass(e.target,'hm-sector-label');
    if(lab){var cs=lab.dataset.cs;var secKey='sec_'+cs;
      if(secKey!==lastKey){tt.innerHTML=buildSectorTooltip(cs);tt.style.display='block';lastKey=secKey;}
      positionTooltipInWrap(e);return;}
    var ttEl=e.target.closest?e.target.closest('[data-tt]'):null;
    if(ttEl){var raw=ttEl.getAttribute('data-tt');var rawKey='tt_'+raw.substring(0,60);
      if(rawKey!==lastKey){try{raw=decodeURIComponent(raw);}catch(err){}
        tt.innerHTML='<div class="hm-info-tip">'+raw+'</div>';tt.style.display='block';lastKey=rawKey;}
      positionTooltipInWrap(e);return;}
    tt.style.display='none';lastKey=null;});
  wrap.addEventListener('mouseleave',function(){
    tt.style.display='none';lastKey=null;});}

/* موقعیت‌یابی tooltip — اصلاح‌شده برای فول‌اسکرین
   چون tooltip داخل wrap است، مختصات باید نسبت به wrap محاسبه شود */
function positionTooltipInWrap(e){
  var tt=el('tse-hm-tooltip');if(!tt)return;
  var wrap=el('tse-hm-wrap');if(!wrap)return;
  var wr=wrap.getBoundingClientRect();
  var x=e.clientX-wr.left+15;
  var y=e.clientY-wr.top+15;
  var ttW=tt.offsetWidth||300;
  var ttH=tt.offsetHeight||200;
  if(x+ttW>wr.width-10)x=e.clientX-wr.left-ttW-15;
  if(y+ttH>wr.height-10)y=e.clientY-wr.top-ttH-15;
  tt.style.left=Math.max(5,x)+'px';
  tt.style.top=Math.max(5,y)+'px';}
function findDataByKey(key){
  for(var i=0;i<ST.data.length;i++){if(ST.data[i].key===key)return ST.data[i];}
  return null;}
function bindMapEvents(mapEl){
  mapEl.addEventListener('click',function(e){
    var lab=closestByClass(e.target,'hm-sector-label');
    if(lab){ST.sectorZoom=lab.dataset.cs;el('tse-hm-tooltip').style.display='none';render();return;}
    var cell=closestByClass(e.target,'hm-cell');
    if(!cell)return;
    try{window.open('http://www.tsetmc.com/Loader.aspx?ParTree=151311&i='+cell.dataset.key,'_blank');}catch(err){}});}

/* ════════════════════════════════════════════════════════════
   بخش ۲۴: ۶ ستون صف
════════════════════════════════════════════════════════════ */
function buildGaugeBox(o){
  var tt='<b>'+o.title+'</b><br><b>حداکثر:</b> '+fmtMoney(o.max)+'<br><b>فعلی:</b> '+fmtMoney(o.cur)+' ('+o.pct+'٪)';
  return '<div style="text-align:center;min-width:100px;" '+ttAttr(tt)+'>'+
    '<div style="font-size:8px;color:'+o.color+';">'+o.title+'</div>'+
    (o.name?'<div style="font-size:11px;font-weight:bold;color:#e6edf3;">'+o.name+'</div>':'')+
    '<div style="font-size:9px;color:'+o.color+';">حداکثر: '+fmtMoney(o.max)+'</div>'+
    '<div style="font-size:9px;color:#c9d1d9;">فعلی: '+fmtMoney(o.cur)+'</div>'+
    '<div style="width:44px;height:60px;border:2px solid '+o.color+';border-radius:8px;margin:3px auto;position:relative;overflow:hidden;background:'+o.color+'11;">'+
      '<div style="position:absolute;bottom:0;width:100%;height:'+o.pct+'%;background:'+o.color+';transition:height 0.5s;"></div></div>'+
    '<div style="font-size:9px;color:#e6edf3;">'+o.pct+'٪</div></div>';}
function buildWeightedGaugeBox(o){
  var tt='<b>'+o.title+'</b><br>میانگین درصد باقی‌مانده<br>تعداد: '+o.count+' نماد';
  return '<div style="text-align:center;min-width:100px;" '+ttAttr(tt)+'>'+
    '<div style="font-size:8px;color:'+o.color+';">'+o.title+'</div>'+
    '<div style="font-size:9px;color:#c9d1d9;">'+o.count+' نماد</div>'+
    '<div style="font-size:14px;font-weight:bold;color:'+o.color+';">'+o.pct+'٪</div>'+
    '<div style="font-size:8px;color:#8b949e;">هم‌وزن '+o.sideLabel+'</div>'+
    '<div style="width:44px;height:60px;border:2px solid '+o.color+';border-radius:8px;margin:3px auto;position:relative;overflow:hidden;background:'+o.color+'11;">'+
      '<div style="position:absolute;bottom:0;width:100%;height:'+o.pct+'%;background:'+o.color+';transition:height 0.5s;"></div></div>'+
    '<div style="font-size:8px;color:#8b949e;">باقی مانده</div></div>';}
function renderQueueGauges(){
  var container=el('hm-queue-gauges');if(!container)return;
  var data=collectQueueData();
  var totalBuyQ=0,totalSellQ=0,buyPcts=[],sellPcts=[];
  for(var i=0;i<data.buy.length;i++){totalBuyQ+=data.buy[i].val;buyPcts.push(data.buy[i].remain);}
  for(var j=0;j<data.sell.length;j++){totalSellQ+=data.sell[j].val;sellPcts.push(data.sell[j].remain);}
  var weightedBuy=buyPcts.length>0?Math.round(buyPcts.reduce(function(a,b){return a+b;},0)/buyPcts.length):100;
  var weightedSell=sellPcts.length>0?Math.round(sellPcts.reduce(function(a,b){return a+b;},0)/sellPcts.length):100;
  var peaks=getQPeaksCached();
  var sumPeakBuy=0,sumPeakSell=0;
  for(var kp in peaks){if(peaks.hasOwnProperty(kp)){
    if(peaks[kp].bv)sumPeakBuy+=peaks[kp].bv;
    if(peaks[kp].sv)sumPeakSell+=peaks[kp].sv;}}
  sumPeakBuy=Math.max(sumPeakBuy,totalBuyQ);
  sumPeakSell=Math.max(sumPeakSell,totalSellQ);
  var buyPct=sumPeakBuy>0?Math.min(100,Math.round(totalBuyQ/sumPeakBuy*100)):100;
  var sellPct=sumPeakSell>0?Math.min(100,Math.round(totalSellQ/sumPeakSell*100)):100;
  checkWeightedAlert(buyPct,weightedBuy);
  var buySorted=data.buy.slice();buySorted.sort(function(a,b){return b.val-a.val;});
  var sellSorted=data.sell.slice();sellSorted.sort(function(a,b){return b.val-a.val;});
  var topBuy=buySorted[0]||{name:'-',val:0,peak:0};
  var topSell=sellSorted[0]||{name:'-',val:0,peak:0};
  var topBuyPct=topBuy.peak>0?Math.min(100,Math.round(topBuy.val/topBuy.peak*100)):100;
  var topSellPct=topSell.peak>0?Math.min(100,Math.round(topSell.val/topSell.peak*100)):100;
  var html='';
  html+=buildGaugeBox({title:'حداکثر صف خرید کل',color:C_QB,max:sumPeakBuy,cur:totalBuyQ,pct:buyPct});
  html+=buildGaugeBox({title:'حداکثر صف فروش کل',color:C_QS,max:sumPeakSell,cur:totalSellQ,pct:sellPct});
  html+=buildGaugeBox({title:'🏆 رکورددار خرید',color:C_QB,name:topBuy.name,max:topBuy.peak,cur:topBuy.val,pct:topBuyPct});
  html+=buildGaugeBox({title:'🏆 رکورددار فروش',color:C_QS,name:topSell.name,max:topSell.peak,cur:topSell.val,pct:topSellPct});
  html+=buildWeightedGaugeBox({title:'⚖️ هم‌وزن خرید',color:C_QB,pct:weightedBuy,count:buyPcts.length,side:'buy',sideLabel:'صف خرید'});
  html+=buildWeightedGaugeBox({title:'⚖️ هم‌وزن فروش',color:C_QS,pct:weightedSell,count:sellPcts.length,side:'sell',sideLabel:'صف فروش'});
  container.innerHTML=html;}

/* ════════════════════════════════════════════════════════════
   بخش ۲۵: نمودارها
════════════════════════════════════════════════════════════ */
function renderValueTab(){renderIntradayChart();render30DayChart();renderQueueGauges();renderMarketCapChart();}
function setupCanvas(id){
  var c=el(id);if(!c)return null;
  var wrap=c.parentElement;
  var w=Math.floor(wrap.clientWidth),h=Math.floor(wrap.clientHeight);
  if(w<50||h<50)return null;
  if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
  return{c:c,ctx:c.getContext('2d'),w:w,h:h};}
function buildIntradaySeries(){
  var buckets=getIntradayData();
  var live=computeTvalTotal();
  var liveMC=computeMarketCapTotal();
  var now=new Date();
  var nowMin=now.getHours()*60+now.getMinutes();
  var pts=[];
  var hasNow=false;
  for(var i=0;i<buckets.length;i++){
    if(buckets[i].m<=nowMin){pts.push({m:buckets[i].m,t:buckets[i].t,r:buckets[i].r,l:buckets[i].l,mv:buckets[i].mv||liveMC});
      if(buckets[i].m===nowMin)hasNow=true;}}
  if(!hasNow&&live>0)pts.push({m:nowMin,t:live,r:50,l:50,mv:liveMC});
  if(pts.length===0)return[];
  pts.sort(function(a,b){return a.m-b.m;});
  var result=[];
  for(var j=0;j<pts.length;j++){
    result.push(pts[j]);
    if(j<pts.length-1){
      var gap=pts[j+1].m-pts[j].m;
      if(gap>2){
        for(var gm=pts[j].m+1;gm<pts[j+1].m;gm++){
          var frac=(gm-pts[j].m)/gap;
          result.push({m:gm,t:pts[j].t+(pts[j+1].t-pts[j].t)*frac,
            r:pts[j].r+(pts[j+1].r-pts[j].r)*frac,
            l:pts[j].l+(pts[j+1].l-pts[j].l)*frac,
            mv:pts[j].mv+(pts[j+1].mv-pts[j].mv)*frac,interp:true});}}}}
  return result;}
function renderIntradayChart(){
  var setup=setupCanvas('hm-cv-intraday');if(!setup)return;
  var ctx=setup.ctx,w=setup.w,h=setup.h;
  ctx.clearRect(0,0,w,h);ST.intraPts=[];
  var series=buildIntradaySeries();
  if(series.length===0){
    ctx.fillStyle='#8b949e';ctx.font='11px Tahoma';ctx.textAlign='center';
    ctx.fillText('داده‌ای در دسترس نیست',w/2,h/2);ctx.textAlign='left';return;}
  var isPercent=CFG.intradayMode==='percent';
  var liveMC=computeMarketCapTotal();
  var padL=65,padR=15,padT=20,padB=25;
  var cw=w-padL-padR,ch=h-padT-padB;
  var vals=[];
  for(var p0=0;p0<series.length;p0++){
    if(isPercent){
      var mv0=series[p0].mv||liveMC;
      vals.push(mv0>0?(series[p0].t/mv0)*100:0);}
    else vals.push(series[p0].t);}
  var dataMax=0;
  for(var v0=0;v0<vals.length;v0++){if(vals[v0]>dataMax)dataMax=vals[v0];}
  var maxVal;
  if(isPercent){maxVal=Math.max(1,dataMax*1.2);}
  else{
    var avg30=get30DayAvg();
    maxVal=5e14;
    if(dataMax>0){maxVal=dataMax*1.25;if(avg30&&avg30>maxVal)maxVal=avg30*1.1;}
    else if(avg30&&avg30>0)maxVal=avg30*1.1;}
  var useLog=isPercent&&maxVal<=2;
  function scaleY(val){
    var clamped=Math.max(0,Math.min(val,maxVal));
    if(useLog){
      var logMax=Math.log(1+maxVal);
      var logVal=Math.log(1+clamped);
      return padT+ch-(ch*(logVal/logMax));}
    return padT+ch-(ch*(clamped/maxVal));}
  ctx.font='9px Tahoma';
  if(isPercent){
    var step;
    if(maxVal<=0.01)step=0.002;
    else if(maxVal<=0.1)step=0.02;
    else if(maxVal<=1)step=0.1;
    else if(maxVal<=5)step=0.5;
    else step=1;
    var steps=Math.floor(maxVal/step);
    if(steps>10)step=maxVal/5;
    for(var gi=0;gi<=Math.floor(maxVal/step);gi++){
      var val=gi*step;
      var gy=scaleY(val);
      ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;
      ctx.beginPath();ctx.moveTo(padL,gy);ctx.lineTo(w-padR,gy);ctx.stroke();
      ctx.textAlign='right';
      ctx.fillText(val.toFixed(step<0.1?3:(step<1?2:1))+'٪',padL-5,gy+3);}}
  else{
    for(var gi2=0;gi2<=5;gi2++){
      var gy2=padT+ch-(ch*gi2/5);
      ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;
      ctx.beginPath();ctx.moveTo(padL,gy2);ctx.lineTo(w-padR,gy2);ctx.stroke();
      ctx.textAlign='right';ctx.fillText(fmtBT(maxVal*gi2/5),padL-5,gy2+3);}}
  for(var hr=9;hr<=15;hr++){
    var gx=padL+cw*((hr*60-540)/360);
    ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;
    ctx.beginPath();ctx.moveTo(gx,padT);ctx.lineTo(gx,padT+ch);ctx.stroke();
    ctx.textAlign='center';ctx.fillText(hr+':00',gx,h-5);}
  ctx.textAlign='left';
  var x1230=padL+cw*((750-540)/360);
  ctx.strokeStyle='rgba(255,150,180,0.3)';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);
  ctx.beginPath();ctx.moveTo(padL,padT+ch);ctx.lineTo(x1230,padT);ctx.stroke();ctx.setLineDash([]);
  function minuteToX(m){return padL+cw*((m-540)/360);}
  function getVal(p){
    if(isPercent){var mv=p.mv||liveMC;return mv>0?(p.t/mv)*100:0;}
    return p.t;}
  if(!isPercent){
    function drawSeries(getter,color,lw){
      ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.beginPath();
      var started=false;
      for(var p=0;p<series.length;p++){
        var x=minuteToX(series[p].m);
        var y=scaleY(getter(series[p]));
        if(!started){ctx.moveTo(x,y);started=true;}else ctx.lineTo(x,y);}
      ctx.stroke();}
    drawSeries(function(p){return p.t*(p.r/100);},C_REAL_FAINT,1.5);
    drawSeries(function(p){return p.t*(p.l/100);},C_LEGAL_FAINT,1.5);}
  ctx.strokeStyle='#ffffff';ctx.lineWidth=2.5;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();
  var started=false;
  for(var p2=0;p2<series.length;p2++){
    var x2=minuteToX(series[p2].m);
    var y2=scaleY(getVal(series[p2]));
    if(!started){ctx.moveTo(x2,y2);started=true;}
    else ctx.lineTo(x2,y2);}
  ctx.stroke();
  if(series.length>0){
    var lastPt=series[series.length-1];
    var lastX=minuteToX(lastPt.m);
    var lastY=scaleY(getVal(lastPt));
    ctx.fillStyle='#ffffff';
    ctx.shadowColor='rgba(255,255,255,0.6)';ctx.shadowBlur=8;
    ctx.beginPath();ctx.arc(lastX,lastY,4.5,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;}
  ST.intraPts=series.map(function(p){return{x:minuteToX(p.m),t:p.t,r:p.t*(p.r/100),l:p.t*(p.l/100),
    pct:getVal(p),time:(Math.floor(p.m/60)<10?'0':'')+Math.floor(p.m/60)+':'+(p.m%60<10?'0':'')+(p.m%60)};});
  if(ST.intraHover!==null&&ST.intraPts.length>0){
    var best=null,bd=1e9;
    for(var b=0;b<ST.intraPts.length;b++){
      var dd=Math.abs(ST.intraPts[b].x-ST.intraHover);if(dd<bd){bd=dd;best=ST.intraPts[b];}}
    if(best){
      ctx.strokeStyle='rgba(255,255,255,0.3)';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(best.x,padT);ctx.lineTo(best.x,padT+ch);ctx.stroke();
      var yT=scaleY(best.pct);
      ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(best.x,yT,4,0,Math.PI*2);ctx.fill();
      var boxW=170,boxH=72;var bx=best.x+10;
      if(bx+boxW>w-padR)bx=best.x-boxW-10;
      if(bx<padL)bx=padL+5;var by=padT+5;
      ctx.fillStyle='rgba(13,17,23,0.94)';ctx.strokeStyle='#444c56';ctx.lineWidth=1;
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(bx,by,boxW,boxH,6);else ctx.rect(bx,by,boxW,boxH);
      ctx.fill();ctx.stroke();
      ctx.textAlign='right';ctx.font='bold 10px Tahoma';
      ctx.fillStyle='#ffffff';ctx.fillText('🕐 '+best.time,bx+boxW-8,by+16);
      ctx.fillText('کل: '+fmtMoney(best.t),bx+boxW-8,by+32);
      ctx.fillStyle=C_REAL;ctx.fillText('حقیقی: '+fmtMoney(best.r),bx+boxW-8,by+48);
      ctx.fillStyle=C_LEGAL;ctx.fillText('حقوقی: '+fmtMoney(best.l),bx+boxW-8,by+64);
      ctx.textAlign='left';}}}
function render30DayChart(){
  var setup=setupCanvas('hm-cv-30day');if(!setup)return;
  var ctx=setup.ctx,w=setup.w,h=setup.h;ctx.clearRect(0,0,w,h);
  var daily=storageGetDaily();var keys=Object.keys(daily).sort();
  if(keys.length===0){ctx.fillStyle='#8b949e';ctx.font='12px Tahoma';ctx.textAlign='center';ctx.fillText('داده‌ای ذخیره نشده',w/2,h/2);ctx.textAlign='right';return;}
  var padL=55,padR=10,padT=10,padB=45;
  var cw=w-padL-padR,ch=h-padT-padB;
  var maxVal=0;for(var i=0;i<keys.length;i++){if(daily[keys[i]].t>maxVal)maxVal=daily[keys[i]].t;}
  maxVal*=1.1;if(maxVal<=0)maxVal=1;
  var barW=Math.max(4,Math.min(22,cw/keys.length-3));
  ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;ctx.font='9px Tahoma';ctx.fillStyle='#8b949e';
  for(var i3=0;i3<=4;i3++){var y=padT+ch-(ch*i3/4);ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(fmtBT(maxVal*i3/4),padL-5,y+3);}
  for(var i2=0;i2<keys.length;i2++){
    var k=keys[i2];var d=daily[k];
    var x=padL+(cw*(i2+0.5)/keys.length)-(barW/2);
    var totalH=ch*(d.t/maxVal);var realH=totalH*(d.real/100);var legalH=totalH*(d.legal/100);
    if(d.real>=d.legal){ctx.fillStyle=C_REAL_SOFT;ctx.fillRect(x,padT+ch-realH,barW,realH);ctx.fillStyle=C_LEGAL_SOFT;ctx.fillRect(x,padT+ch-totalH,barW,legalH);}
    else{ctx.fillStyle=C_LEGAL_SOFT;ctx.fillRect(x,padT+ch-legalH,barW,legalH);ctx.fillStyle=C_REAL_SOFT;ctx.fillRect(x,padT+ch-totalH,barW,realH);}
    var j=parseJKey(k);
    if(j){ctx.save();ctx.translate(x+barW/2,h-5);ctx.rotate(-Math.PI/4);ctx.fillStyle='#8b949e';ctx.font='8px Tahoma';ctx.textAlign='right';ctx.fillText(j[2]+' '+jMonthName(j[1]),0,0);ctx.restore();}}}
function renderMarketCapChart(){
  var setup=setupCanvas('hm-cv-marketcap');if(!setup)return;
  var ctx=setup.ctx,w=setup.w,h=setup.h;ctx.clearRect(0,0,w,h);
  var liveMC=computeMarketCapTotal();
  var liveTval=computeTvalTotal();
  var usdEl=el('hm-usd-rate');
  if(usdEl&&usdEl.value)ST.usdRate=parseInt(usdEl.value)||DEFAULT_USD_RATE;
  var mcapUsdEl=el('hm-mcap-usd');
  if(mcapUsdEl&&liveMC>0)mcapUsdEl.textContent='معادل دلاری: '+fmtUSD(liveMC);
  var tvalUsdEl=el('hm-tval-usd');
  if(tvalUsdEl&&liveTval>0)tvalUsdEl.textContent='ارزش معاملات: '+fmtUSD(liveTval);
  var turnoverEl=el('hm-turnover');
  if(turnoverEl&&liveMC>0&&liveTval>0){
    var turnover=(liveTval/liveMC)*100;
    turnoverEl.textContent='نسبت ارزش معاملات به مارکت‌کپ: '+fmtPct2(turnover);}
  else if(turnoverEl)turnoverEl.textContent='';
  var daily=storageGetDaily();var keys=Object.keys(daily).sort();
  var allPoints=[];
  for(var i=0;i<keys.length;i++){
    if(daily[keys[i]].mv>0)allPoints.push({label:jShortStr(parseJKey(keys[i])),val:daily[keys[i]].mv});}
  var buckets=getIntradayData();
  for(var b=0;b<buckets.length;b++){
    if(buckets[b].mv>0)allPoints.push({label:'امروز '+Math.floor(buckets[b].m/60)+':'+(buckets[b].m%60<10?'0':'')+(buckets[b].m%60),val:buckets[b].mv});}
  if(liveMC>0)allPoints.push({label:'الان',val:liveMC});
  if(allPoints.length===0){
    ctx.fillStyle='#8b949e';ctx.font='11px Tahoma';ctx.textAlign='center';
    ctx.fillText('داده‌ای نیست',w/2,h/2);ctx.textAlign='right';return;}
  if(allPoints.length===1){
    ctx.fillStyle='#e6edf3';ctx.font='bold 12px Tahoma';ctx.textAlign='center';
    ctx.fillText('مارکت‌کپ کل: '+fmtMoney(liveMC),w/2,h/2-10);
    ctx.fillStyle='#e3b341';
    ctx.fillText('معادل دلاری: '+fmtUSD(liveMC),w/2,h/2+10);
    ctx.textAlign='right';return;}
  var padL=60,padR=10,padT=10,padB=22;
  var cw=w-padL-padR,ch=h-padT-padB;
  var maxVal=0,minVal=Infinity;
  for(var i3=0;i3<allPoints.length;i3++){if(allPoints[i3].val>maxVal)maxVal=allPoints[i3].val;if(allPoints[i3].val<minVal)minVal=allPoints[i3].val;}
  var range=maxVal-minVal;if(range<=0)range=maxVal*0.1;
  maxVal+=range*0.1;minVal-=range*0.1;
  ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;ctx.font='9px Tahoma';ctx.fillStyle='#8b949e';
  for(var i4=0;i4<=4;i4++){var y=padT+ch-(ch*i4/4);ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(fmtBT(minVal+(maxVal-minVal)*i4/4),padL-5,y+3);}
  ctx.strokeStyle='#58a6ff';ctx.lineWidth=2;ctx.beginPath();
  for(var i5=0;i5<allPoints.length;i5++){
    var x=padL+cw*(i5/(allPoints.length-1));
    var y2=padT+ch-(ch*((allPoints[i5].val-minVal)/(maxVal-minVal)));
    if(i5===0)ctx.moveTo(x,y2);else ctx.lineTo(x,y2);}
  ctx.stroke();
  var lastP=allPoints[allPoints.length-1];
  var lx=padL+cw;
  var ly=padT+ch-(ch*((lastP.val-minVal)/(maxVal-minVal)));
  ctx.fillStyle='#58a6ff';ctx.beginPath();ctx.arc(lx,ly,4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#58a6ff';ctx.font='bold 9px Tahoma';ctx.textAlign='right';
  ctx.fillText(fmtMoney(lastP.val),lx-5,ly-8);
  ctx.textAlign='right';}

/* ════════════════════════════════════════════════════════════
   بخش ۲۶: تب‌ها
════════════════════════════════════════════════════════════ */
function switchTab(tab){
  ST.activeTab=tab;
  var views=['tse-hm-mapview','tse-hm-valueview','tse-hm-watchview','tse-hm-qwatchview','tse-hm-tvview'];
  var tabs=['hm-tab-map','hm-tab-value','hm-tab-watch','hm-tab-qwatch','hm-tab-tv'];
  var toolbar=el('tse-hm-toolbar');
  for(var i=0;i<views.length;i++){
    var v=el(views[i]);if(v)v.style.display='none';
    var t=el(tabs[i]);if(t)t.classList.remove('hm-tab-active');}
  var idx=tab==='map'?0:tab==='value'?1:tab==='watch'?2:tab==='qwatch'?3:4;
  var activeView=el(views[idx]);if(activeView)activeView.style.display='flex';
  var activeTab=el(tabs[idx]);if(activeTab)activeTab.classList.add('hm-tab-active');
  toolbar.style.display=(tab==='map')?'flex':'none';
  if(tab==='map')render();
  else if(tab==='value')setTimeout(renderValueTab,60);
  else if(tab==='watch'){updateWatchCount();setTimeout(renderWatchTab,60);}
  else if(tab==='qwatch')setTimeout(function(){renderQWatchTab(true);},60);
  else if(tab==='tv')setTimeout(function(){renderTVTab(true);},60);
  saveUserPrefs();}
function toggleMinimize(wrap){
  ST.minimized=!ST.minimized;
  if(ST.minimized){
    var views=['tse-hm-mapview','tse-hm-valueview','tse-hm-watchview','tse-hm-qwatchview','tse-hm-tvview'];
    for(var i=0;i<views.length;i++){var v=el(views[i]);if(v)v.style.display='none';}
    el('tse-hm-toolbar').style.display='none';
    wrap.style.width='320px';wrap.style.height='auto';el('hm-btn-minimize').textContent='□';}
  else{switchTab(ST.activeTab);
    wrap.style.width='';wrap.style.height='';el('hm-btn-minimize').textContent='─';}}
function toggleFullscreen(){
  var wrap=el('tse-hm-wrap');
  var fsEl=document.fullscreenElement||document.webkitFullscreenElement;
  if(!fsEl){if(wrap.requestFullscreen)wrap.requestFullscreen();else if(wrap.webkitRequestFullscreen)wrap.webkitRequestFullscreen();}
  else{if(document.exitFullscreen)document.exitFullscreen();else if(document.webkitExitFullscreen)document.webkitExitFullscreen();}}
function onFullscreenChange(){
  ST.fullscreen=!!(document.fullscreenElement||document.webkitFullscreenElement);
  el('hm-btn-fullscreen').textContent=ST.fullscreen?'🗗':'⛶';
  setTimeout(function(){switchTab(ST.activeTab);},150);}

/* ════════════════════════════════════════════════════════════
   بخش ۲۷: رویدادها
════════════════════════════════════════════════════════════ */
function bindWatchSearch(){
  var inp=el('hm-watch-search');var res=el('hm-watch-results');
  if(!inp||!res)return;
  inp.addEventListener('input',function(){
    var q=this.value.trim();
    if(q.length<1){res.style.display='none';return;}
    var keys=Object.keys(mw.AllRows);var matches=[];
    for(var i=0;i<keys.length;i++){
      var key=keys[i];
      if(!isSymbolVisible(key))continue;
      var r=mw.AllRows[key];
      var name=(r.l18||'')+' '+(r.l30||'');
      if(name.indexOf(q)!==-1)matches.push({key:key,name:r.l18||'',full:r.l30||''});}
    if(matches.length===0){res.style.display='none';return;}
    var html='';
    for(var m=0;m<matches.length;m++){
      html+='<div class="hm-watch-result" data-watch-add="'+matches[m].key+'"><b>'+matches[m].name+'</b> <span style="color:#8b949e;">'+matches[m].full+'</span></div>';}
    res.innerHTML=html;res.style.display='block';});}
function closeAllDropdowns(){
  var dds=document.querySelectorAll('.hm-dd.open');
  for(var i=0;i<dds.length;i++)dds[i].classList.remove('open');}
function bindAllEvents(wrap){
  bindMapEvents(el('tse-hm-map'));
  bindUnifiedTooltip(wrap);
  bindWatchSearch();
  var watchResultsEl=el('hm-watch-results');
  if(watchResultsEl){
    watchResultsEl.addEventListener('click',function(e){
      var item=closestByClass(e.target,'hm-watch-result');
      if(item){
        addWatchSymbol(item.getAttribute('data-watch-add'));
        el('hm-watch-results').style.display='none';
        el('hm-watch-search').value='';}});}
  el('hm-btn-close').addEventListener('click',function(){destroy();});
  el('hm-btn-minimize').addEventListener('click',function(){toggleMinimize(wrap);});
  el('hm-btn-fullscreen').addEventListener('click',toggleFullscreen);
  el('hm-btn-snapshot').addEventListener('click',toggleSnapshot);
  el('hm-btn-snap60').addEventListener('click',toggleSnapshot60);
  el('hm-btn-q-all').addEventListener('click',function(){setQueueMode('all');});
  el('hm-btn-q-buy').addEventListener('click',function(){setQueueMode('buy');});
  el('hm-btn-q-sell').addEventListener('click',function(){setQueueMode('sell');});
  el('hm-tab-map').addEventListener('click',function(){switchTab('map');});
  el('hm-tab-value').addEventListener('click',function(){switchTab('value');});
  el('hm-tab-watch').addEventListener('click',function(){switchTab('watch');});
  el('hm-tab-qwatch').addEventListener('click',function(){switchTab('qwatch');});
  el('hm-tab-tv').addEventListener('click',function(){switchTab('tv');});
  el('hm-btn-qwatch-reset').addEventListener('click',resetSessionExcluded);
  var qwBtns=document.querySelectorAll('[data-qw-mode]');
  for(var q1=0;q1<qwBtns.length;q1++)qwBtns[q1].addEventListener('click',function(){setQWatchMode(this.getAttribute('data-qw-mode'));});
  var ddMarket=el('hm-dd-market');
  if(ddMarket)ddMarket.querySelector('.hm-dd-btn').addEventListener('click',function(e){
    e.stopPropagation();
    var wasOpen=ddMarket.classList.contains('open');
    closeAllDropdowns();
    if(!wasOpen)ddMarket.classList.add('open');});
  var ddGroup=el('hm-dd-group');
  if(ddGroup)ddGroup.querySelector('.hm-dd-btn').addEventListener('click',function(e){
    e.stopPropagation();
    var wasOpen=ddGroup.classList.contains('open');
    closeAllDropdowns();
    if(!wasOpen)ddGroup.classList.add('open');});
  document.addEventListener('click',function(e){
    if(!closestByClass(e.target,'hm-dd'))closeAllDropdowns();});
  var siteFilterCbs=document.querySelectorAll('[data-site-filter]');
  for(var sf=0;sf<siteFilterCbs.length;sf++){
    siteFilterCbs[sf].addEventListener('change',function(){
      var short=this.getAttribute('data-site-filter');
      ST.siteFilterState[short]=this.checked;
      applySiteFilters();
      saveUserPrefs();
      setTimeout(function(){render();},500);});}
  var groupRadios=document.querySelectorAll('input[name="hm-groupmode"]');
  for(var gr=0;gr<groupRadios.length;gr++)groupRadios[gr].addEventListener('change',function(){CFG.groupMode=this.value;saveUserPrefs();render();});
  var ssCb=el('hm-sort-size');if(ssCb)ssCb.addEventListener('change',function(){CFG.sortBySize=this.checked;saveUserPrefs();render();});
  var scCb=el('hm-sort-color');if(scCb)scCb.addEventListener('change',function(){CFG.sortByColor=this.checked;saveUserPrefs();render();});
  var intraRadios=document.querySelectorAll('input[name="hm-intraday-mode"]');
  for(var ir=0;ir<intraRadios.length;ir++)intraRadios[ir].addEventListener('change',function(){CFG.intradayMode=this.value;saveUserPrefs();renderIntradayChart();});
  el('hm-btn-settings').addEventListener('click',function(){
    var sp=el('tse-hm-settings');
    var show=sp.style.display==='none'||sp.style.display==='';
    sp.style.display=show?'block':'none';
    if(show){var wr=wrap.getBoundingClientRect();
      sp.style.left=Math.max(10,wr.right-390)+'px';
      sp.style.top=Math.min(window.innerHeight-500,Math.max(10,wr.top+40))+'px';
      renderHiddenList();syncNotifUI();}});
  el('hm-set-close').addEventListener('click',function(){el('tse-hm-settings').style.display='none';});
  el('hm-hide-sector-btn').addEventListener('click',function(){
    var code=el('hm-hide-sector-input').value.trim();
    if(code&&ST.hiddenSectors.indexOf(code)===-1){
      ST.hiddenSectors.push(code);saveHiddenSectors();saveUserPrefs();renderHiddenList();render();}
    el('hm-hide-sector-input').value='';});
  el('hm-hidden-list').addEventListener('click',function(e){
    var code=e.target.getAttribute('data-remove-sector');
    if(code){var idx=ST.hiddenSectors.indexOf(code);
      if(idx!==-1)ST.hiddenSectors.splice(idx,1);
      saveHiddenSectors();saveUserPrefs();renderHiddenList();render();}});
  el('hm-ns-enabled').addEventListener('change',function(){ST.notifSettings.enabled=this.checked;saveNotifSettings();saveUserPrefs();});
  el('hm-ns-sound').addEventListener('change',function(){ST.notifSettings.sound=this.checked;saveNotifSettings();saveUserPrefs();});
  el('hm-ns-soundtype').addEventListener('change',function(){ST.notifSettings.soundType=this.value;saveNotifSettings();saveUserPrefs();});
  el('hm-ns-browser').addEventListener('change',function(){ST.notifSettings.browserNotif=this.checked;saveNotifSettings();saveUserPrefs();});
  el('hm-ns-queue').addEventListener('change',function(){ST.notifSettings.queueAlerts=this.checked;saveNotifSettings();saveUserPrefs();});
  el('hm-ns-badge-threshold').addEventListener('change',function(){
    var v=parseInt(this.value);if(v>=20&&v<=90)ST.notifSettings.badgeThreshold=v;
    saveNotifSettings();saveUserPrefs();});
  el('hm-ns-test').addEventListener('click',function(){playSound(ST.notifSettings.soundType);});
  el('hm-btn-symbol-list').addEventListener('click',openSymbolListModal);
  el('hm-modal-close').addEventListener('click',closeSymbolListModal);
  el('hm-modal-cancel').addEventListener('click',closeSymbolListModal);
  el('hm-modal-apply').addEventListener('click',applyModalSelection);
  el('hm-modal-search').addEventListener('input',function(){renderModalList(this.value.trim());});
  el('hm-symbol-modal').addEventListener('click',function(e){if(e.target===this)closeSymbolListModal();});
  var cvI=el('hm-cv-intraday');
  if(cvI){cvI.addEventListener('mousemove',function(e){
      var r=cvI.getBoundingClientRect();ST.intraHover=e.clientX-r.left;renderIntradayChart();});
    cvI.addEventListener('mouseleave',function(){ST.intraHover=null;renderIntradayChart();});}
  var watchListEl=el('hm-watch-list');
  if(watchListEl){
    watchListEl.addEventListener('change',function(e){
      if(e.target.hasAttribute('data-watch-notif')){
        var k=e.target.getAttribute('data-watch-notif');
        ST.watchNotifs[k]=e.target.checked;saveUserPrefs();}
      if(e.target.hasAttribute('data-watch-th')){
        var k2=e.target.getAttribute('data-watch-th');
        ST.watchThresholds[k2]=parseInt(e.target.value)||0;saveUserPrefs();}});
    watchListEl.addEventListener('click',function(e){
      var btn=closestByClass(e.target,'hm-btn');
      if(btn&&btn.hasAttribute('data-watch-remove'))removeWatchSymbol(btn.getAttribute('data-watch-remove'));});}
  var modalListEl=el('hm-modal-list');
  if(modalListEl){
    modalListEl.addEventListener('change',function(e){
      if(e.target.hasAttribute('data-modal-check')){
        var k=e.target.getAttribute('data-modal-check');
        var idx=ST.modalSelection.indexOf(k);
        if(e.target.checked&&idx===-1){
          if(ST.modalSelection.length<10)ST.modalSelection.push(k);
          else{e.target.checked=false;showToast('حداکثر ۱۰ نماد','#da3633');}}
        else if(!e.target.checked&&idx!==-1)ST.modalSelection.splice(idx,1);
        updateModalCount();}});}
  var qwatchGrid=el('hm-qwatch-grid');
  if(qwatchGrid){
    qwatchGrid.addEventListener('click',function(e){
      var btn=closestByClass(e.target,'hm-btn');
      if(btn&&btn.hasAttribute('data-qex')){
        var k=btn.getAttribute('data-qex');
        var side=btn.getAttribute('data-qex-side')||'buy';
        var arr=side==='buy'?ST.qwatchExcludedBuy:ST.qwatchExcludedSell;
        if(arr.indexOf(k)===-1)arr.push(k);
        saveSessionExcluded();ST.qwatchLastHash='';renderQWatchTab(true);}});}
  var usdRateEl=el('hm-usd-rate');
  if(usdRateEl)usdRateEl.addEventListener('change',function(){
    var v=parseInt(this.value);
    if(v>0){ST.usdRate=v;saveUserPrefs();renderMarketCapChart();}});
  el('hm-sizeby').addEventListener('change',function(){CFG.sizeBy=this.value;if(CFG.viewMode==='snapshot')takeSnapshot();saveUserPrefs();render();});
  el('hm-colorby').addEventListener('change',function(){CFG.colorBy=this.value;saveUserPrefs();render();});
  el('hm-range').addEventListener('change',function(){
    CFG.colorRange=this.value;
    el('hm-custom-range').style.display=this.value==='custom'?'inline-block':'none';saveUserPrefs();render();});
  el('hm-custom-range').addEventListener('change',function(){CFG.customRange=parseFloat(this.value)||5;saveUserPrefs();render();});
  el('hm-sector').addEventListener('change',function(){CFG.sectorFilter=this.value;ST.sectorZoom=null;render();});
  el('hm-set-pct').addEventListener('change',function(){CFG.showPercent=this.checked;saveUserPrefs();render();});
  el('hm-set-seclabel').addEventListener('change',function(){CFG.showSectorLabel=this.checked;saveUserPrefs();render();});
  el('hm-set-minval').addEventListener('change',function(){CFG.minValue=parseFloat(this.value)||0;saveUserPrefs();render();});
  el('hm-set-gap').addEventListener('change',function(){CFG.gap=parseInt(this.value)||0;saveUserPrefs();render();});
  el('hm-set-refresh').addEventListener('change',function(){CFG.refreshMs=parseInt(this.value)||2000;saveUserPrefs();restartLoop();});
  var header=el('tse-hm-header');
  header.addEventListener('mousedown',function(e){
    if(e.target.tagName==='BUTTON'||ST.fullscreen)return;
    ST.dragStart={x:e.clientX-wrap.offsetLeft,y:e.clientY-wrap.offsetTop};e.preventDefault();});
  document.addEventListener('mousemove',function(e){
    if(!ST.dragStart)return;
    wrap.style.left=(e.clientX-ST.dragStart.x)+'px';wrap.style.top=(e.clientY-ST.dragStart.y)+'px';});
  document.addEventListener('mouseup',function(){ST.dragStart=null;});
  var resizeTimer;
  window.addEventListener('resize',function(){
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(function(){switchTab(ST.activeTab);},200);});
  document.addEventListener('fullscreenchange',onFullscreenChange);
  document.addEventListener('webkitfullscreenchange',onFullscreenChange);
  var sfDiv=el('hm-sf-filters');
  if(sfDiv){sfDiv.style.opacity='0.4';sfDiv.style.pointerEvents='none';}}

/* ════════════════════════════════════════════════════════════
   بخش ۲۸: حلقه‌ها و راه‌اندازی
════════════════════════════════════════════════════════════ */
function mainLoop(){
  if(!ST.visible){ST.timer=setTimeout(mainLoop,CFG.refreshMs);return;}
  try{
    var nowMs=Date.now();
    if(nowMs-ST.lastAutoSnapCheck>=15000){
      ST.lastAutoSnapCheck=nowMs;
      var tv=computeTvalTotal();maybeAutoSnap(tv);}
    if(nowMs-ST.lastHistRec>=2000){
      ST.lastHistRec=nowMs;recordHistoryLight();}
    if(ST.activeTab==='map')render();
    else if(ST.activeTab==='value'){
      if(isAfterClose()){if(!ST.valueClosedDone){renderValueTab();ST.valueClosedDone=true;}}
      else{ST.valueClosedDone=false;
        if(nowMs-ST.lastValueRender>=4000){ST.lastValueRender=nowMs;renderValueTab();}}}
    else if(ST.activeTab==='watch'){
      if(nowMs-ST.lastWatchRender>=2000){ST.lastWatchRender=nowMs;renderWatchTab();}
      checkSymbolThresholds();}
    else if(ST.activeTab==='qwatch')renderQWatchTab(false);
    else if(ST.activeTab==='tv')renderTVTab(false);}
  catch(e){}
  ST.timer=setTimeout(mainLoop,CFG.refreshMs);}
function restartLoop(){clearTimeout(ST.timer);mainLoop();}
function storageLoop(){
  try{if(isAfterClose()){
    var flag=ST.storagePrefix+'closed_'+todayJStr();
    if(!localStorage.getItem(flag)){storageSave();localStorage.setItem(flag,'1');}}
  else storageSave();}catch(e){}
  ST.saveTimer=setTimeout(storageLoop,600000);}
function destroy(){
  clearTimeout(ST.timer);clearTimeout(ST.saveTimer);ST.visible=false;
  saveUserPrefs();
  var ids=['tse-hm-wrap','tse-hm-settings','tse-hm-tooltip'];
  for(var i=0;i<ids.length;i++){var e=el(ids[i]);if(e)e.remove();}
  document.removeEventListener('fullscreenchange',onFullscreenChange);
  delete window.__TSE_HEATMAP__;}
window.__TSE_HEATMAP__={
  toggle:function(){var wrap=el('tse-hm-wrap');
    if(wrap){ST.visible=!ST.visible;wrap.style.display=ST.visible?'flex':'none';
      if(ST.visible)switchTab(ST.activeTab);}},
  destroy:destroy,
  refresh:function(){switchTab(ST.activeTab);}};

loadUserPrefs();
loadSessionExcluded();
ST.sectorMap=loadSectorMap();
applySiteSettings();
buildUI();
storageSave();
switchTab(ST.activeTab);
mainLoop();
storageLoop();
}
setTimeout(boot,2000);
})();