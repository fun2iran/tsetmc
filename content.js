(function(){
'use strict';
var bootAttempts=0;
function boot(){
bootAttempts++;
if(typeof mw==='undefined'||!mw.AllRows||Object.keys(mw.AllRows).length===0){
if(bootAttempts<120)setTimeout(boot,500);return;}
if(window.TSE_HEATMAP)return;
initFAB();startDashboard();
}
function initFAB(){
var fab=document.createElement('button');fab.id='tse-dash-fab';fab.textContent='\uD83D\uDCCA';
fab.style.cssText='position:fixed;bottom:20px;right:20px;z-index:999999;width:48px;height:48px;border-radius:50%;background:#161b22;border:2px solid #30363d;color:#58a6ff;font-size:22px;cursor:pointer;box-shadow:0 4px 20px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;transition:all 0.2s;';
fab.title='\u062F\u0627\u0634\u0628\u0648\u0631\u062F \u0628\u0627\u0632\u0627\u0631 (Alt+D)';
fab.onclick=function(){if(window.TSE_HEATMAP)window.TSE_HEATMAP.toggle();};
document.body.appendChild(fab);
document.addEventListener('keydown',function(e){
if(e.altKey&&(e.key==='d'||e.key==='D')){e.preventDefault();
if(window.TSE_HEATMAP)window.TSE_HEATMAP.toggle();}});
}
function startDashboard(){
var C_REAL='#58a6ff',C_LEGAL='#a371f7';
var C_REAL_SOFT='rgba(88,166,255,0.75)',C_LEGAL_SOFT='rgba(163,113,247,0.75)';
var C_REAL_FAINT='rgba(88,166,255,0.55)',C_LEGAL_FAINT='rgba(163,113,247,0.55)';
var C_UP='#00c853',C_DOWN='#ff1744',C_WARN='#e3b341';
var C_QB='#00bfa5',C_QS='#ef5350',C_GOLD='#ffd700';
var QWATCH_MIN_REMAIN=10;
var DEFAULT_USD_RATE=2000000;
var SITE_FILTERS=[
{key:'ShowSaham',label:'\u0633\u0647\u0627\u0645',short:'saham'},
{key:'ShowPayeFarabourse',label:'\u067E\u0627\u06CC\u0647 \u0641\u0631\u0627\u0628\u0648\u0631\u0633',short:'paye'},
{key:'ShowHaghTaghaddom',label:'\u062D\u0642 \u062A\u0642\u062F\u0645',short:'hagh'},
{key:'ShowOraghMosharekat',label:'\u0627\u0648\u0631\u0627\u0642 \u0628\u062F\u0647\u06CC',short:'oragh'},
{key:'ShowEkhtiarForoush',label:'\u0627\u062E\u062A\u06CC\u0627\u0631 \u0645\u0639\u0627\u0645\u0644\u0647',short:'ekhtiar'},
{key:'ShowAti',label:'\u0622\u062A\u06CC',short:'ati'},
{key:'ShowSandoogh',label:'\u0635\u0646\u062F\u0648\u0642',short:'sandoogh'},
{key:'ShowKala',label:'\u0628\u0648\u0631\u0633 \u06A9\u0627\u0644\u0627',short:'kala'},
{key:'ShowTAL',label:'\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u067E\u0627\u06CC\u0627\u0646\u06CC',short:'tal'},
{key:'ShowEnergy',label:'\u0627\u0646\u0631\u0698\u06CC',short:'energy'},
{key:'ShowHousingFacilities',label:'\u062A\u0633\u0647\u06CC\u0644\u0627\u062A \u0645\u0633\u06A9\u0646',short:'housing'}
];
var SOUND_TYPES={
classic:{freq:[880],dur:0.15,gap:0.25},
rising:{freq:[440,660,880],dur:0.12,gap:0.15},
alarm:{freq:[1200,1200,1200],dur:0.08,gap:0.12},
soft:{freq:[520],dur:0.2,gap:0.3},
double:{freq:[700,900],dur:0.1,gap:0.2}
};
var CFG={
sizeBy:'realbuy',colorBy:'plp',colorRange:'auto',customRange:5,
showPercent:true,showSectorLabel:true,minCellPx:4,minValue:0,
sectorFilter:'',refreshMs:2000,gap:1,viewMode:'normal',queueMode:'all',
groupMode:'grouped',sortBySize:false,sortByColor:false,reverseSize:false,
intradayMode:'percent',mcapMode:'daily',removeOutliers:false,removeMcapOutliers:false,
intradayLogY:false
};
var ST={
visible:true,minimized:false,fullscreen:false,
data:[],sectors:{},sectorMap:{},maxVal:3,
lastRender:0,lastValueRender:0,lastWatchRender:0,lastQWatchRender:0,
lastTVRender:0,lastTV2Render:0,last6MinSave:0,
dragStart:null,timer:null,saveTimer:null,
activeTab:'map',valueClosedDone:false,
snapshot:null,snapshotTime:null,snapMode:'normal',
queueMax:{},alertLevel:null,alertedChannels:[],sectorZoom:null,
storagePrefix:'tsehm_',
siteFilterState:{saham:true,paye:true,hagh:false,oragh:false,ekhtiar:false,ati:false,sandoogh:false,kala:false,tal:false,energy:false,housing:false},
hiddenSectors:[],hiddenSymbols:[],usdRate:DEFAULT_USD_RATE,
intraPts:[],intraHover:null,
symHistory:{},watchlist:[],watchNotifs:{},watchThresholds:{},
qwatchExcludedBuy:[],qwatchExcludedSell:[],qwatchMode:'falling',qwatchLastHash:'',
qPeaksCache:null,qPeaksCacheTime:0,qPeaksCacheDate:'',
notifSettings:{enabled:true,sound:true,browserNotif:false,soundType:'classic',queueAlerts:true,badgeThreshold:70},
lastAutoSnap:0,lastAutoSnapCheck:0,lastTval:0,lastHistRec:0,lastTVCalc:0,
modalOpen:false,modalSelection:[],tvList:[],
intradayCache:null,intradayCacheTime:0,
tv2Symbols:null,lastTV2Calc:0,tv2Locks:{},lastBgSave:0,
audioCtxResumed:false,contextMenuKey:null
};
function g2j(gy,gm,gd){
var gdm=[0,31,59,90,120,151,181,212,243,273,304,334];
var jy=(gy<=1600)?0:979;gy-=(gy<=1600)?621:1600;
var gy2=(gm>2)?(gy+1):gy;
var days=365*gy+parseInt((gy2+3)/4,10)-parseInt((gy2+99)/100,10)+parseInt((gy2+399)/400,10)-80+gd+gdm[gm-1];
jy+=33*parseInt(days/12053,10);days%=12053;
jy+=4*parseInt(days/1461,10);days%=1461;
jy+=parseInt((days-1)/365,10);if(days>365)days=(days-1)%365;
var jm=(days<186)?1+parseInt(days/31,10):7+parseInt((days-186)/30,10);
var jd=1+((days<186)?(days%31):((days-186)%30));
return[jy,jm,jd];
}
function jMonthName(m){return['\u0641\u0631\u0648\u0631\u062F\u06CC\u0646','\u0627\u0631\u062F\u06CC\u0628\u0647\u0634\u062A','\u062E\u0631\u062F\u0627\u062F','\u062A\u06CC\u0631','\u0645\u0631\u062F\u0627\u062F','\u0634\u0647\u0631\u06CC\u0648\u0631','\u0645\u0647\u0631','\u0622\u0628\u0627\u0646','\u0622\u0630\u0631','\u062F\u06CC','\u0628\u0647\u0645\u0646','\u0627\u0633\u0641\u0646\u062F'][m-1];}
function jDateStr(j){return j[0]+'/'+(j[1]<10?'0'+j[1]:j[1])+'/'+(j[2]<10?'0'+j[2]:j[2]);}
function todayJ(){var d=new Date();return g2j(d.getFullYear(),d.getMonth()+1,d.getDate());}
function todayJStr(){return jDateStr(todayJ());}
function jKey(j){return''+j[0]+(j[1]<10?'0'+j[1]:j[1])+(j[2]<10?'0'+j[2]:j[2]);}
function parseJKey(k){if(!k||k.length!==8)return null;return[parseInt(k.substring(0,4),10),parseInt(k.substring(4,6),10),parseInt(k.substring(6,8),10)];}
function jShortStr(j){return j?j[2]+' '+jMonthName(j[1]):'';}
function isAfterClose(){var d=new Date();return(d.getHours()*60+d.getMinutes())>=905;}
function applySiteFilters(){
var changed=false;
for(var i=0;i<SITE_FILTERS.length;i++){
var f=SITE_FILTERS[i];
var desired=ST.siteFilterState[f.short];
if(desired===undefined)continue;
var want=desired?1:0;
if(mw.Settings[f.key]!==want){mw.Settings[f.key]=want;changed=true;}}
if(changed){
try{mw.SaveParams();}catch(e){}
try{mw.RemoveAllData();mw.RenderData();mw.SortData();}catch(e){}}
}
function applySiteSettings(){
try{mw.Settings.LoadClientType=1;mw.Settings.GroupBySector=1;}catch(e){}
applySiteFilters();
try{if(typeof mw.SaveParams==='function')mw.SaveParams();
if(typeof mw.LoadClientType==='function')mw.LoadClientType();}catch(e){}
}
function getActiveFlowLabels(){
var labels=[];
for(var i=0;i<SITE_FILTERS.length;i++){
if(ST.siteFilterState[SITE_FILTERS[i].short])labels.push(SITE_FILTERS[i].label);}
return labels;
}
function getActiveFilterShorts(){
var act=[];
for(var i=0;i<SITE_FILTERS.length;i++){
if(ST.siteFilterState[SITE_FILTERS[i].short])act.push(SITE_FILTERS[i].short);}
return act;
}
function loadSectorMap(){
var map={};
try{var raw=localStorage.getItem('t_g');
if(raw){var parsed=null;
try{parsed=JSON.parse(raw);}catch(e){parsed=null;}
if(parsed&&Array.isArray(parsed)){
for(var i=0;i<parsed.length;i++){
if(parsed[i]&&parsed[i].length>=2)map[String(parsed[i][0])]=parsed[i][1];}}}}catch(e){}
return map;
}
function sectorName(cs){
cs=String(cs);
if(ST.sectors[cs]&&ST.sectors[cs].length>3)return ST.sectors[cs];
if(ST.sectorMap[cs])return'\u06AF\u0631\u0648\u0647 '+cs+' \u00B7 '+ST.sectorMap[cs];
return'\u06AF\u0631\u0648\u0647 '+cs;
}
function saveHiddenSectors(){try{localStorage.setItem(ST.storagePrefix+'hiddenSectors',JSON.stringify(ST.hiddenSectors));}catch(e){}}
function saveHiddenSymbols(){try{localStorage.setItem(ST.storagePrefix+'hiddenSymbols',JSON.stringify(ST.hiddenSymbols));}catch(e){}}
function isSectorVisible(cs){return ST.hiddenSectors.indexOf(String(cs))===-1;}
function isSymbolHidden(key){return ST.hiddenSymbols.indexOf(key)!==-1;}
function isSymbolVisible(key){
if(isSymbolHidden(key))return false;
var domEl=document.getElementById(key);
if(!domEl||domEl.hidden)return false;
var r=mw.AllRows[key];
if(!r)return false;
return isSectorVisible(String(r.cs||''));
}
function isRegularSymbol(name){
if(!name)return false;
var lastChar=name.charAt(name.length-1);
var code=lastChar.charCodeAt(0);
if(code>=50&&code<=57)return false;
if(code>=1778&&code<=1785)return false;
return true;
}
function getMarketCap(r){
var pl=parseFloat(r.pl)||0,py=parseFloat(r.py)||0;
var price=pl>0?pl:py;
var mv=parseFloat(r.mv);
if(isFinite(mv)&&mv>1e6)return mv;
var z=parseFloat(r.z);
if(isFinite(z)&&z>0&&price>0)return z*price;
var pc=parseFloat(r.pc)||0;
if(isFinite(z)&&z>0&&pc>0)return z*pc;
return 0;
}
function computeMarketCapTotal(){
var keys=Object.keys(mw.AllRows),sum=0;
for(var i=0;i<keys.length;i++){
if(!isSymbolVisible(keys[i]))continue;
var r=mw.AllRows[keys[i]];
if(!isRegularSymbol(r.l18||''))continue;
var mc=getMarketCap(r);
if(mc>0)sum+=mc;}
return sum;
}
function getQueueInfo(r){
var pd1=parseFloat(r.pd1)||0,po1=parseFloat(r.po1)||0;
var qd1=parseFloat(r.qd1)||0,qo1=parseFloat(r.qo1)||0;
var tmax=parseFloat(r.tmax)||0,tmin=parseFloat(r.tmin)||0;
var py=parseFloat(r.py)||0;
var eps=py>0?Math.max(1,Math.round(py/2000)):0.5;
var buyQ=tmax>0&&qd1>0&&Math.abs(pd1-tmax)<=eps;
var sellQ=tmin>0&&qo1>0&&Math.abs(po1-tmin)<=eps;
return{buyQ:buyQ,sellQ:sellQ,buyVal:buyQ?(qd1*pd1):0,sellVal:sellQ?(qo1*po1):0};
}
function fmtMoney(rial){
var abs=Math.abs(rial),sign=rial<0?'-':'';
if(abs>=1e7){var toman=abs/10;
if(toman>=1e12)return sign+(toman/1e12).toFixed(2)+' \u0647\u0645\u062A';
if(toman>=1e9)return sign+(toman/1e9).toFixed(1)+' \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062A\u0648\u0645\u0627\u0646';
if(toman>=1e6)return sign+(toman/1e6).toFixed(1)+' \u0645\u06CC\u0644\u06CC\u0648\u0646 \u062A\u0648\u0645\u0627\u0646';
if(toman>=1e3)return sign+(toman/1e3).toFixed(1)+' \u0647\u0632\u0627\u0631 \u062A\u0648\u0645\u0627\u0646';
return sign+Math.round(toman)+' \u062A\u0648\u0645\u0627\u0646';}
if(abs>=1e6)return sign+(abs/1e6).toFixed(1)+' \u0645\u06CC\u0644\u06CC\u0648\u0646 \u0631\u06CC\u0627\u0644';
if(abs>=1e3)return sign+(abs/1e3).toFixed(1)+' \u0647\u0632\u0627\u0631 \u0631\u06CC\u0627\u0644';
return sign+Math.round(abs)+' \u0631\u06CC\u0627\u0644';
}
function fmtBT(n){
var abs=Math.abs(n),sign=n<0?'-':'';
if(abs>=1e7){var toman=abs/10;
if(toman>=1e12)return sign+(toman/1e12).toFixed(2);
if(toman>=1e9)return sign+(toman/1e9).toFixed(1);
if(toman>=1e6)return sign+(toman/1e6).toFixed(1);
return sign+Math.round(toman);}
if(abs>=1e6)return sign+(abs/1e6).toFixed(1);
return sign+Math.round(abs);
}
function fmtUSD(rial){
var usd=rial/ST.usdRate,abs=Math.abs(usd),sign=usd<0?'-':'';
if(abs>=1e9)return sign+(abs/1e9).toFixed(2)+' \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062F\u0644\u0627\u0631';
if(abs>=1e6)return sign+(abs/1e6).toFixed(1)+' \u0645\u06CC\u0644\u06CC\u0648\u0646 \u062F\u0644\u0627\u0631';
if(abs>=1e3)return sign+(abs/1e3).toFixed(1)+' \u0647\u0632\u0627\u0631 \u062F\u0644\u0627\u0631';
return sign+Math.round(abs)+' \u062F\u0644\u0627\u0631';
}
function fmtNum(n){if(Math.abs(n)>=1e9)return(n/1e9).toFixed(1)+'B';if(Math.abs(n)>=1e6)return(n/1e6).toFixed(1)+'M';if(Math.abs(n)>=1e3)return(n/1e3).toFixed(1)+'K';return String(Math.round(n));}
function fmtPrice(n){return n?Math.round(n).toLocaleString('fa-IR'):'-';}
function fmtPct(n){return(n>=0?'+':'')+n.toFixed(2)+'%';}
function fmtPct2(n){return n.toFixed(2)+'\u066A';}
function fmtVol(n){return fmtNum(n)+' \u0633\u0647\u0645';}
function fmtCount(n){return fmtNum(n)+' \u0645\u0648\u0631\u062F';}
function fmtSpeed(s){if(s>=1)return s.toFixed(1)+' \u0645\u0639\u0627\u0645\u0644\u0647/\u062B\u0627\u0646\u06CC\u0647';return(s*60).toFixed(1)+' \u0645\u0639\u0627\u0645\u0644\u0647/\u062F\u0642\u06CC\u0642\u0647';}
function fmtMoneyPerMin(rial){
var abs=Math.abs(rial),sign=rial<0?'-':'';
if(abs>=1e7){var toman=abs/10;
if(toman>=1e9)return sign+(toman/1e9).toFixed(1)+' \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F/\u062F\u0642\u06CC\u0642\u0647';
if(toman>=1e6)return sign+(toman/1e6).toFixed(1)+' \u0645\u06CC\u0644\u06CC\u0648\u0646/\u062F\u0642\u06CC\u0642\u0647';
return sign+(toman/1e3).toFixed(1)+' \u0647\u0632\u0627\u0631/\u062F\u0642\u06CC\u0642\u0647';}
if(abs>=1e6)return sign+(abs/1e6).toFixed(1)+' \u0645\u06CC\u0644\u06CC\u0648\u0646 \u0631\u06CC\u0627\u0644/\u062F\u0642\u06CC\u0642\u0647';
return sign+Math.round(abs)+' \u0631\u06CC\u0627\u0644/\u062F\u0642\u06CC\u0642\u0647';
}
function el(id){return document.getElementById(id);}
function closestByClass(target,cls){while(target&&target!==document){if(target.classList&&target.classList.contains(cls))return target;target=target.parentElement;}return null;}
function shareBar(pctA,cA,cB){var a=Math.max(0,Math.min(100,pctA));
return'<div style="display:flex;height:8px;border-radius:4px;overflow:hidden;margin:2px 0;background:#21262d;"><div style="width:'+a+'%;background:'+cA+';"></div><div style="flex:1;background:'+cB+';"></div></div>';}
function ttAttr(html){return'data-tt="'+encodeURIComponent(html)+'"';}
function fmtColorVal(d){var cb=CFG.colorBy;
if(d.queueData&&cb==='queuecolor')return Math.round(d.queueData.ratio*100)+'% \u0635\u0641';
if(cb==='queuesize')return fmtBT(d.colorVal);
if(cb==='queueratio')return Math.abs(d.colorVal).toFixed(2)+'% \u0628\u0627\u0632\u0627\u0631';
if(cb==='rangepos')return Math.round(d.colorVal+50)+'\u066A \u062F\u0627\u0645\u0646\u0647';
if(cb==='volatility')return Math.abs(d.colorVal).toFixed(2)+'\u066A \u0646\u0648\u0633\u0627\u0646';
if(cb==='realpower')return d.colorVal.toFixed(1);
if(cb==='realbuyavg')return d.colorVal.toFixed(1)+'\u066A';
return fmtPct(d.colorVal);
}
var audioCtx=null;
function ensureAudioCtx(){
if(!audioCtx){
try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
if(audioCtx&&!ST.audioCtxResumed){
try{
if(audioCtx.state==='suspended'){audioCtx.resume();}
ST.audioCtxResumed=true;
}catch(e){}}
}
function playSound(type){
if(!ST.notifSettings.sound)return;
ensureAudioCtx();
if(!audioCtx)return;
var t=SOUND_TYPES[type]||SOUND_TYPES.classic;
try{
var t0=audioCtx.currentTime;
for(var i=0;i<t.freq.length;i++){
var osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
osc.connect(gain);gain.connect(audioCtx.destination);
osc.frequency.value=t.freq[i];osc.type='sine';
var start=t0+i*(t.dur+t.gap);
gain.gain.setValueAtTime(0,start);
gain.gain.linearRampToValueAtTime(0.25,start+0.02);
gain.gain.linearRampToValueAtTime(0,start+t.dur);
osc.start(start);osc.stop(start+t.dur+0.01);}}catch(e){}
}
function saveNotifSettings(){try{localStorage.setItem(ST.storagePrefix+'notifSettings',JSON.stringify(ST.notifSettings));}catch(e){}}
function notifyBrowser(title,body){
try{if(!('Notification' in window))return;
if(Notification.permission==='granted'){new Notification(title,{body:body});}
else if(Notification.permission!=='denied'){
Notification.requestPermission().then(function(p){
if(p==='granted')new Notification(title,{body:body});});}}catch(e){}
}
function beep(times){
if(!ST.notifSettings.sound)return;
ensureAudioCtx();
if(!audioCtx)return;
var t=SOUND_TYPES[ST.notifSettings.soundType]||SOUND_TYPES.classic;
try{
var t0=audioCtx.currentTime;
for(var i=0;i<times;i++){
var osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
osc.connect(gain);gain.connect(audioCtx.destination);
osc.frequency.value=t.freq[t.freq.length-1]||880;osc.type='sine';
var start=t0+i*(t.dur+t.gap);
gain.gain.setValueAtTime(0,start);
gain.gain.linearRampToValueAtTime(0.25,start+0.02);
gain.gain.linearRampToValueAtTime(0,start+t.dur);
osc.start(start);osc.stop(start+t.dur+0.01);}}catch(e){}
}
function showToast(msg,color){
var wrap=el('tse-hm-wrap');if(!wrap)return;
var t=document.createElement('div');
t.style.cssText='position:absolute;top:50px;left:50%;transform:translateX(-50%);z-index:100;background:'+(color||'#d29922')+';color:#000;padding:8px 18px;border-radius:8px;font-size:11px;font-weight:bold;font-family:Tahoma;box-shadow:0 8px 25px rgba(0,0,0,0.5);direction:rtl;';
t.textContent=msg;wrap.appendChild(t);
setTimeout(function(){t.style.opacity='0';t.style.transition='opacity 0.5s';},6000);
setTimeout(function(){if(t.parentNode)t.remove();},6600);
}
function showAlertBadge(text){
var badge=el('hm-alert-badge'),btxt=el('hm-alert-text');
if(badge&&btxt){badge.style.display='inline-flex';btxt.textContent=text;badge.style.background='#d29922';}
}
function hideAlertBadge(){var badge=el('hm-alert-badge');if(badge)badge.style.display='none';}
function fireAlert(level,msg){
if(!ST.notifSettings.enabled)return;
showToast(msg,level<=20?'#da3633':'#d29922');
if(ST.notifSettings.sound){if(level<=20)beep(3);else playSound(ST.notifSettings.soundType);}
if(ST.notifSettings.browserNotif)notifyBrowser('\u0647\u0634\u062F\u0627\u0631 \u0635\u0641',msg);
}
function checkWeightedAlert(pctTotal,pctWeighted){
if(!ST.notifSettings.queueAlerts){hideAlertBadge();return;}
var threshold=ST.notifSettings.badgeThreshold||70;
var totalAlert=pctTotal<threshold;
var weightedAlert=pctWeighted<threshold;
if(!totalAlert&&!weightedAlert){
if(pctTotal>=threshold&&pctWeighted>=threshold){ST.alertedChannels=[];ST.alertLevel=null;}
hideAlertBadge();return;}
var messages=[];
if(totalAlert)messages.push('\u0635\u0641 \u062E\u0631\u06CC\u062F \u06A9\u0644: '+Math.round(pctTotal)+'\u066A');
if(weightedAlert)messages.push('\u0635\u0641 \u062E\u0631\u06CC\u062F \u0647\u0645\u200C\u0648\u0632\u0646: '+Math.round(pctWeighted)+'\u066A');
showAlertBadge(messages.join(' | '));
var level=Math.min(pctTotal,pctWeighted);
var channel=Math.floor(level/10)*10;
if(ST.alertedChannels.indexOf(channel)===-1){
ST.alertedChannels.push(channel);
ST.alertLevel=channel;
fireAlert(channel,(channel<=20?'\uD83D\uDEA8 \u0628\u062D\u0631\u0627\u0646\u06CC: ':'\u26A0\uFE0F ')+messages.join(' | '));}
}
function showSymbolAlert(msg){
var banner=el('hm-symbol-alerts');if(!banner)return;
banner.style.display='block';
banner.innerHTML='<span style="font-weight:bold;">\uD83D\uDEA8 '+msg+'</span>';
if(ST.notifSettings.sound)beep(1);
if(ST.notifSettings.browserNotif)notifyBrowser('\u0647\u0634\u062F\u0627\u0631 \u0646\u0645\u0627\u062F',msg);
}
function hideSymbolAlerts(){var b=el('hm-symbol-alerts');if(b)b.style.display='none';}
function checkSymbolThresholds(){
if(!ST.notifSettings.enabled)return;
var alerts=[],peaks=getQPeaksCached();
for(var i=0;i<ST.watchlist.length;i++){
var key=ST.watchlist[i],th=ST.watchThresholds[key];
if(!th||th<=0)continue;
if(!ST.watchNotifs[key])continue;
var r=mw.AllRows[key];if(!r)continue;
var q=getQueueInfo(r);
if(!q.buyQ&&!q.sellQ)continue;
var side=q.buyQ?'buy':'sell';
var pk=peaks[key]?((side==='buy')?(peaks[key].bv||0):(peaks[key].sv||0)):0;
var sess=ST.queueMax[key+'_'+side]||0;
var cur=q.buyQ?q.buyVal:q.sellVal;
var peak=Math.max(pk,sess,cur);
var pct=peak>0?Math.round(cur/peak*100):100;
if(pct<th)alerts.push((r.l18||key)+': \u0635\u0641 '+(q.buyQ?'\u062E\u0631\u06CC\u062F':'\u0641\u0631\u0648\u0634')+' \u0628\u0647 '+pct+'\u066A \u0631\u0633\u06CC\u062F');}
if(alerts.length>0)showSymbolAlert(alerts[0]);else hideSymbolAlerts();
}
function getQPeaksCached(){
var now=Date.now(),td=todayJStr();
if(ST.qPeaksCache&&ST.qPeaksCacheDate===td&&(now-ST.qPeaksCacheTime)<10000)return ST.qPeaksCache;
try{var raw=localStorage.getItem(ST.storagePrefix+'qpeaks_'+td);
ST.qPeaksCache=raw?JSON.parse(raw):{};}catch(e){ST.qPeaksCache={};}
ST.qPeaksCacheTime=now;ST.qPeaksCacheDate=td;
return ST.qPeaksCache;
}
function getMarketKeyFromFlow(flow){
flow=parseInt(flow)||0;
if(flow===1||flow===2)return'saham';
if(flow===3)return'paye';
if(flow===4)return'hagh';
if(flow===5)return'oragh';
if(flow===6)return'sandoogh';
if(flow===7)return'kala';
if(flow===8)return'ekhtiar';
if(flow===9)return'ati';
if(flow===10)return'tal';
if(flow===11)return'energy';
if(flow===12)return'housing';
return null;
}
function storageSave(){
try{
var todayKey=todayJStr(),now=Date.now();
var tvalSum=0,buyIVal=0,buyNVal=0,sellIVal=0,sellNVal=0,mcapSum=0;
var keys=Object.keys(mw.AllRows);
var hasCT=mw.ClientType&&typeof mw.ClientType==='object';
var qBuyMap={},qSellMap={};
for(var i=0;i<keys.length;i++){
var key=keys[i],r=mw.AllRows[key];
if(!isSymbolVisible(key))continue;
var tval=parseFloat(r.tval)||0,py=parseFloat(r.py)||0;
tvalSum+=tval;
if(hasCT&&mw.ClientType[key]){var ct=mw.ClientType[key];
buyIVal+=(parseFloat(ct.Buy_I_Volume)||0)*py;
buyNVal+=(parseFloat(ct.Buy_N_Volume)||0)*py;
sellIVal+=(parseFloat(ct.Sell_I_Volume)||0)*py;
sellNVal+=(parseFloat(ct.Sell_N_Volume)||0)*py;}
if(isRegularSymbol(r.l18||'')){
var mc=getMarketCap(r);
if(mc>0)mcapSum+=mc;}
var qi=getQueueInfo(r);
if(qi.buyQ)qBuyMap[key]=qi.buyVal;
if(qi.sellQ)qSellMap[key]=qi.sellVal;}
var qPeaksRaw=localStorage.getItem(ST.storagePrefix+'qpeaks_'+todayKey);
var qPeaks=qPeaksRaw?JSON.parse(qPeaksRaw):{};
var kb,ks;
for(kb in qBuyMap){if(qBuyMap.hasOwnProperty(kb)){
if(!qPeaks[kb]||qBuyMap[kb]>qPeaks[kb].bv){
qPeaks[kb]=qPeaks[kb]||{};qPeaks[kb].bv=qBuyMap[kb];
qPeaks[kb].bn=mw.AllRows[kb]?mw.AllRows[kb].l18:'';
qPeaks[kb].bt=parseFloat(mw.AllRows[kb].tmax)||0;}}}
for(ks in qSellMap){if(qSellMap.hasOwnProperty(ks)){
if(!qPeaks[ks]||qSellMap[ks]>qPeaks[ks].sv){
qPeaks[ks]=qPeaks[ks]||{};qPeaks[ks].sv=qSellMap[ks];
qPeaks[ks].sn=mw.AllRows[ks]?mw.AllRows[ks].l18:'';
qPeaks[ks].st=parseFloat(mw.AllRows[ks].tmin)||0;}}}
localStorage.setItem(ST.storagePrefix+'qpeaks_'+todayKey,JSON.stringify(qPeaks));
ST.qPeaksCache=qPeaks;ST.qPeaksCacheTime=now;ST.qPeaksCacheDate=todayKey;
var totalBuy=buyIVal+buyNVal;
var pctReal=totalBuy>0?(buyIVal/totalBuy*100):50;
var pctLegal=totalBuy>0?(buyNVal/totalBuy*100):50;
var rawD=localStorage.getItem(ST.storagePrefix+'daily');
var daily=rawD?JSON.parse(rawD):{};
daily[todayKey]={t:tvalSum,real:pctReal,legal:pctLegal,mv:mcapSum,u:now,flows:getActiveFilterShorts()};
var tj=todayJ();
var cutoff=new Date(tj[0],tj[1]-1,tj[2]);cutoff.setDate(cutoff.getDate()-30);
var cutoffJ=g2j(cutoff.getFullYear(),cutoff.getMonth()+1,cutoff.getDate());
var cutoffKey=jKey(cutoffJ);
var k;
for(k in daily){if(daily.hasOwnProperty(k)&&k<cutoffKey)delete daily[k];}
localStorage.setItem(ST.storagePrefix+'daily',JSON.stringify(daily));
saveIntradayBucket(todayKey,now,tvalSum,pctReal,pctLegal,mcapSum);
}catch(e){}
}
function storageSave6Min(){
try{
var todayKey=todayJStr(),now=Date.now();
var keys=Object.keys(mw.AllRows);
var marketSums={};
for(var i=0;i<SITE_FILTERS.length;i++){
marketSums[SITE_FILTERS[i].short]=0;}
for(var j=0;j<keys.length;j++){
var key=keys[j],r=mw.AllRows[key];
var tval=parseFloat(r.tval)||0;
var flow=parseInt(r.flow)||0;
var mKey=getMarketKeyFromFlow(flow);
if(mKey&&marketSums.hasOwnProperty(mKey)){
marketSums[mKey]+=tval;}}
var raw=localStorage.getItem(ST.storagePrefix+'market6min_'+todayKey);
var arr=raw?JSON.parse(raw):[];
var d=new Date(now),minute=d.getHours()*60+d.getMinutes();
var bucketMin=Math.floor(minute/6)*6;
var existing=null;
for(var k=0;k<arr.length;k++){if(arr[k].m===bucketMin){existing=arr[k];break;}}
if(existing){existing.v=marketSums;existing.ts=now;}
else arr.push({m:bucketMin,v:marketSums,ts:now});
arr.sort(function(a,b){return a.m-b.m;});
localStorage.setItem(ST.storagePrefix+'market6min_'+todayKey,JSON.stringify(arr));
var tj=todayJ();
var cutoff=new Date(tj[0],tj[1]-1,tj[2]);cutoff.setDate(cutoff.getDate()-7);
var cutoffJ=g2j(cutoff.getFullYear(),cutoff.getMonth()+1,cutoff.getDate());
var cutoffKey=jKey(cutoffJ);
var allKeys=Object.keys(localStorage);
for(var m=0;m<allKeys.length;m++){
var k2=allKeys[m];
if(k2.indexOf(ST.storagePrefix+'market6min_')===0){
var dateStr=k2.substring((ST.storagePrefix+'market6min_').length);
if(dateStr<cutoffKey){localStorage.removeItem(k2);}}}
}catch(e){}
}
function saveIntradayBucket(todayKey,now,tval,real,legal,marketCap){
try{
var raw=localStorage.getItem(ST.storagePrefix+'intraday_'+todayKey);
var arr=raw?JSON.parse(raw):[];
var d=new Date(now),minute=d.getHours()*60+d.getMinutes();
var existing=null;
for(var i=0;i<arr.length;i++){if(arr[i].m===minute){existing=arr[i];break;}}
if(existing){existing.t=tval;existing.r=real;existing.l=legal;existing.mv=marketCap;existing.ts=now;}
else arr.push({m:minute,t:tval,r:real,l:legal,mv:marketCap,ts:now});
arr.sort(function(a,b){return a.m-b.m;});
localStorage.setItem(ST.storagePrefix+'intraday_'+todayKey,JSON.stringify(arr));
ST.intradayCache=null;
}catch(e){}
}
function getIntradayData(){
var todayKey=todayJStr(),now=Date.now();
if(ST.intradayCache&&(now-ST.intradayCacheTime)<15000)return ST.intradayCache;
try{var raw=localStorage.getItem(ST.storagePrefix+'intraday_'+todayKey);
ST.intradayCache=raw?JSON.parse(raw):[];}catch(e){ST.intradayCache=[];}
ST.intradayCacheTime=now;
return ST.intradayCache;
}
function storageGetDaily(){try{var r=localStorage.getItem(ST.storagePrefix+'daily');return r?JSON.parse(r):{};}catch(e){return{};}}
function get30DayAvg(){var daily=storageGetDaily(),keys=Object.keys(daily);
if(keys.length===0)return null;
var sum=0,count=0;
for(var i=0;i<keys.length;i++){if(daily[keys[i]].t){sum+=daily[keys[i]].t;count++;}}
return count>0?(sum/count):null;
}
function saveUserPrefs(){
try{localStorage.setItem(ST.storagePrefix+'userPrefs',JSON.stringify({
cfg:{sizeBy:CFG.sizeBy,colorBy:CFG.colorBy,colorRange:CFG.colorRange,customRange:CFG.customRange,
showPercent:CFG.showPercent,showSectorLabel:CFG.showSectorLabel,minValue:CFG.minValue,
gap:CFG.gap,refreshMs:CFG.refreshMs,groupMode:CFG.groupMode,sortBySize:CFG.sortBySize,
sortByColor:CFG.sortByColor,reverseSize:CFG.reverseSize,intradayMode:CFG.intradayMode,mcapMode:CFG.mcapMode,
removeOutliers:CFG.removeOutliers,removeMcapOutliers:CFG.removeMcapOutliers,
intradayLogY:CFG.intradayLogY},
siteFilterState:ST.siteFilterState,
hiddenSectors:ST.hiddenSectors,hiddenSymbols:ST.hiddenSymbols,activeTab:ST.activeTab,
notifSettings:ST.notifSettings,qwatchMode:ST.qwatchMode,
watchlist:ST.watchlist,watchNotifs:ST.watchNotifs,watchThresholds:ST.watchThresholds,
usdRate:ST.usdRate
}));}catch(e){}
}
function loadUserPrefs(){
try{var raw=localStorage.getItem(ST.storagePrefix+'userPrefs');
if(!raw)return;var p=JSON.parse(raw);
if(p.cfg){var k;for(k in p.cfg){if(p.cfg.hasOwnProperty(k)&&CFG.hasOwnProperty(k))CFG[k]=p.cfg[k];}}
if(p.siteFilterState)ST.siteFilterState=p.siteFilterState;
if(p.hiddenSectors)ST.hiddenSectors=p.hiddenSectors;
if(p.hiddenSymbols)ST.hiddenSymbols=p.hiddenSymbols;
if(p.activeTab)ST.activeTab=p.activeTab;
if(p.notifSettings)ST.notifSettings=p.notifSettings;
if(p.qwatchMode)ST.qwatchMode=p.qwatchMode;
if(p.watchlist)ST.watchlist=p.watchlist;
if(p.watchNotifs)ST.watchNotifs=p.watchNotifs;
if(p.watchThresholds)ST.watchThresholds=p.watchThresholds;
if(p.usdRate)ST.usdRate=p.usdRate;
}catch(e){}
}
function loadSessionExcluded(){
try{var rb=sessionStorage.getItem(ST.storagePrefix+'qex_buy');
if(rb)ST.qwatchExcludedBuy=JSON.parse(rb);
var rs=sessionStorage.getItem(ST.storagePrefix+'qex_sell');
if(rs)ST.qwatchExcludedSell=JSON.parse(rs);}catch(e){}
}
function saveSessionExcluded(){
try{sessionStorage.setItem(ST.storagePrefix+'qex_buy',JSON.stringify(ST.qwatchExcludedBuy));
sessionStorage.setItem(ST.storagePrefix+'qex_sell',JSON.stringify(ST.qwatchExcludedSell));}catch(e){}
}
function resetSessionExcluded(){
ST.qwatchExcludedBuy=[];ST.qwatchExcludedSell=[];
try{sessionStorage.removeItem(ST.storagePrefix+'qex_buy');
sessionStorage.removeItem(ST.storagePrefix+'qex_sell');}catch(e){}
ST.qwatchLastHash='';renderQWatchTab(true);
showToast('\u0644\u06CC\u0633\u062A \u0635\u0641\u200C\u0628\u0627\u0646 \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0634\u062F','#238636');
}
function computeTvalTotal(){
var keys=Object.keys(mw.AllRows),sum=0;
for(var i=0;i<keys.length;i++){
if(!isSymbolVisible(keys[i]))continue;
sum+=parseFloat(mw.AllRows[keys[i]].tval)||0;}
return sum;
}
function maybeAutoSnap(currentTval){
var now=Date.now(),timeSince=now-ST.lastAutoSnap;
var changed=ST.lastTval>0?Math.abs(currentTval-ST.lastTval)/ST.lastTval*100:100;
var should=false;
if(timeSince>=60000)should=true;
else if(changed>=0.5&&timeSince>=10000)should=true;
if(should){storageSave();ST.lastAutoSnap=now;ST.lastTval=currentTval;}
}
function recordHistoryLight(){
var now=Date.now(),keys=Object.keys(mw.AllRows);
for(var i=0;i<keys.length;i++){
var key=keys[i];
if(!isSymbolVisible(key))continue;
var r=mw.AllRows[key];
var arr=ST.symHistory[key];
if(!arr){arr=ST.symHistory[key]=[];}
var q=getQueueInfo(r);
arr.push({ts:now,tval:parseFloat(r.tval)||0,pl:parseFloat(r.pl)||0,
tvol:parseFloat(r.tvol)||0,tno:parseFloat(r.tno)||0,qv:q.buyVal+q.sellVal});
if(arr.length>90)arr.shift();}
}
function getHist60(key){
var arr=ST.symHistory[key];
if(!arr||arr.length<2)return null;
var target=Date.now()-60000,best=arr[0];
for(var i=0;i<arr.length;i++){
if(Math.abs(arr[i].ts-target)<Math.abs(best.ts-target))best=arr[i];}
var last=arr[arr.length-1];
var tnoDiff=Math.max(0,(last.tno||0)-(best.tno||0));
var elapsed=Math.max(1,(last.ts-best.ts)/1000);
var elapsedMin=elapsed/60;
var tvalDiff=Math.max(0,(last.tval||0)-(best.tval||0));
return{plChange:best.pl>0?((last.pl-best.pl)/best.pl*100):0,
volChange:Math.max(0,(last.tvol||0)-(best.tvol||0)),
tvalChange:tvalDiff,tvalPerMin:tvalDiff/Math.max(0.01,elapsedMin),
tnoChange:tnoDiff,speed:tnoDiff/elapsed,elapsedSec:elapsed};
}
function getDirection60(key){
var arr=ST.symHistory[key];
if(!arr||arr.length<2)return 0;
var target=Date.now()-60000,best=arr[0];
for(var i=0;i<arr.length;i++){
if(Math.abs(arr[i].ts-target)<Math.abs(best.ts-target))best=arr[i];}
var last=arr[arr.length-1];
if(best.pl<=0)return 0;
var chg=(last.pl-best.pl)/best.pl*100;
if(chg>0.01)return 1;
if(chg<-0.01)return -1;
return 0;
}
function getMetric(key,r,metric){
var py=parseFloat(r.py)||0,pl=parseFloat(r.pl)||0;
var price=pl>0?pl:py;
if(metric==='tval')return parseFloat(r.tval)||0;
if(metric==='tvol')return parseFloat(r.tvol)||0;
if(metric==='tno')return parseFloat(r.tno)||0;
if(metric==='mcap')return getMarketCap(r);
if(metric==='equal')return 1;
if(metric==='pc')return parseFloat(r.pc)||0;
if(metric==='companyprofit'){
var eps=parseFloat(r.eps)||0;var z=parseFloat(r.z)||0;
return Math.max(0.01,Math.abs(eps*z));}
if(metric==='pe'){
var eps2=parseFloat(r.eps)||0;var price2=pl>0?pl:py;
if(price2<=0||eps2===0)return 0.01;
return Math.abs(eps2)/price2;}
if(metric==='rangeval'){var pmax=parseFloat(r.pmax)||0,pmin=parseFloat(r.pmin)||0,tv=parseFloat(r.tvol)||0;
return Math.max(0,(pmax-pmin)*tv);}
if(metric==='liquidity'){var tv2=parseFloat(r.tval)||0,mc=getMarketCap(r);
return mc>0?(tv2/mc*100):0;}
if(metric==='buycount'){
if(mw.ClientType&&mw.ClientType[key]){
var ct=mw.ClientType[key];
return parseInt(ct.Buy_CountI)||0;}
return 0;}
if(mw.ClientType&&mw.ClientType[key]){
var ct=mw.ClientType[key];
var bI=parseFloat(ct.Buy_I_Volume)||0,bN=parseFloat(ct.Buy_N_Volume)||0;
var sI=parseFloat(ct.Sell_I_Volume)||0,sN=parseFloat(ct.Sell_N_Volume)||0;
var bIC=parseInt(ct.Buy_CountI)||1;
var sIC=parseInt(ct.Sell_CountI)||1;
var pcPrice=parseFloat(r.pc)||0;
if(metric==='realbuy')return bI*price;
if(metric==='realsell')return sI*price;
if(metric==='realtotal')return(bI+sI)*price;
if(metric==='legalbuy')return bN*price;
if(metric==='legalsell')return sN*price;
if(metric==='legaltotal')return(bN+sN)*price;
if(metric==='realbuyavg'){
var avgBuyVol=bIC>0?(bI/bIC):0;
var avgBuyVal=avgBuyVol*pcPrice;
return avgBuyVal>0?Math.log10(1+avgBuyVal):0;}
if(metric==='realpower'){
var avgBV=bIC>0?(bI/bIC):0;
var avgSV=sIC>0?(sI/sIC):0;
var avgBR=avgBV*pcPrice;
var avgSR=avgSV*pcPrice;
return avgSR>0?(avgBR/avgSR):0;}}
if(metric==='queueval'||metric==='queuesize'||metric==='queueratio'||metric==='queuemaxpct'){
var q=getQueueInfo(r);return Math.max(q.buyVal,q.sellVal);}
return parseFloat(r.tval)||0;
}
function computeNormalColor(key,r,plp,pcp,pc,pl,qd1,qo1){
var cb=CFG.colorBy;
if(cb==='plp')return plp;
if(cb==='pcp')return pcp;
if(cb==='plvspc')return pc>0?((pl-pc)/pc*100):0;
if(cb==='queue'){var t=qd1+qo1;return t===0?0:((qd1-qo1)/t*100);}
if(cb==='legal'){if(mw.ClientType&&mw.ClientType[key]){
var ct=mw.ClientType[key];
var bi=parseFloat(ct.Buy_I_Volume)||0,bn=parseFloat(ct.Buy_N_Volume)||0;
var si=parseFloat(ct.Sell_I_Volume)||0,sn=parseFloat(ct.Sell_N_Volume)||0;
var tot=bi+bn+si+sn;return tot===0?0:((bi+si)/tot-0.5)*200;}return 0;}
if(cb==='fromhigh'){var pm=parseFloat(r.pmax)||0;return pm===0?0:((pl-pm)/pm*100);}
if(cb==='rangepos'){var pmax=parseFloat(r.pmax)||0,pmin=parseFloat(r.pmin)||0;
var range=pmax-pmin;return range>0?((pl-pmin)/range*100-50):0;}
if(cb==='volatility'){
var pmax2=parseFloat(r.pmax)||0,pmin2=parseFloat(r.pmin)||0;
var py2=parseFloat(r.py)||0;
var pl2=parseFloat(r.pl)||0;
var vol=py2>0?((pmax2-pmin2)/py2*100):0;
var range2=pmax2-pmin2;
if(range2<=0)return 0;
var pos=(pl2-pmin2)/range2;
return pos>=0.5?vol:-vol;}
if(cb==='realpower'){
if(mw.ClientType&&mw.ClientType[key]){
var ct2=mw.ClientType[key];
var pcP=parseFloat(r.pc)||0;
var bIv2=parseFloat(ct2.Buy_I_Volume)||0;
var sIv2=parseFloat(ct2.Sell_I_Volume)||0;
var bIC2=parseInt(ct2.Buy_CountI)||1;
var sIC2=parseInt(ct2.Sell_CountI)||1;
var avgB2=(bIv2/bIC2)*pcP;
var avgS2=(sIv2/sIC2)*pcP;
if(avgS2>0)return((avgB2/avgS2)-1)*100;
return 0;}
return 0;}
if(cb==='realbuyavg'){
if(mw.ClientType&&mw.ClientType[key]){
var ct3=mw.ClientType[key];
var pcP3=parseFloat(r.pc)||0;
var bIv3=parseFloat(ct3.Buy_I_Volume)||0;
var sIv3=parseFloat(ct3.Sell_I_Volume)||0;
var bIC3=parseInt(ct3.Buy_CountI)||1;
var sIC3=parseInt(ct3.Sell_CountI)||1;
var avgB3=(bIv3/bIC3)*pcP3;
var avgS3=(sIv3/sIC3)*pcP3;
if(avgS3>0)return((avgB3-avgS3)/avgS3)*100;
return 0;}
return 0;}
return plp;
}
function extractSectorNames(){
var s={},els=document.querySelectorAll('.secSep');
for(var i=0;i<els.length;i++){var id=els[i].id.replace(/^S/,'');s[id]=els[i].innerText.trim();}
return s;
}
function extractData(){
var keys=Object.keys(mw.AllRows),result=[];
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
var sizeVal=0,colorVal=plp,queueData=null;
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
else if(CFG.sizeBy==='equal')sizeVal=1;
else sizeVal=getMetric(key,r,CFG.sizeBy);
if(CFG.colorBy==='queuecolor')colorVal=0;
else if(CFG.colorBy==='queuesize')colorVal=(side==='buy'?1:-1)*qVal;
else if(CFG.colorBy==='queueratio'){var mc2=getMarketCap(r);colorVal=mc2>0?(side==='buy'?1:-1)*(qVal/mc2*100):0;}
else colorVal=computeNormalColor(key,r,plp,pcp,pc,pl,qd1,qo1);}
else if(isSnapshot){
var snap=ST.snapshot[key];
var curSize=getMetric(key,r,'tval'),curColor=pl;
var baseSize=(snap&&typeof snap.size==='number')?snap.size:0;
var baseColor=(snap&&typeof snap.color==='number')?snap.color:0;
sizeVal=Math.max(0,curSize-baseSize);
colorVal=baseColor>0?((curColor-baseColor)/baseColor*100):0;}
else{
if(CFG.sizeBy==='equal')sizeVal=1;
else sizeVal=getMetric(key,r,CFG.sizeBy);
colorVal=computeNormalColor(key,r,plp,pcp,pc,pl,qd1,qo1);}
if(CFG.sizeBy==='buycount'&&sizeVal<=0)continue;
if(!isQueuePlay&&sizeVal<CFG.minValue)continue;
if(sizeVal<=0)sizeVal=isQueuePlay?0:1;
result.push({key:key,name:r.l18||'',fullName:r.l30||'',
sizeVal:sizeVal,colorVal:colorVal,
pl:pl,pc:pc,py:py,pf:pf,plp:plp,pcp:pcp,
tno:tno,tvol:tvol,tval:tval,
pmax:parseFloat(r.pmax)||0,pmin:parseFloat(r.pmin)||0,
tmax:tmax,tmin:tmin,qd1:qd1,qo1:qo1,pd1:pd1,po1:po1,
cs:cs,flow:flow,raw:r,qInfo:qInfo,queueData:queueData});}
if(CFG.reverseSize&&result.length>0){
var maxRS=0;
for(var ri=0;ri<result.length;ri++){if(result[ri].sizeVal>maxRS)maxRS=result[ri].sizeVal;}
if(maxRS>0){
for(var rj=0;rj<result.length;rj++){
var rsv=result[rj].sizeVal;
result[rj].sizeVal=rsv>0?(maxRS/rsv):maxRS;}}}
return result;
}
function applySnapshotDefaults(){
CFG.sizeBy='realtotal';CFG.colorBy='plp';
var sb=el('hm-sizeby');if(sb)sb.value='realtotal';
var cb=el('hm-colorby');if(cb)cb.value='plp';
}
function updateSnapButtons(){
var b1=el('hm-btn-snapshot'),b2=el('hm-btn-snap60');
if(b1)b1.style.background=(CFG.viewMode==='snapshot'&&ST.snapMode==='now')?'#238636':'';
if(b2)b2.style.background=(CFG.viewMode==='snapshot'&&ST.snapMode==='sec60')?'#1f6feb':'';
}
function takeSnapshot(){
ST.snapMode='now';ST.snapshot={};
var keys=Object.keys(mw.AllRows);
for(var i=0;i<keys.length;i++){
var key=keys[i];
if(!isSymbolVisible(key))continue;
ST.snapshot[key]={size:parseFloat(mw.AllRows[key].tval)||0,color:parseFloat(mw.AllRows[key].pl)||0};}
ST.snapshotTime=new Date().toLocaleTimeString('fa-IR');
var snTime=el('hm-snapshot-time');if(snTime)snTime.textContent='\u0627\u0632: '+ST.snapshotTime;
applySnapshotDefaults();updateSnapButtons();render();
}
function takeSnapshot60(){
ST.snapMode='sec60';ST.snapshot={};
var target=Date.now()-60000,found=0,approx=false;
var key;
for(key in ST.symHistory){
if(!ST.symHistory.hasOwnProperty(key))continue;
var arr=ST.symHistory[key];if(arr.length===0)continue;
var best=arr[0];
for(var i=0;i<arr.length;i++){
if(Math.abs(arr[i].ts-target)<Math.abs(best.ts-target))best=arr[i];}
if(Math.abs(best.ts-target)>10000)approx=true;
ST.snapshot[key]={size:best.tval,color:best.pl};found++;}
if(found===0){showToast('\u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A','#d29922');ST.snapMode='normal';return;}
ST.snapshotTime=(approx?'~':'')+'\u06F6\u06F0 \u062B\u0627\u0646\u06CC\u0647 \u067E\u06CC\u0634';
var snTime=el('hm-snapshot-time');if(snTime)snTime.textContent='\u0645\u0628\u062F\u0623: '+ST.snapshotTime;
applySnapshotDefaults();updateSnapButtons();render();
}
function clearSnapshot(){
ST.snapshot=null;ST.snapshotTime=null;ST.snapMode='normal';
var snTime=el('hm-snapshot-time');if(snTime)snTime.textContent='';
updateSnapButtons();render();
}
function toggleSnapshot(){
if(CFG.viewMode==='snapshot'&&ST.snapMode==='now'){CFG.viewMode='normal';clearSnapshot();}
else{CFG.viewMode='snapshot';takeSnapshot();}
}
function toggleSnapshot60(){
if(CFG.viewMode==='snapshot'&&ST.snapMode==='sec60'){CFG.viewMode='normal';clearSnapshot();}
else{CFG.viewMode='snapshot';takeSnapshot60();}
}
function setQueueMode(mode){
if(CFG.viewMode==='queueplay'&&CFG.queueMode===mode){CFG.viewMode='normal';ST.queueMax={};}
else{CFG.viewMode='queueplay';CFG.queueMode=mode;ST.queueMax={};
CFG.sizeBy='queuesize';CFG.colorBy='queuecolor';
var sb=el('hm-sizeby');if(sb)sb.value='queuesize';
var cb=el('hm-colorby');if(cb)cb.value='queuecolor';}
updateQueueBtnStyles();render();
}
function updateQueueBtnStyles(){
var a=el('hm-btn-q-all'),b=el('hm-btn-q-buy'),s=el('hm-btn-q-sell');
if(a)a.style.background=(CFG.viewMode==='queueplay'&&CFG.queueMode==='all')?'#6e40c9':'';
if(b)b.style.background=(CFG.viewMode==='queueplay'&&CFG.queueMode==='buy')?'#238636':'';
if(s)s.style.background=(CFG.viewMode==='queueplay'&&CFG.queueMode==='sell')?'#da3633':'';
}
function getQueueColor(qd){
if(!qd)return{bg:'#4b5563',fg:'#e5e7eb'};
var ratio=Math.max(0,Math.min(1,qd.ratio));
var h=qd.side==='buy'?145:0,l=30+ratio*22,s=50+ratio*30;
return{bg:'hsl('+h+','+s+'%,'+l+'%)',fg:'#ffffff'};
}
function groupBySector(items){
var groups={};
for(var i=0;i<items.length;i++){var it=items[i],cs=it.cs||'0';
if(!groups[cs])groups[cs]={id:cs,name:sectorName(cs),items:[],total:0};
groups[cs].items.push(it);groups[cs].total+=it.sizeVal;}
var arr=[],k;
for(k in groups){if(groups.hasOwnProperty(k)){
groups[k].items.sort(function(a,b){return b.sizeVal-a.sizeVal;});
groups[k].sizeVal=groups[k].total;arr.push(groups[k]);}}
arr.sort(function(a,b){return b.total-a.total;});
return arr;
}
function squarify(items,x,y,w,h){
if(!items.length||w<=0||h<=0)return;
var total=0;for(var i=0;i<items.length;i++)total+=items[i].sizeVal;
if(total<=0)return;
var sorted=items.slice().sort(function(a,b){return b.sizeVal-a.sizeVal;});
var scale=(w*h)/total,arr=[];
for(var j=0;j<sorted.length;j++)arr.push({data:sorted[j],area:sorted[j].sizeVal*scale});
layoutSquarified(arr,x,y,w,h);
}
function layoutSquarified(areas,x,y,w,h){
if(!areas.length||w<=0||h<=0)return;
if(areas.length===1){areas[0].data.rect={x:x,y:y,w:w,h:h};return;}
var side=Math.min(w,h);
var row=[],rest=areas.slice();
while(rest.length>0){
var c=rest[0];
if(row.length===0){row.push(c);rest=rest.slice(1);continue;}
var candidate=row.concat([c]);
if(worstRatio(candidate,side)<worstRatio(row,side)){
row.push(c);rest=rest.slice(1);}
else break;}
layoutRow(row,x,y,w,h);
var rowArea=0;
for(var i=0;i<row.length;i++)rowArea+=row[i].area;
if(w>=h){
var rw=rowArea/h;
layoutSquarified(rest,x+rw,y,w-rw,h);}
else{
var rh=rowArea/w;
layoutSquarified(rest,x,y+rh,w,h-rh);}
}
function layoutRow(row,x,y,w,h){
var rowArea=0;
for(var i=0;i<row.length;i++)rowArea+=row[i].area;
if(rowArea<=0)return;
var off=0;
if(w>=h){
var rowWidth=rowArea/h;
for(var a=0;a<row.length;a++){
var cellH=row[a].area/rowWidth;
row[a].data.rect={x:x,y:y+off,w:rowWidth,h:cellH};
off+=cellH;}}
else{
var rowHeight=rowArea/w;
for(var b=0;b<row.length;b++){
var cellW=row[b].area/rowHeight;
row[b].data.rect={x:x+off,y:y,w:cellW,h:rowHeight};
off+=cellW;}}
}
function worstRatio(row,side){
var area=0;
for(var i=0;i<row.length;i++)area+=row[i].area;
if(side<=0||area<=0)return Infinity;
var thick=area/side;
var worst=0;
for(var j=0;j<row.length;j++){
var len=row[j].area/thick;
if(len<=0||thick<=0)continue;
var ratio=Math.max(thick/len,len/thick);
if(ratio>worst)worst=ratio;}
return worst;
}
function calcMaxRange(data){
if(CFG.colorRange==='fixed3')return 3;
if(CFG.colorRange==='fixed5')return 5;
if(CFG.colorRange==='fixed7')return 7;
if(CFG.colorRange==='custom')return CFG.customRange||5;
if(CFG.colorBy==='rangepos')return 50;
if(CFG.colorBy==='realpower')return 100;
if(CFG.colorBy==='realbuyavg')return 100;
var maxAbs=0;for(var i=0;i<data.length;i++){var av=Math.abs(data[i].colorVal);if(av>maxAbs)maxAbs=av;}
return Math.max(0.5,Math.ceil(maxAbs*2)/2);
}
function getColor(val,maxRange){
var ratio=Math.max(-1,Math.min(1,val/maxRange));
if(Math.abs(ratio)<0.01)return{bg:'#3d4450',fg:'#e5e7eb'};
var abs=Math.abs(ratio),h,s,l;
if(ratio>0){h=145;s=50+abs*40;l=38-abs*8;}
else{h=0;s=50+abs*40;l=38-abs*8;}
var fg=l<45?'#ffffff':'#111111';
return{bg:'hsl('+h+','+s+'%,'+l+'%)',fg:fg};
}
function fitCellContent(name,w,h){
var pad=2,availW=w-pad*2,availH=h-pad*2;
if(availW<10||availH<9)return{fsName:0,fsPct:0,showName:false,showPct:false};
var nameLen=Math.max(name.length,3);
var fsName=Math.min(availH*0.5,availW/(nameLen*0.5),13);
fsName=Math.floor(fsName);
var nameFits=fsName>=5&&availW>=10;
if(!nameFits){
var pctOnly=availH>=11&&availW>=14&&CFG.showPercent;
return{fsName:0,fsPct:pctOnly?Math.min(9,availH-2):0,showName:false,showPct:pctOnly};}
var fsPct=Math.max(5,Math.floor(fsName*0.72));
var pctFits=availH>=(fsName+fsPct+2)&&availW>=14&&CFG.showPercent;
return{fsName:nameFits?fsName:0,fsPct:pctFits?fsPct:0,showName:nameFits,showPct:pctFits};
}
function buildCandleHTML(key,d){
var tmin=d.tmin,tmax=d.tmax,py=d.py,pl=d.pl,pc=d.pc,pf=d.pf;
var pmin=d.pmin||tmin,pmax=d.pmax||tmax;
if(tmax<=tmin||!py)return'<div style="font-size:9px;color:#8b949e;padding:4px;">\u062F\u0627\u062F\u0647 \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A</div>';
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
var triangleCSS='',triLabel='';
if(dir===1){
triangleCSS='width:0;height:0;border-top:5px solid transparent;border-bottom:5px solid transparent;border-left:9px solid '+C_GOLD+';';
triLabel='\u0635\u0639\u0648\u062F\u06CC';
}else if(dir===-1){
triangleCSS='width:0;height:0;border-top:5px solid transparent;border-bottom:5px solid transparent;border-right:9px solid '+C_GOLD+';';
triLabel='\u0646\u0632\u0648\u0644\u06CC';
}else{
triangleCSS='width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:9px solid '+C_GOLD+';';
triLabel='\u062E\u0646\u062B\u06CC';}
var candleTT='<b>\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0642\u06CC\u0645\u062A\u06CC</b><br>'
+'\u062F\u06CC\u0631\u0648\u0632: '+fmtPrice(py)+'<br>'
+'\u0627\u0648\u0644\u06CC\u0646: '+(pf>0?fmtPrice(pf):'-')+(pctFirst!==null?' ('+fmtPct(pctFirst)+')':'')+'<br>'
+'\u0622\u062E\u0631\u06CC\u0646: '+fmtPrice(pl)+' ('+fmtPct(pctLast)+')<br>'
+'\u067E\u0627\u06CC\u0627\u0646\u06CC: '+fmtPrice(pc)+' ('+fmtPct(pctClose)+')<br>'
+'\u062D\u0631\u06A9\u062A \u06F6\u06F0\u062B: '+triLabel;
var h='<div style="position:relative;height:64px;margin:4px 0;background:linear-gradient(180deg,#0d1117,#131a24);border-radius:8px;border:1px solid #21262d;direction:ltr;"'+ttAttr(candleTT)+'>';
h+='<div style="position:absolute;top:30px;left:10px;right:10px;height:1px;background:#30363d;"></div>';
h+='<div style="position:absolute;top:29px;left:'+pminPos+'%;width:'+(pmaxPos-pminPos)+'%;height:2px;background:'+cBody+';opacity:0.5;border-radius:1px;"></div>';
h+='<div style="position:absolute;top:14px;height:32px;left:calc('+wickCenter+'% - 0.5px);width:1px;background:'+cBody+';opacity:0.7;"></div>';
h+='<div style="position:absolute;top:22px;height:16px;left:calc('+bodyL+'% - 2px);width:calc('+bodyW+'% + 4px);min-width:5px;background:linear-gradient(180deg,'+cBody+','+(isUp?'#009624':'#c62828')+');border-radius:3px;border:1px solid rgba(255,255,255,0.15);box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>';
h+='<div style="position:absolute;top:42px;left:calc('+pcPos+'% - 5px);width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:7px solid '+C_GOLD+';"></div>';
if(pfPos!==null)h+='<div style="position:absolute;top:26px;width:8px;height:8px;border-radius:50%;background:#ffa726;left:calc('+pfPos+'% - 4px);border:1.5px solid #fff;z-index:2;"></div>';
h+='<div style="position:absolute;top:26px;left:calc('+plPos+'% - 5px);'+triangleCSS+'z-index:3;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.5));"></div>';
h+='<div style="position:absolute;top:14px;bottom:14px;left:'+pyPos+'%;width:1.5px;background:'+C_WARN+';opacity:0.9;"></div>';
h+='<span style="position:absolute;bottom:2px;left:6px;font-size:7px;color:'+C_DOWN+';">'+fmtPrice(tmin)+'</span>';
h+='<span style="position:absolute;bottom:2px;right:6px;font-size:7px;color:'+C_UP+';">'+fmtPrice(tmax)+'</span>';
h+='</div>';
h+='<div style="display:flex;justify-content:center;gap:10px;font-size:8px;margin-top:2px;flex-wrap:wrap;">';
h+='<span style="color:#8b949e;">\u0627\u0648\u0644\u06CC\u0646: <b style="color:'+(pctFirst!==null?(pctFirst>=0?C_UP:C_DOWN):'#8b949e')+';">'+(pctFirst!==null?fmtPct(pctFirst):'-')+'</b></span>';
h+='<span style="color:#8b949e;">\u067E\u0627\u06CC\u0627\u0646\u06CC: <b style="color:'+(pctClose>=0?C_UP:C_DOWN)+';">'+fmtPct(pctClose)+'</b></span>';
h+='<span style="color:#8b949e;">\u0622\u062E\u0631\u06CC\u0646: <b style="color:'+(pctLast>=0?C_UP:C_DOWN)+';">'+fmtPct(pctLast)+'</b></span>';
h+='</div>';
return h;
}
function buildQueueBar(label,pct,val,side,compact){
var color=side==='buy'?C_QB:C_QS;
var active=pct>0;
var h='<div style="flex:1;min-width:110px;">';
h+='<div style="display:flex;justify-content:space-between;font-size:8px;color:#8b949e;margin-bottom:2px;">';
h+='<span style="color:'+color+';">'+label+'</span>';
h+='<span><b style="color:'+(active?color:'#8b949e')+';">'+pct+'\u066A</b> '+fmtMoney(active?val:0)+'</span></div>';
h+='<div style="height:'+(compact?'12px':'16px')+';background:#21262d;border-radius:8px;overflow:hidden;position:relative;border:1px solid '+(active?color:'#3d4450')+';">';
h+='<div style="position:absolute;top:0;bottom:0;right:0;width:'+pct+'%;background:'+color+';transition:width 0.5s;opacity:'+(active?'1':'0.35')+';border-radius:8px;"></div>';
h+='</div></div>';
return h;
}
function addWatchSymbol(key){
if(ST.watchlist.indexOf(key)!==-1){showToast('\u0642\u0628\u0644\u0627\u064B \u0627\u0636\u0627\u0641\u0647 \u0634\u062F\u0647','#d29922');return;}
if(ST.watchlist.length>=10){showToast('\u062D\u062F\u0627\u06A9\u062B\u0631 \u06F1\u06F0 \u0646\u0645\u0627\u062F','#da3633');return;}
ST.watchlist.push(key);saveUserPrefs();renderWatchTab();updateWatchCount();
}
function removeWatchSymbol(key){
var idx=ST.watchlist.indexOf(key);
if(idx!==-1)ST.watchlist.splice(idx,1);
delete ST.watchNotifs[key];delete ST.watchThresholds[key];
saveUserPrefs();renderWatchTab();updateWatchCount();
}
function updateWatchCount(){var c=el('hm-watch-count');if(c)c.textContent=ST.watchlist.length+'/\u06F1\u06F0 \u0646\u0645\u0627\u062F';}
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
h+='<span style="font-size:'+(compact?'10px':'11px')+';color:#e6edf3;">'+fmtPrice(pl)+' \u0631\u06CC\u0627\u0644</span>';
h+='<span style="font-size:'+(compact?'10px':'11px')+';color:'+upDown+';font-weight:bold;">'+fmtPct(plp)+'</span>';
if(opts&&opts.showNotif){
h+='<span style="font-size:9px;display:flex;align-items:center;gap:3px;margin-right:auto;color:#8b949e;cursor:help;"><input type="checkbox" data-watch-notif="'+key+'" '+notifOn+'> \uD83D\uDD14</span>';}
if(opts&&opts.showRemove)h+='<button class="hm-btn" data-watch-remove="'+key+'" style="width:22px;height:22px;font-size:11px;color:#ff1744;">\u2715</button>';
if(opts&&opts.showQEx)h+='<button class="hm-btn" data-qex="'+key+'" data-qex-side="'+(opts.qSide||'buy')+'" style="width:22px;height:22px;font-size:11px;color:#ff1744;margin-right:auto;">\u2212</button>';
h+='</div>';
if(opts&&opts.showNotif){
var hasTh=thVal&&parseInt(thVal,10)>0;
var thBg=hasTh?'rgba(255,215,0,0.15)':'rgba(255,255,255,0.03)';
var thBorder=hasTh?'1px solid rgba(255,215,0,0.5)':'1px solid rgba(255,255,255,0.1)';
h+='<div style="display:flex;align-items:center;gap:6px;background:'+thBg+';border:'+thBorder+';border-radius:8px;padding:4px 8px;margin:6px 0;">';
h+='<span style="font-size:14px;">\uD83D\uDD14</span>';
h+='<span style="font-size:10px;color:#e3b341;font-weight:bold;">\u0622\u0633\u062A\u0627\u0646\u0647 \u0647\u0634\u062F\u0627\u0631 \u0635\u0641:</span>';
h+='<input type="number" data-watch-th="'+key+'" value="'+thVal+'" min="0" max="100" placeholder="\u066A" style="width:55px;background:#21262d;border:1px solid #30363d;color:#e3b341;border-radius:4px;padding:3px 6px;font-size:11px;font-weight:bold;">';
h+='<span style="font-size:9px;color:#8b949e;">\u066A \u0627\u0632 \u062D\u062F\u0627\u06A9\u062B\u0631 \u0635\u0641</span>';
if(hasTh)h+='<span style="font-size:9px;color:#00c853;font-weight:bold;">\u2713 \u0641\u0639\u0627\u0644</span>';
h+='</div>';}
if(opts&&opts.rankBadge){
var speedLabel=opts.tvElapsedSec<60?('\u0628\u0631 \u0627\u0633\u0627\u0633 '+Math.round(opts.tvElapsedSec)+' \u062B\u0627\u0646\u06CC\u0647'):'\u062F\u0631 \u06F6\u06F0 \u062B\u0627\u0646\u06CC\u0647';
h+='<div style="display:inline-block;background:#1f6feb;color:#fff;border-radius:6px;padding:1px 8px;font-size:10px;margin:3px 0;">\u0631\u062A\u0628\u0647 '+opts.rankBadge+' \u2014 '+fmtMoneyPerMin(opts.tvSpeed||0)+' '+speedLabel+'</div>';}
if(opts&&opts.queueInfo)h+='<div style="font-size:10px;color:'+(opts.queueInfo.side==='buy'?C_QB:C_QS)+';margin:3px 0;">'+opts.queueInfo.html+'</div>';
h+=buildCandleHTML(key,{tmin:tmin,tmax:tmax,py:py,pl:pl,pc:pc,pf:pf,pmin:pmin,pmax:pmax});
h+='<div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;">';
if(peakBuy>0){
var buyPct=q.buyQ?Math.min(100,Math.round(q.buyVal/peakBuy*100)):0;
h+=buildQueueBar('\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F',buyPct,q.buyQ?q.buyVal:0,'buy',compact);}
if(peakSell>0){
var sellPct=q.sellQ?Math.min(100,Math.round(q.sellVal/peakSell*100)):0;
h+=buildQueueBar('\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634',sellPct,q.sellQ?q.sellVal:0,'sell',compact);}
if(peakBuy===0&&peakSell===0)h+='<span style="font-size:9px;color:#8b949e;">\u0635\u0641\u06CC \u062B\u0628\u062A \u0646\u0634\u062F\u0647</span>';
h+='</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin-top:6px;font-size:9px;color:#c9d1d9;">';
if(h60){
var elapsedLabel=h60.elapsedSec<60?(' ('+Math.round(h60.elapsedSec)+' \u062B\u0627\u0646\u06CC\u0647)'):' (\u06F6\u06F0 \u062B\u0627\u0646\u06CC\u0647)';
h+='<span>\u062A\u063A\u06CC\u06CC\u0631 \u0642\u06CC\u0645\u062A'+elapsedLabel+': <b style="color:'+(h60.plChange>=0?C_UP:C_DOWN)+';">'+fmtPct(h60.plChange)+'</b></span>';
h+='<span>\u0633\u0631\u0639\u062A: <b style="color:#58a6ff;">'+fmtSpeed(h60.speed)+'</b></span>';
h+='<span>\u062D\u062C\u0645: <b>'+fmtVol(h60.volChange)+'</b></span>';
h+='<span>\u0627\u0631\u0632\u0634/\u062F\u0642\u06CC\u0642\u0647: <b style="color:#e3b341;">'+fmtMoneyPerMin(h60.tvalPerMin)+'</b></span>';}
else h+='<span style="grid-column:1/3;color:#8b949e;">\u062F\u0631 \u062D\u0627\u0644 \u062C\u0645\u0639\u200C\u0622\u0648\u0631\u06CC...</span>';
if(mc>0)h+='<span style="grid-column:1/3;color:#6e7681;">\u0627\u0631\u0632\u0634 \u0628\u0627\u0632\u0627\u0631: '+fmtMoney(mc)+'</span>';
h+='</div></div>';
return h;
}
function renderWatchTab(){
var list=el('hm-watch-list');if(!list)return;
if(ST.watchlist.length===0){
list.style.display='block';
list.innerHTML='<div style="text-align:center;color:#8b949e;padding:30px;">\u0646\u0645\u0627\u062F\u06CC \u0627\u0646\u062A\u062E\u0627\u0628 \u0646\u0634\u062F\u0647</div>';return;}
var n=ST.watchlist.length,compact=n>=5,cols=n<=2?1:2;
list.style.display='grid';
list.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
list.style.gap='8px';
var html='';
for(var i=0;i<ST.watchlist.length;i++)html+=buildSymbolCard(ST.watchlist[i],{compact:compact,showNotif:true,showRemove:true});
list.innerHTML=html;
}
function setQWatchMode(mode){
ST.qwatchMode=mode;saveUserPrefs();
var btns=document.querySelectorAll('[data-qw-mode]');
for(var i=0;i<btns.length;i++)btns[i].style.background=btns[i].getAttribute('data-qw-mode')===mode?'#1f6feb':'#21262d';
ST.qwatchLastHash='';renderQWatchTab(true);
}
function collectQueueData(){
var keys=Object.keys(mw.AllRows),peaks=getQPeaksCached();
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
return{buy:buyList,sell:sellList,destroyed:destroyedList};
}
function renderQWatchTab(force){
var container=el('hm-qwatch-grid');if(!container)return;
var data=collectQueueData();
var mode=ST.qwatchMode;
var buyKeys=[],sellKeys=[],fb,fs,sb,ss,rb,rs,db,ds,i;
if(mode==='falling'){
fb=data.buy.filter(function(x){return x.remain>=QWATCH_MIN_REMAIN&&x.remain<100&&ST.qwatchExcludedBuy.indexOf(x.key)===-1;});
fb.sort(function(a,b){return a.remain-b.remain;});fb=fb.slice(0,20);
fs=data.sell.filter(function(x){return x.remain>=QWATCH_MIN_REMAIN&&x.remain<100&&ST.qwatchExcludedSell.indexOf(x.key)===-1;});
fs.sort(function(a,b){return a.remain-b.remain;});fs=fs.slice(0,20);
for(i=0;i<fb.length;i++)buyKeys.push(fb[i].key);
for(i=0;i<fs.length;i++)sellKeys.push(fs[i].key);}
else if(mode==='strongest'){
sb=data.buy.slice();sb.sort(function(a,b){return b.val-a.val;});sb=sb.slice(0,20);
ss=data.sell.slice();ss.sort(function(a,b){return b.val-a.val;});ss=ss.slice(0,20);
for(i=0;i<sb.length;i++)buyKeys.push(sb[i].key);
for(i=0;i<ss.length;i++)sellKeys.push(ss[i].key);}
else if(mode==='relative'){
rb=data.buy.slice();rb.sort(function(a,b){return Math.abs(b.rel)-Math.abs(a.rel);});rb=rb.slice(0,20);
rs=data.sell.slice();rs.sort(function(a,b){return Math.abs(b.rel)-Math.abs(a.rel);});rs=rs.slice(0,20);
for(i=0;i<rb.length;i++)buyKeys.push(rb[i].key);
for(i=0;i<rs.length;i++)sellKeys.push(rs[i].key);}
else{
db=data.destroyed.filter(function(x){return x.side==='buy';});
db.sort(function(a,b){return b.gap-a.gap;});db=db.slice(0,20);
ds=data.destroyed.filter(function(x){return x.side==='sell';});
ds.sort(function(a,b){return b.gap-a.gap;});ds=ds.slice(0,20);
for(i=0;i<db.length;i++)buyKeys.push(db[i].key);
for(i=0;i<ds.length;i++)sellKeys.push(ds[i].key);}
var hash=mode+'|'+buyKeys.join(',')+'|'+sellKeys.join(',');
if(!force&&hash===ST.qwatchLastHash)return;
ST.qwatchLastHash=hash;
var scrollTop=container.scrollTop;
var html='';
if(mode==='falling'){
html+=renderQColumn('\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F \u062F\u0631 \u062D\u0627\u0644 \u0631\u06CC\u0632\u0634',C_QB,fb,'buy');
html+=renderQColumn('\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634 \u062F\u0631 \u062D\u0627\u0644 \u0631\u06CC\u0632\u0634',C_QS,fs,'sell');}
else if(mode==='strongest'){
html+=renderQColumn('\uD83D\uDFE2 \u0642\u0648\u06CC\u200C\u062A\u0631\u06CC\u0646 \u0635\u0641\u200C\u0647\u0627\u06CC \u062E\u0631\u06CC\u062F',C_QB,sb,'buy');
html+=renderQColumn('\uD83D\uDD34 \u0642\u0648\u06CC\u200C\u062A\u0631\u06CC\u0646 \u0635\u0641\u200C\u0647\u0627\u06CC \u0641\u0631\u0648\u0634',C_QS,ss,'sell');}
else if(mode==='relative'){
html+=renderQColumn('\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F \u0646\u0633\u0628\u062A \u0628\u0647 \u0627\u0631\u0632\u0634 \u0634\u0631\u06A9\u062A',C_QB,rb,'buy');
html+=renderQColumn('\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634 \u0646\u0633\u0628\u062A \u0628\u0647 \u0627\u0631\u0632\u0634 \u0634\u0631\u06A9\u062A',C_QS,rs,'sell');}
else{
html+=renderQColumn('\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F \u0646\u0627\u0628\u0648\u062F \u0634\u062F\u0647',C_QB,db,'buy');
html+=renderQColumn('\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634 \u0646\u0627\u0628\u0648\u062F \u0634\u062F\u0647',C_QS,ds,'sell');}
container.innerHTML=html;
container.scrollTop=scrollTop;
}
function renderQColumn(title,color,list,side){
var h='<div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;min-height:0;">';
h+='<div style="display:flex;align-items:center;justify-content:space-between;">';
h+='<b style="color:'+color+';font-size:12px;">'+title+'</b>';
h+='<span style="font-size:9px;color:#8b949e;">'+list.length+' \u0646\u0645\u0627\u062F</span></div>';
for(var i=0;i<list.length;i++){
var it=list[i],info='';
if(ST.qwatchMode==='falling')info='\u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647: <b>'+Math.round(it.remain)+'\u066A</b>';
else if(ST.qwatchMode==='strongest')info='\u0627\u0631\u0632\u0634: <b>'+fmtMoney(it.val)+'</b>';
else if(ST.qwatchMode==='relative')info='\u0646\u0633\u0628\u062A: <b>'+it.rel.toFixed(2)+'\u066A</b>';
else info='\u0642\u06CC\u0645\u062A \u0635\u0641: '+fmtPrice(it.qPrice)+' | \u0641\u0627\u0635\u0644\u0647: <b>'+it.gap.toFixed(2)+'\u066A</b>';
h+=buildSymbolCard(it.key,{compact:true,showQEx:true,qSide:side,queueInfo:{side:side,html:info}});}
if(list.length===0)h+='<div style="color:#8b949e;font-size:10px;text-align:center;padding:20px;">\u0645\u0648\u0631\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F</div>';
h+='</div>';
return h;
}
function calcTVList(){
var keys=Object.keys(mw.AllRows),results=[];
for(var i=0;i<keys.length;i++){
var key=keys[i];
if(!isSymbolVisible(key))continue;
var h60=getHist60(key);
if(!h60||h60.tvalChange<=0)continue;
results.push({key:key,tvalSpeed:h60.tvalChange,tvalPerMin:h60.tvalPerMin,elapsedSec:h60.elapsedSec});}
results.sort(function(a,b){return b.tvalSpeed-a.tvalSpeed;});
ST.tvList=results.slice(0,10);
}
function renderTVTab(force){
var list=el('hm-tv-list');if(!list)return;
var now=Date.now();
if(!force&&(now-ST.lastTVRender)<2000)return;
ST.lastTVRender=now;
if((now-ST.lastTVCalc)>=10000){ST.lastTVCalc=now;calcTVList();}
var scrollTop=list.scrollTop,html='';
if(ST.tvList.length===0)html='<div style="text-align:center;color:#8b949e;padding:30px;">\u062F\u0631 \u062D\u0627\u0644 \u062C\u0645\u0639\u200C\u0622\u0648\u0631\u06CC \u062F\u0627\u062F\u0647</div>';
else{for(var i=0;i<ST.tvList.length;i++)html+=buildSymbolCard(ST.tvList[i].key,{compact:true,rankBadge:i+1,tvSpeed:ST.tvList[i].tvalPerMin,tvElapsedSec:ST.tvList[i].elapsedSec});}
list.innerHTML=html;
list.scrollTop=scrollTop;
}
function calcTV2List(){
var keys=Object.keys(mw.AllRows),positives=[],negatives=[];
for(var i=0;i<keys.length;i++){
var key=keys[i];
if(!isSymbolVisible(key))continue;
var r=mw.AllRows[key];
var h60=getHist60(key);
var tvalPerMin=0;
if(h60)tvalPerMin=h60.tvalPerMin;
else tvalPerMin=parseFloat(r.tval)||0;
var plp=parseFloat(r.plp)||0;
var q=getQueueInfo(r);
var item={key:key,name:r.l18||'',raw:r,tvalPerMin:tvalPerMin,plChange:plp,
plp:plp,buyQ:q.buyQ,sellQ:q.sellQ,buyVal:q.buyVal,sellVal:q.sellVal};
if(plp>0.01)positives.push(item);
else if(plp<-0.01)negatives.push(item);}
positives.sort(function(a,b){return b.tvalPerMin-a.tvalPerMin;});
negatives.sort(function(a,b){return b.tvalPerMin-a.tvalPerMin;});
return{positives:positives.slice(0,10),negatives:negatives.slice(0,10)};
}
function buildTV2Cell(item){
var key=item.key,name=item.name,plChange=item.plChange;
var buyQ=item.buyQ,sellQ=item.sellQ;
var isGreen,isRed;
if(plChange>0.01){isGreen=true;isRed=false;}
else if(plChange<-0.01){isGreen=false;isRed=true;}
else{if(buyQ){isGreen=false;isRed=true;}
else if(sellQ){isGreen=true;isRed=false;}
else{isGreen=false;isRed=false;}}
var bg=isGreen?'rgba(0,200,83,0.15)':(isRed?'rgba(255,23,68,0.15)':'rgba(139,148,158,0.1)');
var border=isGreen?C_UP:(isRed?C_DOWN:'#8b949e');
var textCol=isGreen?C_UP:(isRed?C_DOWN:'#8b949e');
var h='<div class="hm-tv2-cell" data-tv2key="'+key+'" style="background:'+bg+';border:1px solid '+border+';border-radius:8px;padding:6px 8px;min-height:50px;cursor:pointer;">';
h+='<div style="display:flex;align-items:center;justify-content:space-between;">';
h+='<b style="color:'+textCol+';font-size:11px;">'+name+'</b>';
h+='<span style="font-size:9px;color:'+C_WARN+';">'+fmtMoneyPerMin(item.tvalPerMin)+'</span>';
h+='</div>';
h+='<div style="font-size:9px;color:'+textCol+';margin-top:2px;">'+fmtPct(plChange)+'</div>';
if(buyQ||sellQ){
var peaks=getQPeaksCached();
var pk=peaks[key]||{};
var side=buyQ?'buy':'sell';
var curVal=buyQ?item.buyVal:item.sellVal;
var peak=Math.max(pk[side==='buy'?'bv':'sv']||0,ST.queueMax[key+'_'+side]||0,curVal);
if(curVal>0)ST.queueMax[key+'_'+side]=Math.max(ST.queueMax[key+'_'+side]||0,curVal);
var pct=peak>0?Math.round(curVal/peak*100):100;
var cylColor=buyQ?C_UP:C_DOWN;
var cylLabel=buyQ?'\u0635\u0641 \u062E\u0631\u06CC\u062F':'\u0635\u0641 \u0641\u0631\u0648\u0634';
h+='<div style="margin-top:4px;">';
h+='<div style="display:flex;justify-content:space-between;font-size:8px;color:#8b949e;">';
h+='<span style="color:'+cylColor+';">'+cylLabel+'</span>';
h+='<span style="color:'+cylColor+';">'+pct+'\u066A</span></div>';
h+='<div style="height:10px;background:#21262d;border-radius:5px;overflow:hidden;position:relative;">';
h+='<div style="position:absolute;top:0;bottom:0;right:0;width:'+pct+'%;background:'+cylColor+';border-radius:5px;"></div>';
h+='</div></div>';}
h+='</div>';
return h;
}
function renderTV2Tab(force){
var container=el('hm-tv2-grid');if(!container)return;
var now=Date.now();
var needNewList=force||!ST.tv2Symbols||((now-(ST.lastTV2Calc||0))>=60000);
if(needNewList){
ST.lastTV2Calc=now;
var result=calcTV2List();
if(!ST.tv2Locks)ST.tv2Locks={};
var newLocks={};
var lockedPos=[],lockedNeg=[];
var lk;
for(lk in ST.tv2Locks){
if(ST.tv2Locks.hasOwnProperty(lk)&&lk.indexOf('_side')===-1&&(now-ST.tv2Locks[lk])<60000){
if(ST.tv2Locks[lk+'_side']==='pos')lockedPos.push(lk);
else lockedNeg.push(lk);}}
var finalPos=[],finalNeg=[];
for(var lp=0;lp<lockedPos.length&&finalPos.length<10;lp++){
var found=null;
for(var fp=0;fp<result.positives.length;fp++){
if(result.positives[fp].key===lockedPos[lp]){found=result.positives[fp];break;}}
if(!found){
var r2=mw.AllRows[lockedPos[lp]];
if(r2&&isSymbolVisible(lockedPos[lp])){
var plp2=parseFloat(r2.plp)||0;
if(plp2>0.01){
var q2=getQueueInfo(r2);
found={key:lockedPos[lp],name:r2.l18||'',raw:r2,tvalPerMin:0,plChange:plp2,
plp:plp2,buyQ:q2.buyQ,sellQ:q2.sellQ,buyVal:q2.buyVal,sellVal:q2.sellVal};}}}
if(found&&found.plp>0.01)finalPos.push(found);}
for(var ln=0;ln<lockedNeg.length&&finalNeg.length<10;ln++){
var found2=null;
for(var fn=0;fn<result.negatives.length;fn++){
if(result.negatives[fn].key===lockedNeg[ln]){found2=result.negatives[fn];break;}}
if(!found2){
var r3=mw.AllRows[lockedNeg[ln]];
if(r3&&isSymbolVisible(lockedNeg[ln])){
var plp3=parseFloat(r3.plp)||0;
if(plp3<-0.01){
var q3=getQueueInfo(r3);
found2={key:lockedNeg[ln],name:r3.l18||'',raw:r3,tvalPerMin:0,plChange:plp3,
plp:plp3,buyQ:q3.buyQ,sellQ:q3.sellQ,buyVal:q3.buyVal,sellVal:q3.sellVal};}}}
if(found2&&found2.plp<-0.01)finalNeg.push(found2);}
for(var p=0;p<result.positives.length&&finalPos.length<10;p++){
var chk=false;
for(var c1=0;c1<finalPos.length;c1++){if(finalPos[c1].key===result.positives[p].key){chk=true;break;}}
if(!chk)finalPos.push(result.positives[p]);}
for(var n=0;n<result.negatives.length&&finalNeg.length<10;n++){
var chk2=false;
for(var c2=0;c2<finalNeg.length;c2++){if(finalNeg[c2].key===result.negatives[n].key){chk2=true;break;}}
if(!chk2)finalNeg.push(result.negatives[n]);}
for(var f1=0;f1<finalPos.length;f1++){
newLocks[finalPos[f1].key]=ST.tv2Locks[finalPos[f1].key]||now;
newLocks[finalPos[f1].key+'_side']='pos';}
for(var f2=0;f2<finalNeg.length;f2++){
newLocks[finalNeg[f2].key]=ST.tv2Locks[finalNeg[f2].key]||now;
newLocks[finalNeg[f2].key+'_side']='neg';}
ST.tv2Locks=newLocks;
ST.tv2Symbols={positives:finalPos,negatives:finalNeg};
}
if(!ST.tv2Symbols)return;
var pos=ST.tv2Symbols.positives;
var neg=ST.tv2Symbols.negatives;
for(var u1=0;u1<pos.length;u1++){
var rk1=pos[u1].key;
var rr1=mw.AllRows[rk1];
if(!rr1)continue;
var h60_1=getHist60(rk1);
pos[u1].tvalPerMin=h60_1?h60_1.tvalPerMin:(parseFloat(rr1.tval)||0);
pos[u1].plChange=parseFloat(rr1.plp)||0;
pos[u1].plp=parseFloat(rr1.plp)||0;
var q1=getQueueInfo(rr1);
pos[u1].buyQ=q1.buyQ;pos[u1].sellQ=q1.sellQ;
pos[u1].buyVal=q1.buyVal;pos[u1].sellVal=q1.sellVal;}
for(var u2=0;u2<neg.length;u2++){
var rk2=neg[u2].key;
var rr2=mw.AllRows[rk2];
if(!rr2)continue;
var h60_2=getHist60(rk2);
neg[u2].tvalPerMin=h60_2?h60_2.tvalPerMin:(parseFloat(rr2.tval)||0);
neg[u2].plChange=parseFloat(rr2.plp)||0;
neg[u2].plp=parseFloat(rr2.plp)||0;
var q2b=getQueueInfo(rr2);
neg[u2].buyQ=q2b.buyQ;neg[u2].sellQ=q2b.sellQ;
neg[u2].buyVal=q2b.buyVal;neg[u2].sellVal=q2b.sellVal;}
var html='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;height:100%;">';
html+='<div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;">';
html+='<div style="text-align:center;font-size:11px;font-weight:bold;color:'+C_UP+';padding:4px;">\uD83D\uDFE2 \u0645\u062B\u0628\u062A\u200C\u0647\u0627 \u2014 \u0628\u0627\u0644\u0627\u062A\u0631\u06CC\u0646 \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A \u06F6\u06F0\u062B</div>';
for(var rp=0;rp<pos.length;rp++)html+=buildTV2Cell(pos[rp]);
if(pos.length===0)html+='<div style="color:#8b949e;font-size:10px;text-align:center;padding:20px;">\u0645\u0648\u0631\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F</div>';
html+='</div>';
html+='<div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;">';
html+='<div style="text-align:center;font-size:11px;font-weight:bold;color:'+C_DOWN+';padding:4px;">\uD83D\uDD34 \u0645\u0646\u0641\u06CC\u200C\u0647\u0627 \u2014 \u0628\u0627\u0644\u0627\u062A\u0631\u06CC\u0646 \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A \u06F6\u06F0\u062B</div>';
for(var rn=0;rn<neg.length;rn++)html+=buildTV2Cell(neg[rn]);
if(neg.length===0)html+='<div style="color:#8b949e;font-size:10px;text-align:center;padding:20px;">\u0645\u0648\u0631\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F</div>';
html+='</div>';
html+='</div>';
var scrollTop=container.scrollTop;
container.innerHTML=html;
container.scrollTop=scrollTop;
ST.lastTV2Render=now;
}
function openSymbolListModal(){
var modal=el('hm-symbol-modal');if(!modal)return;
modal.style.display='flex';ST.modalOpen=true;
ST.modalSelection=ST.watchlist.slice();
renderModalList('');
}
function closeSymbolListModal(){var modal=el('hm-symbol-modal');if(!modal)return;modal.style.display='none';ST.modalOpen=false;}
function renderModalList(query){
var listEl=el('hm-modal-list');if(!listEl)return;
var keys=Object.keys(mw.AllRows),matches=[];
for(var i=0;i<keys.length;i++){
var key=keys[i];
if(!isSymbolVisible(key))continue;
var r=mw.AllRows[key];
var name=(r.l18||''),full=(r.l30||'');
if(query&&(name+' '+full).indexOf(query)===-1)continue;
matches.push({key:key,name:name,full:full});}
var html='';
for(var m=0;m<matches.length;m++){
var checked=ST.modalSelection.indexOf(matches[m].key)!==-1?'checked':'';
html+='<label style="display:flex;align-items:center;gap:8px;padding:5px 8px;cursor:pointer;border-bottom:1px solid #21262d;font-size:10px;">';
html+='<input type="checkbox" data-modal-check="'+matches[m].key+'" '+checked+'>';
html+='<b style="color:#58a6ff;">'+matches[m].name+'</b>';
html+='<span style="color:#8b949e;">'+matches[m].full+'</span></label>';}
if(matches.length===0)html='<div style="padding:15px;text-align:center;color:#8b949e;">\u0646\u0645\u0627\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F</div>';
listEl.innerHTML=html;
updateModalCount();
}
function updateModalCount(){var c=el('hm-modal-count');if(c)c.textContent=ST.modalSelection.length+'/\u06F1\u06F0 \u0627\u0646\u062A\u062E\u0627\u0628 \u0634\u062F\u0647';}
function applyModalSelection(){
ST.watchlist=ST.modalSelection.slice();
saveUserPrefs();closeSymbolListModal();
renderWatchTab();updateWatchCount();
}
function buildMarketFilterHTML(){
var h='';
for(var i=0;i<SITE_FILTERS.length;i++){
var f=SITE_FILTERS[i];
var checked=ST.siteFilterState[f.short]?'checked':'';
h+='<label class="hm-dd-item"><input type="checkbox" data-site-filter="'+f.short+'" '+checked+'> '+f.label+'</label>';}
return h;
}
function showSymbolContextMenu(e,key){
e.preventDefault();e.stopPropagation();
ST.contextMenuKey=key;
var menu=el('hm-context-menu');if(!menu)return;
var r=mw.AllRows[key];
var name=r?r.l18:key;
menu.innerHTML='<div style="padding:6px 12px;font-weight:bold;color:#58a6ff;border-bottom:1px solid #30363d;font-size:11px;">'+name+'</div>'
+'<div class="hm-ctx-item" data-ctx-action="watch">\u0627\u0641\u0632\u0648\u062F\u0646 \u0628\u0647 \u062F\u06CC\u062F\u0647\u200C\u0628\u0627\u0646 \uD83D\uDC41\uFE0F</div>'
+'<div class="hm-ctx-item" data-ctx-action="hide" style="color:#ff6b6b;">\u062D\u0630\u0641 \u0627\u0632 \u0646\u0642\u0634\u0647 \u0628\u0627\u0632\u0627\u0631 \u2716</div>';
menu.style.display='block';
var mw2=el('tse-hm-wrap');
var wr=mw2.getBoundingClientRect();
var mx=e.clientX-wr.left,my=e.clientY-wr.top;
menu.style.left=Math.min(mx,wr.width-180)+'px';
menu.style.top=Math.min(my,wr.height-100)+'px';
}
function hideContextMenu(){
var menu=el('hm-context-menu');if(menu)menu.style.display='none';
ST.contextMenuKey=null;
}
function hideSymbolFromMap(key){
if(ST.hiddenSymbols.indexOf(key)===-1){
ST.hiddenSymbols.push(key);
saveHiddenSymbols();saveUserPrefs();
showToast('\u0646\u0645\u0627\u062F \u062D\u0630\u0641 \u0634\u062F. \u0628\u0631\u06AF\u0631\u062F\u0627\u0646\u062F\u0646 \u0627\u0632 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u2699\uFE0F','#d29922');
render();}
}
function restoreHiddenSymbols(){
ST.hiddenSymbols=[];saveHiddenSymbols();saveUserPrefs();
showToast('\u0646\u0645\u0627\u062F\u0647\u0627\u06CC \u062D\u0630\u0641 \u0634\u062F\u0647 \u0628\u0631\u06AF\u0634\u062A\u0646\u062F','#238636');
render();
}
function buildUI(){
var wrap=document.createElement('div');wrap.id='tse-hm-wrap';
wrap.style.cssText='position:fixed;top:20px;left:20px;z-index:999999;width:92vw;max-width:1550px;height:88vh;max-height:960px;background:#0d1117;border:1px solid #30363d;border-radius:12px;box-shadow:0 25px 80px rgba(0,0,0,0.7);font-family:Tahoma,Arial,sans-serif;display:flex;flex-direction:column;overflow:hidden;direction:rtl;';
wrap.innerHTML='<div id="tse-hm-header" style="display:flex;align-items:center;gap:8px;padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;cursor:move;user-select:none;flex-wrap:wrap;"><span style="font-size:13px;font-weight:bold;color:#58a6ff;">\uD83D\uDDFA\uFE0F</span><div style="display:flex;gap:2px;"><button class="hm-tab hm-tab-active" id="hm-tab-map">\uD83D\uDDFA\uFE0F \u0646\u0642\u0634\u0647 \u0628\u0627\u0632\u0627\u0631</button><button class="hm-tab" id="hm-tab-value">\uD83D\uDCCA \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A</button><button class="hm-tab" id="hm-tab-watch">\uD83D\uDC41\uFE0F \u062F\u06CC\u062F\u0647\u200C\u0628\u0627\u0646</button><button class="hm-tab" id="hm-tab-qwatch">\uD83D\uDCC9 \u0635\u0641\u200C\u0628\u0627\u0646</button><button class="hm-tab" id="hm-tab-tv">\uD83D\uDCFA TV</button><button class="hm-tab" id="hm-tab-tv2">\uD83D\uDCFA TV2</button></div><span id="hm-alert-badge" style="display:none;align-items:center;gap:4px;background:#d29922;color:#000;padding:2px 10px;border-radius:6px;font-size:9px;font-weight:bold;">\u26A0\uFE0F <span id="hm-alert-text"></span></span><span id="hm-clock" style="font-size:10px;color:#8b949e;font-family:monospace;">--:--:--</span><span id="hm-count" style="font-size:10px;color:#8b949e;"></span><div style="margin-right:auto;display:flex;gap:5px;align-items:center;flex-wrap:wrap;"><button id="hm-btn-snapshot" class="hm-btn" style="width:auto;padding:0 10px;font-size:10px;">\u23F1\uFE0F \u0644\u062D\u0638\u0647 \u0627\u06A9\u0646\u0648\u0646</button><button id="hm-btn-snap60" class="hm-btn" style="width:auto;padding:0 10px;font-size:10px;">\u23F1\uFE0F \u06F6\u06F0 \u062B\u0627\u0646\u06CC\u0647</button><button id="hm-btn-q-all" class="hm-btn" style="width:auto;padding:0 8px;font-size:10px;">\uD83C\uDFAF \u0635\u0641\u200C\u0647\u0627</button><button id="hm-btn-q-buy" class="hm-btn" style="width:auto;padding:0 8px;font-size:10px;">\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F</button><button id="hm-btn-q-sell" class="hm-btn" style="width:auto;padding:0 8px;font-size:10px;">\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634</button><span id="hm-snapshot-time" style="font-size:9px;color:#58a6ff;"></span><button id="hm-btn-settings" class="hm-btn">\u2699\uFE0F</button><button id="hm-btn-minimize" class="hm-btn">\u2500</button><button id="hm-btn-fullscreen" class="hm-btn">\u26F6</button><button id="hm-btn-close" class="hm-btn">\u2715</button></div></div><div id="hm-symbol-alerts" style="display:none;background:#da3633;color:#fff;padding:6px 14px;font-size:10px;font-weight:bold;text-align:center;"></div><div id="tse-hm-toolbar" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:5px 14px;background:#161b22;border-bottom:1px solid #30363d;font-size:10px;color:#c9d1d9;"><div class="hm-dd" id="hm-dd-market"><button class="hm-dd-btn">\u0646\u0648\u0639 \u0628\u0627\u0632\u0627\u0631 \u25BE</button><div class="hm-dd-panel">'+buildMarketFilterHTML()+'</div></div><div class="hm-dd" id="hm-dd-group"><button class="hm-dd-btn">\u06AF\u0631\u0648\u0647\u200C\u0628\u0646\u062F\u06CC \u25BE</button><div class="hm-dd-panel"><label class="hm-dd-item"><input type="radio" name="hm-groupmode" value="grouped" checked> \u06AF\u0631\u0648\u0647\u200C\u0628\u0646\u062F\u06CC \u0635\u0646\u0627\u06CC\u0639</label><label class="hm-dd-item"><input type="radio" name="hm-groupmode" value="flat"> \u0628\u062F\u0648\u0646 \u06AF\u0631\u0648\u0647\u200C\u0628\u0646\u062F\u06CC</label><hr style="border-color:#30363d;margin:4px 0;"><label class="hm-dd-item"><input type="checkbox" id="hm-sort-size"> \u0686\u06CC\u062F\u0645\u0627\u0646 \u0633\u0627\u06CC\u0632\u06CC</label><label class="hm-dd-item"><input type="checkbox" id="hm-sort-color"> \u0686\u06CC\u062F\u0645\u0627\u0646 \u0631\u0646\u06AF\u06CC</label></div></div><label>\uD83D\uDCD0 \u0633\u0627\u06CC\u0632: <select id="hm-sizeby" class="hm-sel"><optgroup label="\u0628\u0627\u0632\u0627\u0631"><option value="tval">\u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A</option><option value="tvol">\u062D\u062C\u0645</option><option value="tno">\u062A\u0639\u062F\u0627\u062F</option><option value="mcap">\u0627\u0631\u0632\u0634 \u0628\u0627\u0632\u0627\u0631</option><option value="equal">\u0647\u0645\u200C\u0648\u0632\u0646</option></optgroup><optgroup label="\u062D\u0642\u06CC\u0642\u06CC"><option value="realbuy">\u062E\u0631\u06CC\u062F \u062D\u0642\u06CC\u0642\u06CC</option><option value="realsell">\u0641\u0631\u0648\u0634 \u062D\u0642\u06CC\u0642\u06CC</option><option value="realtotal">\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u062D\u0642\u06CC\u0642\u06CC</option><option value="buycount">\u062A\u0639\u062F\u0627\u062F \u062E\u0631\u06CC\u062F\u0627\u0631 \u062D\u0642\u06CC\u0642\u06CC</option><option value="realbuyavg">\u0633\u0631\u0627\u0646\u0647 \u062E\u0631\u06CC\u062F \u062D\u0642\u06CC\u0642\u06CC</option><option value="realpower">\u0642\u062F\u0631\u062A \u062D\u0642\u06CC\u0642\u06CC</option></optgroup><optgroup label="\u062D\u0642\u0648\u0642\u06CC"><option value="legalbuy">\u062E\u0631\u06CC\u062F \u062D\u0642\u0648\u0642\u06CC</option><option value="legalsell">\u0641\u0631\u0648\u0634 \u062D\u0642\u0648\u0642\u06CC</option><option value="legaltotal">\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u062D\u0642\u0648\u0642\u06CC</option></optgroup><optgroup label="\u0635\u0641"><option value="queuesize">\u0627\u0631\u0632\u0634 \u0635\u0641 \u0641\u0639\u0644\u06CC</option></optgroup><optgroup label="\u062A\u06A9\u0646\u06CC\u06A9\u0627\u0644 / \u0628\u0646\u06CC\u0627\u062F\u06CC"><option value="rangeval">\u0646\u0648\u0633\u0627\u0646 \u0631\u0648\u0632</option><option value="liquidity">\u0646\u0642\u062F\u0634\u0648\u0646\u062F\u06AF\u06CC \u066A</option><option value="companyprofit">\u0633\u0648\u062F \u0634\u0631\u06A9\u062A (TTM)</option><option value="pe">P/E (\u0645\u0639\u06A9\u0648\u0633)</option><option value="pc">\u0642\u06CC\u0645\u062A \u067E\u0627\u06CC\u0627\u0646\u06CC</option></optgroup></select></label><label style="display:inline-flex;align-items:center;gap:3px;font-size:10px;cursor:pointer;white-space:nowrap;"><input type="checkbox" id="hm-reverse-size"> \u0633\u0627\u06CC\u0632 \u0645\u0639\u06A9\u0648\u0633</label><label>\uD83C\uDFA8 \u0631\u0646\u06AF: <select id="hm-colorby" class="hm-sel"><option value="plp">\u066A \u0622\u062E\u0631\u06CC\u0646</option><option value="pcp">\u066A \u067E\u0627\u06CC\u0627\u0646\u06CC</option><option value="plvspc">\u0622\u062E\u0631 \u0627\u0632 \u067E\u0627\u06CC\u0627\u0646</option><option value="queue">\u0642\u062F\u0631\u062A \u0635\u0641</option><option value="legal">\u0646\u0633\u0628\u062A \u062D\u0642\u06CC\u0642\u06CC</option><option value="realpower">\u0642\u062F\u0631\u062A \u062D\u0642\u06CC\u0642\u06CC</option><option value="realbuyavg">\u0633\u0631\u0627\u0646\u0647 \u062E\u0631\u06CC\u062F \u062D\u0642\u06CC\u0642\u06CC</option><option value="fromhigh">\u0641\u0627\u0635\u0644\u0647 \u0627\u0632 \u0633\u0642\u0641</option><option value="queuecolor">\u062C\u0647\u062A \u0635\u0641</option><option value="queuesize">\u0634\u062F\u062A \u0627\u0631\u0632\u0634 \u0635\u0641</option><option value="rangepos">\u0645\u0648\u0642\u0639\u06CC\u062A \u062F\u0631 \u062F\u0627\u0645\u0646\u0647</option><option value="volatility">\u0646\u0648\u0633\u0627\u0646 \u0631\u0648\u0632 \u066A</option></select></label><label>\uD83D\uDCCF \u062F\u0627\u0645\u0646\u0647: <select id="hm-range" class="hm-sel"><option value="auto" selected>\u062E\u0648\u062F\u06A9\u0627\u0631</option><option value="fixed3">\u00B1\u06F3\u066A</option><option value="fixed5">\u00B1\u06F5\u066A</option><option value="fixed7">\u00B1\u06F7\u066A</option><option value="custom">\u0633\u0641\u0627\u0631\u0634\u06CC</option></select></label><input type="number" id="hm-custom-range" value="5" min="0.5" max="20" step="0.5" style="width:45px;display:none;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:2px 4px;font-size:10px;"><label>\uD83C\uDFED \u0635\u0646\u0639\u062A: <select id="hm-sector" class="hm-sel"><option value="" selected>\u0647\u0645\u0647 \u0635\u0646\u0627\u06CC\u0639</option></select></label></div><div id="tse-hm-mapview" style="flex:1;display:flex;flex-direction:column;overflow:hidden;min-height:0;"><div id="tse-hm-summary" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:5px 14px;background:linear-gradient(90deg,#0d1117,#101826);border-bottom:1px solid #21262d;font-size:10px;color:#c9d1d9;min-height:26px;"><span id="hm-sum-info" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;"></span></div><div id="tse-hm-body" style="flex:1;position:relative;overflow:hidden;background:#0d1117;min-height:0;"><div id="tse-hm-map" style="position:absolute;inset:0;padding:4px;"></div></div><div id="tse-hm-legend" style="display:flex;align-items:center;gap:8px;padding:6px 14px;background:#161b22;border-top:1px solid #30363d;font-size:9px;color:#8b949e;"><span>\u0645\u0646\u0641\u06CC</span><div style="flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,hsl(0,80%,35%),hsl(0,40%,50%),#3d4450,hsl(145,40%,50%),hsl(145,80%,35%));"></div><span>\u0645\u062B\u0628\u062A</span><span id="hm-range-label" style="margin-right:8px;color:#58a6ff;"></span><span style="color:'+C_REAL+';">\uD83D\uDD35 \u062D\u0642\u06CC\u0642\u06CC</span><span style="color:'+C_LEGAL+';">\uD83D\uDFE3 \u062D\u0642\u0648\u0642\u06CC</span><span id="hm-mode-label" style="margin-right:6px;color:#d29922;font-weight:bold;"></span></div></div><div id="tse-hm-valueview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;"><div id="hm-val-grid" style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:4px;padding:4px;min-height:0;"><div class="hm-panel"><div class="hm-panel-title" style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;">\uD83D\uDCC8 \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A \u0627\u0645\u0631\u0648\u0632 <button id="hm-btn-remove-outliers" class="hm-btn" style="width:auto;padding:0 10px;font-size:9px;">\uD83E\uDDF9 \u062D\u0630\u0641 \u067E\u0627\u0631\u0627\u0632\u06CC\u062A</button> <label style="display:flex;align-items:center;gap:3px;cursor:pointer;font-size:9px;"><input type="checkbox" id="hm-log-y"> \u0644\u06AF\u0627\u0631\u06CC\u062A\u0645\u06CC</label></div><div style="display:flex;align-items:center;gap:8px;padding:2px 8px;font-size:9px;color:#8b949e;flex-wrap:wrap;"><label style="display:flex;align-items:center;gap:3px;cursor:pointer;"><input type="radio" name="hm-intraday-mode" value="percent" checked> \u062F\u0631\u0635\u062F\u06CC</label><label style="display:flex;align-items:center;gap:3px;cursor:pointer;"><input type="radio" name="hm-intraday-mode" value="value"> \u0645\u0642\u062F\u0627\u0631\u06CC</label></div><div class="hm-cv-wrap"><canvas id="hm-cv-intraday"></canvas></div></div><div class="hm-panel"><div class="hm-panel-title">\uD83D\uDCCA \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A \u06F6 \u062F\u0642\u06CC\u0642\u0647\u200C\u0627\u06CC</div><div class="hm-cv-wrap"><canvas id="hm-cv-6min"></canvas></div></div><div class="hm-panel"><div class="hm-panel-title">\uD83D\uDFE2\uD83D\uDD34 \u0648\u0636\u0639\u06CC\u062A \u0635\u0641\u200C\u0647\u0627</div><div id="hm-queue-gauges" style="flex:1;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px;min-height:0;overflow:auto;flex-wrap:wrap;"></div></div><div class="hm-panel"><div class="hm-panel-title" style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;">\uD83D\uDCB0 \u0627\u0631\u0632\u0634 \u06A9\u0644 \u0628\u0627\u0632\u0627\u0631 <button id="hm-btn-mcap-outliers" class="hm-btn" style="width:auto;padding:0 10px;font-size:9px;">\uD83E\uDDF9 \u062D\u0630\u0641 \u067E\u0627\u0631\u0627\u0632\u06CC\u062A</button> <button id="hm-btn-mcap-daily" class="hm-btn" style="width:auto;padding:0 10px;font-size:9px;">\u0631\u0648\u0632\u0627\u0646\u0647</button> <button id="hm-btn-mcap-monthly" class="hm-btn" style="width:auto;padding:0 10px;font-size:9px;">\u0645\u0627\u0647\u0627\u0646\u0647</button></div><div style="display:flex;align-items:center;gap:6px;padding:2px 8px;font-size:9px;color:#8b949e;flex-wrap:wrap;"><span>\u0642\u06CC\u0645\u062A \u062F\u0644\u0627\u0631 (\u0631\u06CC\u0627\u0644):</span><input type="number" id="hm-usd-rate" value="'+ST.usdRate+'" min="1000" step="1000" style="width:85px;background:#21262d;border:1px solid #30363d;color:#e3b341;border-radius:4px;padding:2px 4px;font-size:10px;font-weight:bold;"><span id="hm-mcap-usd" style="color:#e3b341;font-weight:bold;"></span><span id="hm-tval-usd" style="color:#8b949e;"></span><span id="hm-turnover" style="color:#e3b341;font-weight:bold;"></span></div><div class="hm-cv-wrap"><canvas id="hm-cv-marketcap"></canvas></div></div></div></div><div id="tse-hm-watchview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;"><div style="padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><input id="hm-watch-search" placeholder="\u062C\u0633\u062A\u062C\u0648\u06CC \u0646\u0645\u0627\u062F..." style="flex:1;min-width:120px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:6px;padding:6px 10px;font-size:10px;font-family:Tahoma;"><button id="hm-btn-symbol-list" class="hm-btn" style="width:auto;padding:0 12px;font-size:10px;">\uD83D\uDCCB \u0644\u06CC\u0633\u062A \u0646\u0645\u0627\u062F\u0647\u0627</button><span style="font-size:9px;color:#8b949e;" id="hm-watch-count">\u06F0/\u06F1\u06F0 \u0646\u0645\u0627\u062F</span></div><div id="hm-watch-results" style="display:none;background:#21262d;border:1px solid #30363d;border-radius:6px;margin-top:4px;max-height:200px;overflow-y:auto;"></div></div><div id="hm-watch-list" style="flex:1;overflow-y:auto;padding:8px;"></div></div><div id="tse-hm-qwatchview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;"><div style="padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;"><div style="display:flex;gap:4px;flex-wrap:wrap;"><button class="hm-btn" data-qw-mode="falling" style="width:auto;padding:0 12px;font-size:10px;">\u0635\u0641\u200C\u0647\u0627\u06CC \u062F\u0631 \u062D\u0627\u0644 \u0631\u06CC\u0632\u0634</button><button class="hm-btn" data-qw-mode="strongest" style="width:auto;padding:0 12px;font-size:10px;">\u0642\u0648\u06CC\u200C\u062A\u0631\u06CC\u0646 \u0635\u0641\u200C\u0647\u0627</button><button class="hm-btn" data-qw-mode="relative" style="width:auto;padding:0 12px;font-size:10px;">\u0646\u0633\u0628\u062A \u0628\u0647 \u0627\u0631\u0632\u0634 \u0634\u0631\u06A9\u062A</button><button class="hm-btn" data-qw-mode="destroyed" style="width:auto;padding:0 12px;font-size:10px;">\u0635\u0641 \u0646\u0627\u0628\u0648\u062F \u0634\u062F\u0647</button></div><button id="hm-btn-qwatch-reset" class="hm-btn" style="width:auto;padding:0 14px;font-size:10px;">\u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC</button></div><div id="hm-qwatch-grid" style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px;overflow-y:auto;"></div></div><div id="tse-hm-tvview" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;"><div style="padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;"><b style="color:#58a6ff;font-size:12px;">\uD83D\uDCFA TV \u2014 \u06F1\u06F0 \u0646\u0645\u0627\u062F \u0628\u0631\u062A\u0631</b> <span style="font-size:9px;color:#8b949e;margin-right:8px;">\u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0647\u0631 \u06F1\u06F0 \u062B\u0627\u0646\u06CC\u0647</span></div><div id="hm-tv-list" style="flex:1;overflow-y:auto;padding:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;"></div></div><div id="tse-hm-tv2view" style="flex:1;display:none;flex-direction:column;overflow:hidden;min-height:0;"><div style="padding:8px 14px;background:#161b22;border-bottom:1px solid #30363d;"><b style="color:#58a6ff;font-size:12px;">\uD83D\uDCFA TV2 \u2014 \u06F1\u06F0 \u0645\u062B\u0628\u062A + \u06F1\u06F0 \u0645\u0646\u0641\u06CC</b> <span style="font-size:9px;color:#8b949e;margin-right:8px;">\u0628\u0627\u0644\u0627\u062A\u0631\u06CC\u0646 \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A \u06F6\u06F0 \u062B\u0627\u0646\u06CC\u0647 \u00B7 \u062C\u0627\u0628\u062C\u0627\u06CC\u06CC \u0647\u0631 \u06F6\u06F0 \u062B\u0627\u0646\u06CC\u0647</span></div><div id="hm-tv2-grid" style="flex:1;overflow-y:auto;padding:8px;"></div></div><div id="hm-symbol-modal" style="display:none;position:fixed;inset:0;z-index:1000004;background:rgba(0,0,0,0.7);align-items:center;justify-content:center;"><div style="background:#161b22;border:1px solid #30363d;border-radius:12px;width:420px;max-height:80vh;display:flex;flex-direction:column;box-shadow:0 25px 80px rgba(0,0,0,0.8);"><div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #30363d;"><span style="font-weight:bold;color:#58a6ff;font-size:13px;">\uD83D\uDCCB \u0627\u0646\u062A\u062E\u0627\u0628 \u0646\u0645\u0627\u062F</span><button id="hm-modal-close" class="hm-btn" style="width:26px;height:26px;">\u2715</button></div><div style="padding:8px 16px;"><input id="hm-modal-search" placeholder="\u062C\u0633\u062A\u062C\u0648..." style="width:100%;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:6px;padding:7px 10px;font-size:10px;font-family:Tahoma;box-sizing:border-box;"></div><div id="hm-modal-list" style="flex:1;overflow-y:auto;max-height:45vh;padding:0 8px;"></div><div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-top:1px solid #30363d;"><span id="hm-modal-count" style="font-size:10px;color:#8b949e;">\u06F0/\u06F1\u06F0</span><div style="display:flex;gap:6px;"><button id="hm-modal-cancel" class="hm-btn" style="width:auto;padding:0 14px;font-size:10px;">\u0627\u0646\u0635\u0631\u0627\u0641</button><button id="hm-modal-apply" class="hm-btn" style="width:auto;padding:0 14px;font-size:10px;background:#238636;border-color:#2ea043;">\u2713 \u0627\u0639\u0645\u0627\u0644</button></div></div></div></div><div id="hm-context-menu" style="display:none;position:absolute;z-index:1000005;background:#1c2128;border:1px solid #444c56;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,0.6);min-width:160px;overflow:hidden;"></div><style>#tse-hm-wrap:fullscreen{width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;top:0!important;left:0!important;border-radius:0!important;}.hm-btn{background:#21262d;border:1px solid #30363d;color:#c9d1d9;width:28px;height:28px;border-radius:6px;cursor:pointer;font-size:13px;display:flex;align-items:center;justify-content:center;transition:all 0.2s;}.hm-btn:hover{background:#30363d;border-color:#58a6ff;}.hm-tab{background:#21262d;border:1px solid #30363d;color:#8b949e;padding:5px 14px;border-radius:6px 6px 0 0;cursor:pointer;font-size:11px;font-family:Tahoma,Arial,sans-serif;transition:all 0.2s;border-bottom:none;}.hm-tab:hover{background:#30363d;color:#c9d1d9;}.hm-tab-active{background:#0d1117;color:#58a6ff;border-color:#30363d;border-bottom:1px solid #0d1117;font-weight:bold;}.hm-sel{background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px 6px;font-size:10px;font-family:Tahoma,Arial,sans-serif;}.hm-dd{position:relative;display:inline-block;}.hm-dd-btn{background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px 8px;font-size:10px;font-family:Tahoma,Arial,sans-serif;cursor:pointer;}.hm-dd-btn:hover{background:#30363d;border-color:#58a6ff;}.hm-dd-panel{display:none;position:absolute;top:100%;right:0;background:#21262d;border:1px solid #30363d;border-radius:6px;padding:6px;z-index:100;min-width:160px;box-shadow:0 8px 20px rgba(0,0,0,0.5);max-height:250px;overflow-y:auto;}.hm-dd.open .hm-dd-panel{display:block;}.hm-dd-item{display:flex;align-items:center;gap:4px;padding:3px 4px;font-size:10px;cursor:pointer;white-space:nowrap;border-radius:4px;}.hm-dd-item:hover{background:#30363d;}#hm-val-grid{min-height:0;}#hm-val-grid>.hm-panel{min-height:0;min-width:0;}.hm-panel{background:#161b22;border:1px solid #30363d;border-radius:8px;display:flex;flex-direction:column;overflow:hidden;padding:6px;}.hm-panel-title{font-size:9px;color:#58a6ff;font-weight:bold;margin-bottom:4px;text-align:center;flex:0 0 auto;}.hm-cv-wrap{flex:1;position:relative;min-height:0;min-width:0;}.hm-cv-wrap canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;}.hm-sector{position:absolute;border:1px solid #3a4250;border-radius:4px;background:rgba(255,255,255,0.015);overflow:hidden;box-sizing:border-box;}.hm-sector-label{font-size:9px;color:#b0bcc9;padding:1px 5px;height:13px;line-height:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(13,17,23,0.8);direction:rtl;text-align:right;cursor:pointer;}.hm-sector-label:hover{background:#1f6feb;color:#fff;}.hm-backbar{position:absolute;top:0;left:0;right:0;height:22px;line-height:22px;background:linear-gradient(90deg,#1f6feb33,#a371f733);border-bottom:1px solid #30363d;color:#58a6ff;font-size:11px;font-weight:bold;text-align:center;cursor:pointer;z-index:30;}.hm-backbar:hover{background:#1f6feb55;color:#fff;}.hm-cell{position:absolute;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;border-radius:2px;box-sizing:border-box;line-height:1.18;padding:1px 2px;transition:filter 0.12s;}.hm-cell:hover{filter:brightness(1.35);z-index:20;outline:1px solid rgba(255,255,255,0.7);}.hm-cell-name{font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;text-shadow:0 1px 3px rgba(0,0,0,0.9);font-family:Tahoma,Arial,sans-serif;}.hm-cell-pct{white-space:nowrap;overflow:hidden;max-width:100%;opacity:0.95;text-shadow:0 1px 2px rgba(0,0,0,0.8);font-family:Tahoma,Arial,sans-serif;}[data-tt]{cursor:help;}#tse-hm-tooltip{position:absolute;z-index:1000002;background:#1c2128;border:1px solid #444c56;border-radius:10px;padding:12px 16px;font-family:Tahoma,Arial,sans-serif;font-size:11px;color:#e6edf3;direction:rtl;box-shadow:0 15px 40px rgba(0,0,0,0.6);pointer-events:none;display:none;max-width:600px;min-width:320px;width:max-content;}.hm-tt-grid{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;font-size:10px;}.hm-tt-grid span{white-space:nowrap;}.hm-tt-grid .k{color:#8b949e;}.hm-info-tip{background:#0d1117;border:1px solid #30363d;border-radius:8px;padding:8px 12px;font-size:9px;color:#c9d1d9;max-width:320px;line-height:1.7;}.hm-info-tip b{color:#58a6ff;}#tse-hm-settings{position:fixed;z-index:1000003;background:#161b22;border:1px solid #30363d;border-radius:12px;padding:16px;font-family:Tahoma,Arial,sans-serif;font-size:11px;color:#c9d1d9;direction:rtl;box-shadow:0 20px 60px rgba(0,0,0,0.7);display:none;width:370px;max-height:85vh;overflow-y:auto;}.hm-set-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #21262d;}.hm-set-row label{color:#8b949e;}.hm-set-section{font-weight:bold;color:#58a6ff;margin:14px 0 8px;font-size:12px;border-bottom:2px solid #30363d;padding-bottom:4px;}.hm-hidden-item{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;margin:3px 0;background:#21262d;border-radius:6px;font-size:10px;}.hm-hidden-item .hm-remove{color:#ff1744;cursor:pointer;font-weight:bold;font-size:16px;line-height:1;padding:0 4px;border-radius:4px;}.hm-hidden-item .hm-remove:hover{background:rgba(255,23,68,0.2);}.hm-watch-result{padding:4px 8px;cursor:pointer;font-size:10px;border-bottom:1px solid #30363d;}.hm-watch-result:hover{background:#30363d;}.hm-ctx-item{padding:8px 14px;font-size:11px;cursor:pointer;font-family:Tahoma;}.hm-ctx-item:hover{background:#30363d;}</style>';
document.body.appendChild(wrap);
var tooltip=document.createElement('div');tooltip.id='tse-hm-tooltip';
wrap.appendChild(tooltip);
var settings=document.createElement('div');settings.id='tse-hm-settings';
settings.innerHTML='<div style="font-weight:bold;color:#58a6ff;margin-bottom:12px;font-size:14px;">\u2699\uFE0F \u062A\u0646\u0638\u06CC\u0645\u0627\u062A</div><div class="hm-set-section">\uD83D\uDDFA\uFE0F \u0646\u0645\u0627\u06CC\u0634 \u0646\u0642\u0634\u0647</div><div class="hm-set-row"><label>\u0646\u0645\u0627\u06CC\u0634 \u062F\u0631\u0635\u062F \u062F\u0627\u062E\u0644 \u0633\u0644\u0648\u0644</label><input type="checkbox" id="hm-set-pct" checked></div><div class="hm-set-row"><label>\u0646\u0645\u0627\u06CC\u0634 \u0628\u0631\u0686\u0633\u0628 \u0635\u0646\u0627\u06CC\u0639</label><input type="checkbox" id="hm-set-seclabel" checked></div><div class="hm-set-row"><label>\u062D\u062F\u0627\u0642\u0644 \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A</label><input type="number" id="hm-set-minval" value="0" min="0" step="1000000" style="width:110px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px;font-size:10px;"></div><div class="hm-set-row"><label>\u0641\u0627\u0635\u0644\u0647 \u0633\u0644\u0648\u0644\u200C\u0647\u0627</label><input type="number" id="hm-set-gap" value="1" min="0" max="8" style="width:60px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px;font-size:10px;"></div><div class="hm-set-section">\uD83D\uDD14 \u0646\u0648\u062A\u06CC\u0641\u06CC\u06A9\u06CC\u0634\u0646</div><div class="hm-set-row"><label>\u0641\u0639\u0627\u0644\u200C\u0633\u0627\u0632\u06CC</label><input type="checkbox" id="hm-ns-enabled"></div><div class="hm-set-row"><label>\u0635\u062F\u0627\u06CC \u0628\u0648\u0642</label><input type="checkbox" id="hm-ns-sound"></div><div class="hm-set-row"><label>\u0646\u0648\u0639 \u0635\u062F\u0627</label><select id="hm-ns-soundtype" class="hm-sel"><option value="classic">\u06A9\u0644\u0627\u0633\u06CC\u06A9</option><option value="rising">\u0635\u0639\u0648\u062F\u06CC</option><option value="alarm">\u0622\u0644\u0627\u0631\u0645</option><option value="soft">\u0645\u0644\u0627\u06CC\u0645</option><option value="double">\u062F\u0648\u0628\u0644</option></select></div><div class="hm-set-row"><label>\u0646\u0648\u062A\u06CC\u0641\u06CC\u06A9\u06CC\u0634\u0646 \u0645\u0631\u0648\u0631\u06AF\u0631</label><input type="checkbox" id="hm-ns-browser"></div><div class="hm-set-row"><label>\u0647\u0634\u062F\u0627\u0631 \u0635\u0641 \u0647\u0645\u200C\u0648\u0632\u0646</label><input type="checkbox" id="hm-ns-queue"></div><div class="hm-set-row"><label>\u0622\u0633\u062A\u0627\u0646\u0647 Badge (\u066A)</label><input type="number" id="hm-ns-badge-threshold" value="70" min="20" max="90" step="5" style="width:60px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:3px;font-size:10px;"></div><div style="margin-bottom:8px;"><button id="hm-ns-test" class="hm-btn" style="width:auto;padding:0 14px;font-size:9px;">\uD83D\uDD0A \u062A\u0633\u062A \u0635\u062F\u0627</button></div><div class="hm-set-section">\uD83D\uDE48 \u0645\u062E\u0641\u06CC\u200C\u0633\u0627\u0632\u06CC \u06AF\u0631\u0648\u0647\u200C\u0647\u0627</div><div style="display:flex;gap:6px;margin-bottom:8px;"><input type="text" id="hm-hide-sector-input" placeholder="\u06A9\u062F \u06AF\u0631\u0648\u0647" style="flex:1;background:#21262d;border:1px solid #30363d;color:#c9d1d9;border-radius:4px;padding:4px 8px;font-size:10px;font-family:Tahoma;"><button id="hm-hide-sector-btn" class="hm-btn" style="width:auto;padding:0 12px;font-size:9px;">\u0645\u062E\u0641\u06CC \u0634\u0648\u062F</button></div><div id="hm-hidden-list" style="max-height:150px;overflow-y:auto;"></div><div class="hm-set-section">\u26A0\uFE0F \u0646\u0645\u0627\u062F\u0647\u0627\u06CC \u062D\u0630\u0641 \u0634\u062F\u0647</div><div style="margin-bottom:8px;"><button id="hm-btn-restore-symbols" class="hm-btn" style="width:auto;padding:0 14px;font-size:10px;background:#238636;border-color:#2ea043;">\u21BA \u0628\u0631\u06AF\u0631\u062F\u0627\u0646\u062F\u0646 \u0646\u0645\u0627\u062F\u0647\u0627\u06CC \u062D\u0630\u0641 \u0634\u062F\u0647</button><span id="hm-hidden-symbols-count" style="font-size:9px;color:#8b949e;margin-right:8px;"></span></div><div class="hm-set-section">\u23F1\uFE0F \u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC</div><div class="hm-set-row"><label>\u0641\u0627\u0635\u0644\u0647 \u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC</label><select id="hm-set-refresh" class="hm-sel"><option value="1000">\u06F1 \u062B\u0627\u0646\u06CC\u0647</option><option value="2000" selected>\u06F2 \u062B\u0627\u0646\u06CC\u0647</option><option value="3000">\u06F3 \u062B\u0627\u0646\u06CC\u0647</option><option value="5000">\u06F5 \u062B\u0627\u0646\u06CC\u0647</option><option value="10000">\u06F1\u06F0 \u062B\u0627\u0646\u06CC\u0647</option></select></div><div style="text-align:left;margin-top:14px;"><button id="hm-set-close" class="hm-btn" style="width:auto;padding:0 20px;">\u0628\u0633\u062A\u0646</button></div>';
document.body.appendChild(settings);
populateSectorDropdown();
syncUIState();
bindAllEvents(wrap);
return wrap;
}
function populateSectorDropdown(){
ST.sectors=extractSectorNames();
var sel=el('hm-sector');if(!sel)return;
var keys=Object.keys(mw.AllRows),csSet={};
for(var i=0;i<keys.length;i++){
var cs=String(mw.AllRows[keys[i]].cs||'');if(cs)csSet[cs]=1;}
var arr=Object.keys(csSet);
arr.sort(function(a,b){return sectorName(a).localeCompare(sectorName(b),'fa');});
for(var j=0;j<arr.length;j++){
var opt=document.createElement('option');
opt.value=arr[j];opt.textContent=sectorName(arr[j]);sel.appendChild(opt);}
}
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
var rf=el('hm-set-refresh');if(rf)rf.value=String(CFG.refreshMs);
var gm=CFG.groupMode==='flat'?'flat':'grouped';
var radios=document.querySelectorAll('input[name="hm-groupmode"]');
for(var i=0;i<radios.length;i++)radios[i].checked=(radios[i].value===gm);
var ss=el('hm-sort-size');if(ss)ss.checked=CFG.sortBySize;
var sc=el('hm-sort-color');if(sc)sc.checked=CFG.sortByColor;
var revCb=el('hm-reverse-size');if(revCb)revCb.checked=CFG.reverseSize;
var usd=el('hm-usd-rate');if(usd)usd.value=ST.usdRate;
var intraRadios=document.querySelectorAll('input[name="hm-intraday-mode"]');
for(var j=0;j<intraRadios.length;j++)intraRadios[j].checked=(intraRadios[j].value===CFG.intradayMode);
var logY=el('hm-log-y');if(logY)logY.checked=CFG.intradayLogY;
var hsc=el('hm-hidden-symbols-count');
if(hsc)hsc.textContent=ST.hiddenSymbols.length>0?'('+ST.hiddenSymbols.length+' \u0646\u0645\u0627\u062F \u062D\u0630\u0641 \u0634\u062F\u0647)':'';
syncNotifUI();
var btns=document.querySelectorAll('[data-qw-mode]');
for(var i2=0;i2<btns.length;i2++)btns[i2].style.background=btns[i2].getAttribute('data-qw-mode')===ST.qwatchMode?'#1f6feb':'#21262d';
}
function syncNotifUI(){
var e=el('hm-ns-enabled');if(e)e.checked=ST.notifSettings.enabled;
var s=el('hm-ns-sound');if(s)s.checked=ST.notifSettings.sound;
var t=el('hm-ns-soundtype');if(t)t.value=ST.notifSettings.soundType;
var b=el('hm-ns-browser');if(b)b.checked=ST.notifSettings.browserNotif;
var q=el('hm-ns-queue');if(q)q.checked=ST.notifSettings.queueAlerts;
var th=el('hm-ns-badge-threshold');if(th)th.value=ST.notifSettings.badgeThreshold||70;
}
function renderHiddenList(){
var container=el('hm-hidden-list');if(!container)return;
var html='';
for(var i=0;i<ST.hiddenSectors.length;i++){
var code=ST.hiddenSectors[i];
html+='<div class="hm-hidden-item"><span>'+sectorName(code)+' (\u06A9\u062F: '+code+')</span>';
html+='<span class="hm-remove" data-remove-sector="'+code+'">\u2212</span></div>';}
if(ST.hiddenSectors.length===0)html='<div style="color:#8b949e;font-size:9px;text-align:center;padding:8px;">\u06AF\u0631\u0648\u0647\u06CC \u0645\u062E\u0641\u06CC \u0646\u0634\u062F\u0647</div>';
container.innerHTML=html;
}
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
var totalBuy=bIv+bNv;
var pctReal=totalBuy>0?(bIv/totalBuy*100):50;
var transI=bNv-sNv;
var activeLabels=getActiveFlowLabels();
var flowsText=activeLabels.length>0?activeLabels.join('\u060C '):'\u0647\u06CC\u0686';
var html='';
html+='<span '+ttAttr('<b>\u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A</b><br>\u0627\u0632 \u062C\u0645\u0639 \u0628\u0627\u0632\u0627\u0631\u0647\u0627\u06CC: '+flowsText)+'><span style="color:#8b949e;">\u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A:</span> <span style="color:#e3b341;font-weight:bold;">'+fmtMoney(tvalSum)+'</span></span>';
html+='<span><span style="color:'+C_UP+';">\u2B06'+up+' \u0645\u062B\u0628\u062A</span> <span style="color:'+C_DOWN+';">\u2B07'+dn+' \u0645\u0646\u0641\u06CC</span></span>';
var barTT='<b>\u0646\u0633\u0628\u062A \u062E\u0631\u06CC\u062F \u062D\u0642\u06CC\u0642\u06CC/\u062D\u0642\u0648\u0642\u06CC</b><br>\u0641\u0631\u0645\u0648\u0644: \u062E\u0631\u06CC\u062F \u062D\u0642\u06CC\u0642\u06CC \u00F7 \u06A9\u0644 \u062E\u0631\u06CC\u062F \u00D7 \u06F1\u06F0\u06F0<br>\u062E\u0631\u06CC\u062F \u062D\u0642\u06CC\u0642\u06CC: '+fmtMoney(bIv)+'<br>\u062E\u0631\u06CC\u062F \u062D\u0642\u0648\u0642\u06CC: '+fmtMoney(bNv)+'<br>\u06A9\u0644 \u062E\u0631\u06CC\u062F: '+fmtMoney(totalBuy);
html+='<span '+ttAttr(barTT)+' style="display:flex;align-items:center;gap:4px;min-width:150px;cursor:help;"><span style="color:'+C_REAL+';">\u062D\u0642\u06CC\u0642\u06CC '+Math.round(pctReal)+'\u066A</span><span style="flex:1;min-width:60px;">'+shareBar(pctReal,C_REAL,C_LEGAL)+'</span><span style="color:'+C_LEGAL+';">\u062D\u0642\u0648\u0642\u06CC '+Math.round(100-pctReal)+'\u066A</span></span>';
var transTT='<b>\u0627\u0646\u062A\u0642\u0627\u0644 \u0648\u062C\u0647</b><br>\u0641\u0631\u0645\u0648\u0644: \u062E\u0631\u06CC\u062F \u062D\u0642\u0648\u0642\u06CC \u2212 \u0641\u0631\u0648\u0634 \u062D\u0642\u0648\u0642\u06CC<br>\u062E\u0631\u06CC\u062F \u062D\u0642\u0648\u0642\u06CC: '+fmtMoney(bNv)+'<br>\u0641\u0631\u0648\u0634 \u062D\u0642\u0648\u0642\u06CC: '+fmtMoney(sNv)+'<br>\u0646\u062A\u06CC\u062C\u0647: '+(transI>=0?'\u0645\u062B\u0628\u062A = \u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u062D\u0642\u0648\u0642\u06CC':'\u0645\u0646\u0641\u06CC = \u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u062D\u0642\u06CC\u0642\u06CC');
html+='<span '+ttAttr(transTT)+' style="cursor:help;"><span style="color:#8b949e;">\u0627\u0646\u062A\u0642\u0627\u0644:</span> <b style="color:'+(transI>=0?C_LEGAL:C_REAL)+';">'+(transI>=0?'\u0628\u0647 \u062D\u0642\u0648\u0642\u06CC':'\u0628\u0647 \u062D\u0642\u06CC\u0642\u06CC')+' '+fmtMoney(Math.abs(transI))+'</b></span>';
html+='<span style="color:'+C_QB+';">\uD83D\uDFE2 '+bqN+' ('+fmtMoney(bqV)+')</span>';
html+='<span style="color:'+C_QS+';">\uD83D\uDD34 '+sqN+' ('+fmtMoney(sqV)+')</span>';
infoEl.innerHTML=html;
}
function render(){
var now=Date.now();
if(now-ST.lastRender<100)return;
ST.lastRender=now;
if(ST.activeTab!=='map')return;
var mapEl=el('tse-hm-map');if(!mapEl)return;
var data=extractData();ST.data=data;
updateSummaryBar(data);
if(data.length===0){
mapEl.innerHTML='<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#8b949e;font-size:14px;">\u0647\u06CC\u0686 \u0646\u0645\u0627\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F</div>';return;}
var rect=mapEl.getBoundingClientRect();
var W=rect.width-8,H=rect.height-8;
if(W<50||H<50)return;
ST.maxVal=calcMaxRange(data);
var fragment=document.createDocumentFragment();
if(ST.sectorZoom){
var zoomItems=[],zSum=0;
for(var z=0;z<data.length;z++){if(data[z].cs===ST.sectorZoom){zoomItems.push(data[z]);zSum+=data[z].tval;}}
var back=document.createElement('div');back.className='hm-backbar';
back.textContent='\uD83C\uDFED '+sectorName(ST.sectorZoom)+' \u00B7 '+zoomItems.length+' \u0646\u0645\u0627\u062F \u00B7 '+fmtMoney(zSum)+' \u2014 \u0628\u0627\u0632\u06AF\u0634\u062A \u21A9';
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
var sec=sectorArr[s],sr=sec.rect;
if(!sr||sr.w<4||sr.h<4)continue;
var secDiv=document.createElement('div');secDiv.className='hm-sector';
secDiv.style.left=sr.x+'px';secDiv.style.top=sr.y+'px';
secDiv.style.width=sr.w+'px';secDiv.style.height=sr.h+'px';
var labelH=0;
if(CFG.showSectorLabel&&sr.w>=40&&sr.h>=28){
var lab=document.createElement('div');lab.className='hm-sector-label';
lab.dataset.cs=sec.id;
lab.textContent=sec.name+' ('+sec.items.length+') \uD83D\uDD0D';
secDiv.appendChild(lab);labelH=13;}
var innerW=sr.w-2,innerH=sr.h-labelH-2;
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
el('hm-count').textContent=data.length+' \u0646\u0645\u0627\u062F';
el('hm-range-label').textContent=(CFG.colorBy==='queuesize')?'\u0645\u0642\u06CC\u0627\u0633: \u062A\u0648\u0645\u0627\u0646':'\u00B1'+ST.maxVal+'\u066A';
var ml='';
if(CFG.viewMode==='snapshot')ml=ST.snapMode==='sec60'?'\u23F1\uFE0F \u06F6\u06F0 \u062B\u0627\u0646\u06CC\u0647':'\u23F1\uFE0F \u0644\u062D\u0638\u0647 \u0627\u06A9\u0646\u0648\u0646';
else if(CFG.viewMode==='queueplay')ml=CFG.queueMode==='buy'?'\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F':CFG.queueMode==='sell'?'\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634':'\uD83C\uDFAF \u0635\u0641\u200C\u0647\u0627';
el('hm-mode-label').textContent=ml;
try{if(typeof RealServerTime!=='undefined')el('hm-clock').textContent=RealServerTime;else el('hm-clock').textContent=new Date().toLocaleTimeString('fa-IR');}catch(e){}
}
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
if(fit.showName){
var ls=fit.fsName<=7?'-0.5px':(fit.fsName<=9?'-0.3px':'0');
html+='<div class="hm-cell-name" style="font-size:'+fit.fsName+'px;letter-spacing:'+ls+';">'+d.name+'</div>';}
if(fit.showPct)html+='<div class="hm-cell-pct" style="font-size:'+fit.fsPct+'px;">'+fmtColorVal(d)+'</div>';
cell.innerHTML=html;return cell;
}
function buildTooltip(d){
var sName=sectorName(d.cs);
var price=d.pl>0?d.pl:(d.py||0);
var qInfo=d.qInfo||getQueueInfo(d.raw);
var mc=getMarketCap(d.raw);
var eps=parseFloat(d.raw.eps)||0;
var z=parseFloat(d.raw.z)||0;
var companyProfit=eps*z;
var pe=null;
if(mc>0&&companyProfit!==0)pe=(mc/companyProfit).toFixed(1);
var h='<div style="font-weight:bold;font-size:14px;color:#58a6ff;margin-bottom:6px;">'+d.name+' <span style="font-size:10px;color:#8b949e;">'+d.fullName+'</span></div>';
h+='<div class="hm-tt-grid">';
h+='<span class="k">\u0622\u062E\u0631\u06CC\u0646 \u0642\u06CC\u0645\u062A:</span><span>'+fmtPrice(d.pl)+' \u0631\u06CC\u0627\u0644 <span style="color:'+(d.plp>=0?C_UP:C_DOWN)+';">('+fmtPct(d.plp)+')</span></span>';
h+='<span class="k">\u0642\u06CC\u0645\u062A \u067E\u0627\u06CC\u0627\u0646\u06CC:</span><span>'+fmtPrice(d.pc)+' \u0631\u06CC\u0627\u0644 <span style="color:'+(d.pcp>=0?C_UP:C_DOWN)+';">('+fmtPct(d.pcp)+')</span></span>';
h+='<span class="k">\u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A:</span><span>'+fmtMoney(d.tval)+'</span>';
h+='<span class="k">\u0627\u0631\u0632\u0634 \u0628\u0627\u0632\u0627\u0631:</span><span>'+fmtMoney(mc)+'</span>';
h+='<span class="k">\u062D\u062C\u0645 \u0645\u0639\u0627\u0645\u0644\u0627\u062A:</span><span>'+fmtVol(d.tvol)+'</span>';
h+='<span class="k">\u062A\u0639\u062F\u0627\u062F \u0645\u0639\u0627\u0645\u0644\u0627\u062A:</span><span>'+fmtCount(d.tno)+'</span>';
h+='<span class="k">\u0635\u0646\u0639\u062A:</span><span>'+sName+'</span>';
h+='<span class="k">\u0633\u0648\u062F TTM:</span><span style="color:'+(companyProfit>=0?C_UP:C_DOWN)+';font-weight:bold;">'+fmtMoney(companyProfit)+'</span>';
h+='<span class="k">P/E:</span><span style="color:#e3b341;font-weight:bold;">'+(pe!==null?pe:'\u2014')+'</span>';
h+='</div>';
if(qInfo.buyQ||qInfo.sellQ){
var qVal=qInfo.buyQ?qInfo.buyVal:qInfo.sellVal;
var qSide=qInfo.buyQ?'buy':'sell';
var pk=getQPeaksCached()[d.key]||{};
var pkv=qSide==='buy'?(pk.bv||0):(pk.sv||0);
var mx=Math.max(qVal,pkv,ST.queueMax[d.key+'_'+qSide]||0);
var pct=mx>0?Math.round(qVal/mx*100):100;
h+='<div style="margin-top:6px;padding:6px 8px;border-radius:6px;font-size:10px;background:'+(qInfo.buyQ?'rgba(0,191,165,0.15)':'rgba(239,83,80,0.15)')+';">';
h+='<b>'+(qInfo.buyQ?'\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F':'\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634')+'</b> \u00B7 '+fmtMoney(qVal)+' \u00B7 \u0628\u0627\u0642\u06CC: '+pct+'\u066A</div>';}
var ct=(mw.ClientType&&mw.ClientType[d.key])?mw.ClientType[d.key]:null;
if(ct){
var bI=parseFloat(ct.Buy_I_Volume)||0,bN=parseFloat(ct.Buy_N_Volume)||0;
var sI=parseFloat(ct.Sell_I_Volume)||0,sN=parseFloat(ct.Sell_N_Volume)||0;
var bIC=parseInt(ct.Buy_CountI)||1;
var sIC=parseInt(ct.Sell_CountI)||1;
var pcPrice=d.pc||0;
var bIv=bI*price,bNv=bN*price,sIv=sI*price,sNv=sN*price;
var avgBuyReal=bIC>0?((bI/bIC)*pcPrice):0;
var avgSellReal=sIC>0?((sI/sIC)*pcPrice):0;
var realPower=avgSellReal>0?(avgBuyReal/avgSellReal):0;
var totalVal=d.tval>0?d.tval:((bIv+bNv+sIv+sNv)/2);
var pctLegalBuy=totalVal>0?((bNv/totalVal)*100).toFixed(1):'0.0';
var pctLegalSell=totalVal>0?((sNv/totalVal)*100).toFixed(1):'0.0';
var transfer=bNv-sNv;
h+='<div style="margin-top:6px;padding-top:6px;border-top:1px solid #30363d;font-size:9px;">';
h+='<span style="color:'+C_REAL+';font-weight:bold;">\uD83D\uDD35 \u062D\u0642\u06CC\u0642\u06CC:</span> ';
h+='\u0633\u0631\u0627\u0646\u0647 \u062E\u0631\u06CC\u062F: <b>'+fmtMoney(avgBuyReal)+'</b>';
h+=' | \u0633\u0631\u0627\u0646\u0647 \u0641\u0631\u0648\u0634: <b>'+fmtMoney(avgSellReal)+'</b>';
h+=' | \u0642\u062F\u0631\u062A: <b style="color:'+(realPower>=1?C_UP:C_DOWN)+';">'+realPower.toFixed(1)+'</b><br>';
h+='<span style="color:'+C_LEGAL+';font-weight:bold;">\uD83D\uDFE3 \u062D\u0642\u0648\u0642\u06CC:</span> ';
h+='\u062E\u0631\u06CC\u062F: <b>'+pctLegalBuy+'\u066A</b>';
h+=' | \u0641\u0631\u0648\u0634: <b>'+pctLegalSell+'\u066A</b><br>';
h+='\u0627\u0646\u062A\u0642\u0627\u0644: <span style="color:'+(transfer>=0?C_LEGAL:C_REAL)+';font-weight:bold;">'
+(transfer>=0?'\u0628\u0647 \u062D\u0642\u0648\u0642\u06CC ':'\u0628\u0647 \u062D\u0642\u06CC\u0642\u06CC ')
+fmtMoney(Math.abs(transfer))+'</span>';
h+='</div>';}
return h;
}
function buildTooltipFromKey(key){
var r=mw.AllRows[key];
if(!r)return'<div style="color:#8b949e;">\u062F\u0627\u062F\u0647 \u0645\u0648\u062C\u0648\u062F \u0646\u06CC\u0633\u062A</div>';
var d={key:key,name:r.l18||'',fullName:r.l30||'',
pl:parseFloat(r.pl)||0,pc:parseFloat(r.pc)||0,py:parseFloat(r.py)||0,
plp:parseFloat(r.plp)||0,pcp:parseFloat(r.pcp)||0,
tval:parseFloat(r.tval)||0,tvol:parseFloat(r.tvol)||0,tno:parseFloat(r.tno)||0,
cs:String(r.cs||''),raw:r,qInfo:getQueueInfo(r)};
return buildTooltip(d);
}
function buildSectorTooltip(cs){
var o={count:0,up:0,dn:0,eq:0,tval:0,tvol:0,tno:0,bIv:0,bNv:0,sIv:0,sNv:0,bIC:0,sIC:0,bqN:0,sqN:0,bqV:0,sqV:0,sumPlp:0,sumPcp:0,mcap:0,totalProfit:0,bestName:'',bestPlp:-999,worstName:'',worstPlp:999};
var totalMarketTval=0;
for(var i=0;i<ST.data.length;i++){
var d=ST.data[i];
totalMarketTval+=d.tval;
if(d.cs!==cs)continue;
o.count++;o.tval+=d.tval;o.tvol+=d.tvol;o.tno+=d.tno;
o.sumPlp+=d.plp;o.sumPcp+=d.pcp;
if(isRegularSymbol(d.name))o.mcap+=getMarketCap(d.raw);
var eps=parseFloat(d.raw.eps)||0;
var z=parseFloat(d.raw.z)||0;
o.totalProfit+=eps*z;
if(d.plp>0)o.up++;else if(d.plp<0)o.dn++;else o.eq++;
if(d.plp>o.bestPlp){o.bestPlp=d.plp;o.bestName=d.name;}
if(d.plp<o.worstPlp){o.worstPlp=d.plp;o.worstName=d.name;}
var price=d.pl>0?d.pl:d.py;
if(mw.ClientType&&mw.ClientType[d.key]){var ct=mw.ClientType[d.key];
o.bIv+=(parseFloat(ct.Buy_I_Volume)||0)*price;
o.bNv+=(parseFloat(ct.Buy_N_Volume)||0)*price;
o.sIv+=(parseFloat(ct.Sell_I_Volume)||0)*price;
o.sNv+=(parseFloat(ct.Sell_N_Volume)||0)*price;
o.bIC+=parseInt(ct.Buy_CountI)||0;
o.sIC+=parseInt(ct.Sell_CountI)||0;}
var qi=d.qInfo||getQueueInfo(d.raw);
if(qi.buyQ){o.bqN++;o.bqV+=qi.buyVal;}
if(qi.sellQ){o.sqN++;o.sqV+=qi.sellVal;}}
o.avgPlp=o.count>0?(o.sumPlp/o.count):0;
o.avgPcp=o.count>0?(o.sumPcp/o.count):0;
var name=sectorName(cs);
var groupPE=(o.totalProfit!==0&&o.mcap>0)?(o.mcap/o.totalProfit).toFixed(1):'\u2014';
var transI=o.bNv-o.sNv;
var totalBuy=o.bIv+o.bNv;
var pctReal=totalBuy>0?(o.bIv/totalBuy*100):50;
var shareOfMarket=totalMarketTval>0?(o.tval/totalMarketTval*100):0;
var avgBuyReal=o.bIC>0?(o.bIv/o.bIC):0;
var avgSellReal=o.sIC>0?(o.sIv/o.sIC):0;
var realPower=avgSellReal>0?(avgBuyReal/avgSellReal):0;
var totalVal=o.tval>0?o.tval:((o.bIv+o.bNv+o.sIv+o.sNv)/2);
var pctLegalBuy=totalVal>0?((o.bNv/totalVal)*100).toFixed(1):'0.0';
var pctLegalSell=totalVal>0?((o.sNv/totalVal)*100).toFixed(1):'0.0';
var h='<div style="font-weight:bold;font-size:13px;color:#58a6ff;margin-bottom:6px;">\uD83C\uDFED '+name+'</div>';
h+='<div class="hm-tt-grid">';
h+='<span class="k">\u0646\u0645\u0627\u062F\u0647\u0627:</span><span>'+o.count+' (<span style="color:'+C_UP+';">\u2B06'+o.up+'</span> <span style="color:'+C_DOWN+';">\u2B07'+o.dn+'</span> \u2B0C'+o.eq+')</span>';
h+='<span class="k">\u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646 \u0622\u062E\u0631\u06CC\u0646 \u066A:</span><span style="color:'+(o.avgPlp>=0?C_UP:C_DOWN)+';font-weight:bold;">'+fmtPct(o.avgPlp)+'</span>';
h+='<span class="k">\u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646 \u067E\u0627\u06CC\u0627\u0646\u06CC \u066A:</span><span style="color:'+(o.avgPcp>=0?C_UP:C_DOWN)+';font-weight:bold;">'+fmtPct(o.avgPcp)+'</span>';
h+='<span class="k">\u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A:</span><span>'+fmtMoney(o.tval)+' ('+shareOfMarket.toFixed(2)+'\u066A \u0628\u0627\u0632\u0627\u0631)</span>';
h+='<span class="k">\u0627\u0631\u0632\u0634 \u0628\u0627\u0632\u0627\u0631 \u06AF\u0631\u0648\u0647:</span><span>'+fmtMoney(o.mcap)+'</span>';
h+='<span class="k">\u0633\u0648\u062F TTM \u06AF\u0631\u0648\u0647:</span><span style="color:'+(o.totalProfit>=0?C_UP:C_DOWN)+';font-weight:bold;">'+fmtMoney(o.totalProfit)+'</span>';
h+='<span class="k">P/E \u06AF\u0631\u0648\u0647:</span><span style="color:#e3b341;font-weight:bold;">'+groupPE+'</span>';
h+='<span class="k">\u062D\u062C\u0645 \u0645\u0639\u0627\u0645\u0644\u0627\u062A:</span><span>'+fmtVol(o.tvol)+'</span>';
h+='<span class="k">\u062A\u0639\u062F\u0627\u062F \u0645\u0639\u0627\u0645\u0644\u0627\u062A:</span><span>'+fmtCount(o.tno)+'</span>';
h+='<span class="k">\u067E\u06CC\u0634\u0631\u0648:</span><span style="color:'+C_UP+';">'+o.bestName+' ('+fmtPct(o.bestPlp)+')</span>';
h+='<span class="k">\u0639\u0642\u0628\u200C\u0645\u0627\u0646\u062F\u0647:</span><span style="color:'+C_DOWN+';">'+o.worstName+' ('+fmtPct(o.worstPlp)+')</span>';
h+='</div>';
h+='<div style="margin-top:6px;padding-top:6px;border-top:1px solid #30363d;font-size:9px;">';
h+='<span style="color:'+C_REAL+';font-weight:bold;">\uD83D\uDD35 \u062D\u0642\u06CC\u0642\u06CC:</span> ';
h+='\u0633\u0631\u0627\u0646\u0647 \u062E\u0631\u06CC\u062F: <b>'+fmtMoney(avgBuyReal)+'</b>';
h+=' | \u0633\u0631\u0627\u0646\u0647 \u0641\u0631\u0648\u0634: <b>'+fmtMoney(avgSellReal)+'</b>';
h+=' | \u0642\u062F\u0631\u062A: <b style="color:'+(realPower>=1?C_UP:C_DOWN)+';">'+realPower.toFixed(1)+'</b><br>';
h+='<span style="color:'+C_LEGAL+';font-weight:bold;">\uD83D\uDFE3 \u062D\u0642\u0648\u0642\u06CC:</span> ';
h+='\u062E\u0631\u06CC\u062F: <b>'+pctLegalBuy+'\u066A</b>';
h+=' | \u0641\u0631\u0648\u0634: <b>'+pctLegalSell+'\u066A</b><br>';
h+='\u0627\u0646\u062A\u0642\u0627\u0644: <span style="color:'+(transI>=0?C_LEGAL:C_REAL)+';font-weight:bold;">'
+(transI>=0?'\u0628\u0647 \u062D\u0642\u0648\u0642\u06CC ':'\u0628\u0647 \u062D\u0642\u06CC\u0642\u06CC ')
+fmtMoney(Math.abs(transI))+'</span>';
h+='</div>';
h+='<div style="margin-top:4px;font-size:9px;">'+shareBar(pctReal,C_REAL,C_LEGAL)+'</div>';
if(o.bqN>0||o.sqN>0){
h+='<div style="margin-top:6px;font-size:9px;">';
if(o.bqN>0)h+='<span style="color:'+C_QB+';">\uD83D\uDFE2 \u0635\u0641 \u062E\u0631\u06CC\u062F: '+o.bqN+' \u0646\u0645\u0627\u062F ('+fmtMoney(o.bqV)+')</span><br>';
if(o.sqN>0)h+='<span style="color:'+C_QS+';">\uD83D\uDD34 \u0635\u0641 \u0641\u0631\u0648\u0634: '+o.sqN+' \u0646\u0645\u0627\u062F ('+fmtMoney(o.sqV)+')</span>';
h+='</div>';}
h+='<div style="margin-top:6px;font-size:8px;color:#8b949e;">\uD83D\uDD0D \u06A9\u0644\u06CC\u06A9 \u0628\u0631\u0627\u06CC \u0632\u0648\u0645 \u0628\u0647 \u0627\u06CC\u0646 \u0635\u0646\u0639\u062A</div>';
return h;
}
function bindUnifiedTooltip(wrap){
var tt=el('tse-hm-tooltip'),lastKey=null;
wrap.addEventListener('mousemove',function(e){
var cell=closestByClass(e.target,'hm-cell');
if(cell){var key=cell.dataset.key;
if(key!==lastKey){var d=findDataByKey(key);
if(d){tt.innerHTML=buildTooltip(d);tt.style.display='block';lastKey=key;}
else{tt.innerHTML=buildTooltipFromKey(key);tt.style.display='block';lastKey=key;}}
positionTooltipInWrap(e);return;}
var tv2cell=closestByClass(e.target,'hm-tv2-cell');
if(tv2cell){var key2=tv2cell.getAttribute('data-tv2key');
if(key2!==lastKey){
tt.innerHTML=buildTooltipFromKey(key2);
tt.style.display='block';lastKey=key2;}
positionTooltipInWrap(e);return;}
var lab=closestByClass(e.target,'hm-sector-label');
if(lab){var cs=lab.dataset.cs,secKey='sec_'+cs;
if(secKey!==lastKey){tt.innerHTML=buildSectorTooltip(cs);tt.style.display='block';lastKey=secKey;}
positionTooltipInWrap(e);return;}
var ttEl=e.target.closest?e.target.closest('[data-tt]'):null;
if(ttEl){var raw=ttEl.getAttribute('data-tt'),rawKey='tt_'+raw.substring(0,60);
if(rawKey!==lastKey){try{raw=decodeURIComponent(raw);}catch(err){}
tt.innerHTML='<div class="hm-info-tip">'+raw+'</div>';tt.style.display='block';lastKey=rawKey;}
positionTooltipInWrap(e);return;}
tt.style.display='none';lastKey=null;});
wrap.addEventListener('mouseleave',function(){tt.style.display='none';lastKey=null;});
}
function positionTooltipInWrap(e){
var tt=el('tse-hm-tooltip');if(!tt)return;
var wrap=el('tse-hm-wrap');if(!wrap)return;
var wr=wrap.getBoundingClientRect();
var x=e.clientX-wr.left+15,y=e.clientY-wr.top+15;
var ttW=tt.offsetWidth||400,ttH=tt.offsetHeight||250;
if(x+ttW>wr.width-10)x=e.clientX-wr.left-ttW-15;
if(y+ttH>wr.height-10)y=e.clientY-wr.top-ttH-15;
if(x<5)x=5;
if(y<5)y=5;
tt.style.left=x+'px';
tt.style.top=y+'px';
}
function findDataByKey(key){
for(var i=0;i<ST.data.length;i++){if(ST.data[i].key===key)return ST.data[i];}
return null;
}
function bindMapEvents(mapEl){
mapEl.addEventListener('click',function(e){
var lab=closestByClass(e.target,'hm-sector-label');
if(lab){ST.sectorZoom=lab.dataset.cs;el('tse-hm-tooltip').style.display='none';render();return;}
var cell=closestByClass(e.target,'hm-cell');
if(!cell)return;
try{window.open('http://www.tsetmc.com/Loader.aspx?ParTree=151311&i='+cell.dataset.key,'_blank');}catch(err){}
});
mapEl.addEventListener('contextmenu',function(e){
var cell=closestByClass(e.target,'hm-cell');
if(cell){showSymbolContextMenu(e,cell.dataset.key);}
else hideContextMenu();
});
}
function buildGaugeBox(o){
var tt='<b>'+o.title+'</b><br><b>\u062D\u062F\u0627\u06A9\u062B\u0631:</b> '+fmtMoney(o.max)+'<br><b>\u0641\u0639\u0644\u06CC:</b> '+fmtMoney(o.cur)+' ('+o.pct+'\u066A)';
return'<div style="text-align:center;min-width:100px;"'+ttAttr(tt)+'><div style="font-size:8px;color:'+o.color+';">'+o.title+'</div>'+(o.name?'<div style="font-size:11px;font-weight:bold;color:#e6edf3;">'+o.name+'</div>':'')+'<div style="font-size:9px;color:'+o.color+';">\u062D\u062F\u0627\u06A9\u062B\u0631: '+fmtMoney(o.max)+'</div><div style="font-size:9px;color:#c9d1d9;">\u0641\u0639\u0644\u06CC: '+fmtMoney(o.cur)+'</div><div style="width:44px;height:60px;border:2px solid '+o.color+';border-radius:8px;margin:3px auto;position:relative;overflow:hidden;background:'+o.color+'11;"><div style="position:absolute;bottom:0;width:100%;height:'+o.pct+'%;background:'+o.color+';transition:height 0.5s;"></div></div><div style="font-size:9px;color:#e6edf3;">'+o.pct+'\u066A</div></div>';
}
function buildWeightedGaugeBox(o){
var tt='<b>'+o.title+'</b><br>\u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646 \u062F\u0631\u0635\u062F \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647<br>\u062A\u0639\u062F\u0627\u062F: '+o.count+' \u0646\u0645\u0627\u062F';
return'<div style="text-align:center;min-width:100px;"'+ttAttr(tt)+'><div style="font-size:8px;color:'+o.color+';">'+o.title+'</div><div style="font-size:9px;color:#c9d1d9;">'+o.count+' \u0646\u0645\u0627\u062F</div><div style="font-size:14px;font-weight:bold;color:'+o.color+';">'+o.pct+'\u066A</div><div style="font-size:8px;color:#8b949e;">\u0647\u0645\u200C\u0648\u0632\u0646 '+o.sideLabel+'</div><div style="width:44px;height:60px;border:2px solid '+o.color+';border-radius:8px;margin:3px auto;position:relative;overflow:hidden;background:'+o.color+'11;"><div style="position:absolute;bottom:0;width:100%;height:'+o.pct+'%;background:'+o.color+';transition:height 0.5s;"></div></div><div style="font-size:8px;color:#8b949e;">\u0628\u0627\u0642\u06CC \u0645\u0627\u0646\u062F\u0647</div></div>';
}
function renderQueueGauges(){
var container=el('hm-queue-gauges');if(!container)return;
var data=collectQueueData();
var totalBuyQ=0,totalSellQ=0,buyPcts=[],sellPcts=[];
for(var i=0;i<data.buy.length;i++){totalBuyQ+=data.buy[i].val;buyPcts.push(data.buy[i].remain);}
for(var j=0;j<data.sell.length;j++){totalSellQ+=data.sell[j].val;sellPcts.push(data.sell[j].remain);}
var weightedBuy=buyPcts.length>0?Math.round(buyPcts.reduce(function(a,b){return a+b;},0)/buyPcts.length):100;
var weightedSell=sellPcts.length>0?Math.round(sellPcts.reduce(function(a,b){return a+b;},0)/sellPcts.length):100;
var peaks=getQPeaksCached();
var sumPeakBuy=0,sumPeakSell=0,kp;
for(kp in peaks){if(peaks.hasOwnProperty(kp)){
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
html+=buildGaugeBox({title:'\u062D\u062F\u0627\u06A9\u062B\u0631 \u0635\u0641 \u062E\u0631\u06CC\u062F \u06A9\u0644',color:C_QB,max:sumPeakBuy,cur:totalBuyQ,pct:buyPct});
html+=buildGaugeBox({title:'\u062D\u062F\u0627\u06A9\u062B\u0631 \u0635\u0641 \u0641\u0631\u0648\u0634 \u06A9\u0644',color:C_QS,max:sumPeakSell,cur:totalSellQ,pct:sellPct});
html+=buildGaugeBox({title:'\uD83C\uDFC6 \u0631\u06A9\u0648\u0631\u062F\u0627\u0631 \u062E\u0631\u06CC\u062F',color:C_QB,name:topBuy.name,max:topBuy.peak,cur:topBuy.val,pct:topBuyPct});
html+=buildGaugeBox({title:'\uD83C\uDFC6 \u0631\u06A9\u0648\u0631\u062F\u0627\u0631 \u0641\u0631\u0648\u0634',color:C_QS,name:topSell.name,max:topSell.peak,cur:topSell.val,pct:topSellPct});
html+=buildWeightedGaugeBox({title:'\u2696\uFE0F \u0647\u0645\u200C\u0648\u0632\u0646 \u062E\u0631\u06CC\u062F',color:C_QB,pct:weightedBuy,count:buyPcts.length,side:'buy',sideLabel:'\u0635\u0641 \u062E\u0631\u06CC\u062F'});
html+=buildWeightedGaugeBox({title:'\u2696\uFE0F \u0647\u0645\u200C\u0648\u0632\u0646 \u0641\u0631\u0648\u0634',color:C_QS,pct:weightedSell,count:sellPcts.length,side:'sell',sideLabel:'\u0635\u0641 \u0641\u0631\u0648\u0634'});
container.innerHTML=html;
}
function renderValueTab(){renderIntradayChart();render6MinChart();renderQueueGauges();renderMarketCapChart();}
function setupCanvas(id){
var c=el(id);if(!c)return null;
var wrap=c.parentElement;
var w=Math.floor(wrap.clientWidth),h=Math.floor(wrap.clientHeight);
if(w<50||h<50)return null;
c.width=w;c.height=h;
return{c:c,ctx:c.getContext('2d'),w:w,h:h};
}
function buildIntradaySeries(){
var buckets=getIntradayData();
var live=computeTvalTotal(),liveMC=computeMarketCapTotal();
var now=new Date(),nowMin=now.getHours()*60+now.getMinutes();
var pts=[],hasNow=false;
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
return result;
}
function removeOutliersFn(points){
if(points.length<3)return points;
var result=[];
for(var i=0;i<points.length;i++){
if(i===0||i===points.length-1){result.push(points[i]);continue;}
var prev=points[i-1],next=points[i+1];
var neighborAvg=(prev.t+next.t)/2;
if(neighborAvg===0){result.push(points[i]);continue;}
var deviation=Math.abs(points[i].t-neighborAvg)/neighborAvg;
if(deviation>0.5)continue;
result.push(points[i]);}
return result;
}
function renderIntradayChart(){
var setup=setupCanvas('hm-cv-intraday');if(!setup)return;
var ctx=setup.ctx,w=setup.w,h=setup.h;
ctx.clearRect(0,0,w,h);ST.intraPts=[];
var series=buildIntradaySeries();
if(CFG.removeOutliers)series=removeOutliersFn(series);
if(series.length===0){
ctx.fillStyle='#8b949e';ctx.font='11px Tahoma';ctx.textAlign='center';
ctx.fillText('\u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u0646\u06CC\u0633\u062A',w/2,h/2);ctx.textAlign='left';return;}
var isPercent=CFG.intradayMode==='percent';
var useLogY=CFG.intradayLogY;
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
if(isPercent){maxVal=0.5;}
else{
var avg30=get30DayAvg();
maxVal=5e14;
if(dataMax>0){maxVal=dataMax*1.25;if(avg30&&avg30>maxVal)maxVal=avg30*1.1;}
else if(avg30&&avg30>0)maxVal=avg30*1.1;}
var minValForLog=isPercent?0.01:1e9;
if(dataMax>0&&minValForLog>=dataMax)minValForLog=dataMax/10;
if(minValForLog<=0)minValForLog=1;
function mapLogY(val,minV,maxV,chH,pTop){
if(val<=0)val=minV;
if(minV<=0)minV=0.001;
if(maxV<=minV)maxV=minV*10;
var logMin=Math.log(minV);
var logMax=Math.log(maxV);
var logVal=Math.log(val);
var ratio=(logVal-logMin)/(logMax-logMin);
ratio=Math.max(0,Math.min(1,ratio));
return pTop+chH*(1-ratio);
}
ctx.font='9px Tahoma';
if(useLogY){
var logMin=Math.log(minValForLog);
var logMax=Math.log(maxVal);
var steps=5;
for(var gi=0;gi<=steps;gi++){
var logVal=logMin+(logMax-logMin)*(gi/steps);
var val=Math.exp(logVal);
var gy=mapLogY(val,minValForLog,maxVal,ch,padT);
ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;
ctx.beginPath();ctx.moveTo(padL,gy);ctx.lineTo(w-padR,gy);ctx.stroke();
ctx.textAlign='right';
ctx.fillText(isPercent?val.toFixed(2)+'\u066A':fmtBT(val),padL-5,gy+3);}}
else if(isPercent){
var step=0.1;
var steps=Math.floor(maxVal/step);
if(steps>10)step=maxVal/5;
for(var gi=0;gi<=Math.floor(maxVal/step);gi++){
var val=gi*step,gy=padT+ch-(ch*(val/maxVal));
ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;
ctx.beginPath();ctx.moveTo(padL,gy);ctx.lineTo(w-padR,gy);ctx.stroke();
ctx.textAlign='right';
ctx.fillText(val.toFixed(2)+'\u066A',padL-5,gy+3);}}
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
var dynamicMaxVal=0;
for(var dm=0;dm<series.length;dm++){
var m=series[dm].m;
if(m<555)continue;
var v=series[dm].t;
if(isPercent){var mv=series[dm].mv||liveMC;v=mv>0?(series[dm].t/mv)*100:0;}
var requiredMax=v*210/(m-540);
if(requiredMax>dynamicMaxVal)dynamicMaxVal=requiredMax;}
if(dynamicMaxVal>maxVal)maxVal=dynamicMaxVal*1.1;
var x1230=padL+cw*((750-540)/360);
ctx.strokeStyle='rgba(255,150,180,0.3)';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);
ctx.beginPath();ctx.moveTo(padL,padT+ch);ctx.lineTo(x1230,padT);ctx.stroke();ctx.setLineDash([]);
function minuteToX(m){return padL+cw*((m-540)/360);}
function getVal(p){
if(isPercent){var mv=p.mv||liveMC;return mv>0?(p.t/mv)*100:0;}
return p.t;}
function yPos(val){
if(useLogY){
return mapLogY(Math.max(val,minValForLog),minValForLog,maxVal,ch,padT);}
return padT+ch-(ch*Math.min(val/maxVal,1));}
if(!isPercent){
function drawSeries(getter,color,lw){
ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.beginPath();
var started=false;
for(var p=0;p<series.length;p++){
var x=minuteToX(series[p].m);
var y=yPos(getter(series[p]));
if(!started){ctx.moveTo(x,y);started=true;}else ctx.lineTo(x,y);}
ctx.stroke();}
drawSeries(function(p){return p.t*(p.r/100);},C_REAL_FAINT,1.5);
drawSeries(function(p){return p.t*(p.l/100);},C_LEGAL_FAINT,1.5);}
ctx.strokeStyle='#ffffff';ctx.lineWidth=2.5;ctx.lineCap='round';ctx.lineJoin='round';
ctx.beginPath();
var started=false;
for(var p2=0;p2<series.length;p2++){
var x2=minuteToX(series[p2].m);
var y2=yPos(getVal(series[p2]));
if(!started){ctx.moveTo(x2,y2);started=true;}
else ctx.lineTo(x2,y2);}
ctx.stroke();
if(series.length>0){
var lastPt=series[series.length-1];
var lastX=minuteToX(lastPt.m);
var lastY=yPos(getVal(lastPt));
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
var yT=yPos(best.pct);
ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(best.x,yT,4,0,Math.PI*2);ctx.fill();
var boxW=170,boxH=72,bx=best.x+10;
if(bx+boxW>w-padR)bx=best.x-boxW-10;
if(bx<padL)bx=padL+5;var by=padT+5;
ctx.fillStyle='rgba(13,17,23,0.94)';ctx.strokeStyle='#444c56';ctx.lineWidth=1;
ctx.beginPath();
if(ctx.roundRect)ctx.roundRect(bx,by,boxW,boxH,6);else ctx.rect(bx,by,boxW,boxH);
ctx.fill();ctx.stroke();
ctx.textAlign='right';ctx.font='bold 10px Tahoma';
ctx.fillStyle='#ffffff';ctx.fillText('\uD83D\uDD50 '+best.time,bx+boxW-8,by+16);
ctx.fillText('\u06A9\u0644: '+fmtMoney(best.t),bx+boxW-8,by+32);
ctx.fillStyle=C_REAL;ctx.fillText('\u062D\u0642\u06CC\u0642\u06CC: '+fmtMoney(best.r),bx+boxW-8,by+48);
ctx.fillStyle=C_LEGAL;ctx.fillText('\u062D\u0642\u0648\u0642\u06CC: '+fmtMoney(best.l),bx+boxW-8,by+64);
ctx.textAlign='left';}}
}
function render6MinChart(){
var setup=setupCanvas('hm-cv-6min');if(!setup)return;
var ctx=setup.ctx,w=setup.w,h=setup.h;
ctx.clearRect(0,0,w,h);
var activeMarkets=[];
for(var i=0;i<SITE_FILTERS.length;i++){
if(ST.siteFilterState[SITE_FILTERS[i].short])activeMarkets.push(SITE_FILTERS[i].short);}
var todayKey=todayJStr();
var raw=localStorage.getItem(ST.storagePrefix+'market6min_'+todayKey);
var savedArr=raw?JSON.parse(raw):[];
var now=new Date();
var currentMin=now.getHours()*60+now.getMinutes();
var currentBucket=Math.floor(currentMin/6)*6;
var dataMap={};
for(var s=0;s<savedArr.length;s++){
dataMap[savedArr[s].m]=savedArr[s].v;}
var data=[];
var allMinutes=Object.keys(dataMap).map(Number).sort(function(a,b){return a-b;});
for(var m=0;m<allMinutes.length;m++){
var min=allMinutes[m];
var vObj=dataMap[min];
var total=0;
for(var am=0;am<activeMarkets.length;am++){
total+=vObj[activeMarkets[am]]||0;}
data.push({m:min,v:total});}
var liveTotal=0;
var keys=Object.keys(mw.AllRows);
for(var lk=0;lk<keys.length;lk++){
var lr=mw.AllRows[keys[lk]];
var lflow=parseInt(lr.flow)||0;
var lmKey=getMarketKeyFromFlow(lflow);
if(lmKey&&activeMarkets.indexOf(lmKey)!==-1){
liveTotal+=parseFloat(lr.tval)||0;}}
var foundLive=false;
for(var d=0;d<data.length;d++){
if(data[d].m===currentBucket){data[d].v=liveTotal;foundLive=true;break;}}
if(!foundLive){data.push({m:currentBucket,v:liveTotal});}
var plotData=[];
var prevV=0;
for(var p=0;p<data.length;p++){
var delta=Math.max(0,data[p].v-prevV);
prevV=data[p].v;
plotData.push({m:data[p].m,v:delta});}
if(plotData.length===0){
ctx.fillStyle='#8b949e';ctx.font='12px Tahoma';ctx.textAlign='center';
ctx.fillText('\u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u0646\u06CC\u0633\u062A',w/2,h/2);ctx.textAlign='right';return;}
var padL=55,padR=10,padT=10,padB=25;
var cw=w-padL-padR,ch=h-padT-padB;
var maxVal=0;
for(var i=0;i<plotData.length;i++){if(plotData[i].v>maxVal)maxVal=plotData[i].v;}
maxVal*=1.1;if(maxVal<=0)maxVal=1;
var totalVal=0;
for(var j=0;j<plotData.length;j++){totalVal+=plotData[j].v;}
var avgVal=plotData.length>0?(totalVal/plotData.length):0;
var startMin=540,endMin=900;
var totalMin=endMin-startMin;
ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;ctx.font='9px Tahoma';ctx.fillStyle='#8b949e';
for(var i3=0;i3<=4;i3++){
var y=padT+ch-(ch*i3/4);
ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();
ctx.textAlign='right';ctx.fillText(fmtBT(maxVal*i3/4),padL-5,y+3);}
for(var hr=9;hr<=15;hr++){
var gx=padL+cw*((hr*60-startMin)/totalMin);
ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;
ctx.beginPath();ctx.moveTo(gx,padT);ctx.lineTo(gx,padT+ch);ctx.stroke();
ctx.textAlign='center';ctx.fillText(hr+':00',gx,h-5);}
var pxPerMin=cw/totalMin;
var minBarW=Math.max(1,Math.floor(pxPerMin*6*0.7));
for(var i2=0;i2<plotData.length;i2++){
var x=padL+pxPerMin*(plotData[i2].m-startMin);
var barH=(plotData[i2].v/maxVal)*ch;
var barColor=plotData[i2].v>=avgVal?'#00c853':'#ff1744';
if(plotData[i2].m===currentBucket)barColor='#58a6ff';
ctx.fillStyle=barColor;
ctx.fillRect(x,padT+ch-barH,minBarW,barH);}
ctx.strokeStyle=C_WARN;ctx.lineWidth=1;ctx.setLineDash([3,3]);
var avgY=padT+ch-(ch*(avgVal/maxVal));
ctx.beginPath();ctx.moveTo(padL,avgY);ctx.lineTo(w-padR,avgY);ctx.stroke();ctx.setLineDash([]);
ctx.textAlign='right';ctx.font='9px Tahoma';ctx.fillStyle=C_WARN;
ctx.fillText('\u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646: '+fmtBT(avgVal),padL-5,avgY+3);
}
function renderMarketCapChart(){
var setup=setupCanvas('hm-cv-marketcap');if(!setup)return;
var ctx=setup.ctx,w=setup.w,h=setup.h;
ctx.clearRect(0,0,w,h);
var liveMC=computeMarketCapTotal(),liveTval=computeTvalTotal();
var usdEl=el('hm-usd-rate');
if(usdEl&&usdEl.value)ST.usdRate=parseInt(usdEl.value,10)||DEFAULT_USD_RATE;
var mcapUsdEl=el('hm-mcap-usd');
if(mcapUsdEl&&liveMC>0)mcapUsdEl.textContent='\u0645\u0639\u0627\u062F\u0644 \u062F\u0644\u0627\u0631\u06CC: '+fmtUSD(liveMC);
var tvalUsdEl=el('hm-tval-usd');
if(tvalUsdEl&&liveTval>0)tvalUsdEl.textContent='\u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A: '+fmtUSD(liveTval);
var turnoverEl=el('hm-turnover');
if(turnoverEl&&liveMC>0&&liveTval>0){
var turnover=(liveTval/liveMC)*100;
turnoverEl.textContent='\u0646\u0633\u0628\u062A \u0627\u0631\u0632\u0634 \u0645\u0639\u0627\u0645\u0644\u0627\u062A \u0628\u0647 \u0645\u0627\u0631\u06A9\u062A\u200C\u06A9\u067E: '+fmtPct2(turnover);}
else if(turnoverEl)turnoverEl.textContent='';
var mcapDailyBtn=el('hm-btn-mcap-daily');
var mcapMonthlyBtn=el('hm-btn-mcap-monthly');
var mcapOutliersBtn=el('hm-btn-mcap-outliers');
if(mcapDailyBtn)mcapDailyBtn.style.background=CFG.mcapMode==='daily'?'#238636':'';
if(mcapMonthlyBtn)mcapMonthlyBtn.style.background=CFG.mcapMode==='monthly'?'#1f6feb':'';
if(mcapOutliersBtn){mcapOutliersBtn.style.background=CFG.removeMcapOutliers?'#238636':'';
mcapOutliersBtn.textContent=CFG.removeMcapOutliers?'\u2713 \u067E\u0627\u0631\u0627\u0632\u06CC\u062A \u062D\u0630\u0641 \u0645\u06CC\u200C\u0634\u0648\u062F':'\uD83E\uDDF9 \u062D\u0630\u0641 \u067E\u0627\u0631\u0627\u0632\u06CC\u062A';}
var padL=60,padR=10,padT=10,padB=22;
var cw=w-padL-padR,ch=h-padT-padB;
if(CFG.mcapMode==='daily'){
var buckets=getIntradayData(),pts=[];
for(var b=0;b<buckets.length;b++){
if(buckets[b].mv>0)pts.push({m:buckets[b].m,mv:buckets[b].mv});}
if(liveMC>0){
var nowD=new Date(),nowMin=nowD.getHours()*60+nowD.getMinutes();
pts.push({m:nowMin,mv:liveMC});}
if(pts.length===0){
ctx.fillStyle='#8b949e';ctx.font='11px Tahoma';ctx.textAlign='center';
ctx.fillText('\u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u0646\u06CC\u0633\u062A',w/2,h/2);ctx.textAlign='right';return;}
pts.sort(function(a,b){return a.m-b.m;});
var maxVal=0,minVal=Infinity;
for(var b2=0;b2<pts.length;b2++){
if(pts[b2].mv>maxVal)maxVal=pts[b2].mv;
if(pts[b2].mv<minVal)minVal=pts[b2].mv;}
var range=maxVal-minVal;if(range<=0)range=maxVal*0.1||1;
maxVal+=range*0.1;minVal-=range*0.1;
ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;ctx.font='9px Tahoma';ctx.fillStyle='#8b949e';
for(var gi=0;gi<=4;gi++){
var y=padT+ch-(ch*gi/4);
ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();
ctx.textAlign='right';ctx.fillText(fmtBT(minVal+(maxVal-minVal)*gi/4),padL-5,y+3);}
for(var hr2=9;hr2<=15;hr2++){
var gx=padL+cw*((hr2*60-540)/360);
ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;
ctx.beginPath();ctx.moveTo(gx,padT);ctx.lineTo(gx,padT+ch);ctx.stroke();
ctx.textAlign='center';ctx.fillText(hr2+':00',gx,h-5);}
ctx.strokeStyle='#00bfa5';ctx.lineWidth=2;ctx.beginPath();
for(var b3=0;b3<pts.length;b3++){
var x=padL+cw*((pts[b3].m-540)/360);
var y2=padT+ch-(ch*((pts[b3].mv-minVal)/(maxVal-minVal)));
if(b3===0)ctx.moveTo(x,y2);else ctx.lineTo(x,y2);}
ctx.stroke();
var lastP=pts[pts.length-1];
var lx=padL+cw*((lastP.m-540)/360);
var ly=padT+ch-(ch*((lastP.mv-minVal)/(maxVal-minVal)));
ctx.fillStyle='#00bfa5';ctx.beginPath();ctx.arc(lx,ly,5,0,Math.PI*2);ctx.fill();
ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(lx,ly,5,0,Math.PI*2);ctx.stroke();
ctx.fillStyle='#e6edf3';ctx.font='bold 10px Tahoma';ctx.textAlign='center';
ctx.fillText(fmtMoney(lastP.mv),lx,ly-12);ctx.textAlign='right';return;}
var daily=storageGetDaily(),dkeys=Object.keys(daily).sort();
var allPoints=[];
for(var d=0;d<dkeys.length;d++){
if(daily[dkeys[d]].mv>0)allPoints.push({label:jShortStr(parseJKey(dkeys[d])),val:daily[dkeys[d]].mv});}
if(liveMC>0)allPoints.push({label:'\u0627\u0644\u0627\u0646',val:liveMC});
if(allPoints.length===0){
ctx.fillStyle='#8b949e';ctx.font='11px Tahoma';ctx.textAlign='center';
ctx.fillText('\u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u0646\u06CC\u0633\u062A',w/2,h/2);ctx.textAlign='right';return;}
if(allPoints.length===1){
ctx.fillStyle='#e6edf3';ctx.font='bold 12px Tahoma';ctx.textAlign='center';
ctx.fillText('\u0645\u0627\u0631\u06A9\u062A\u200C\u06A9\u067E \u06A9\u0644: '+fmtMoney(liveMC),w/2,h/2-10);
ctx.fillStyle='#e3b341';
ctx.fillText('\u0645\u0639\u0627\u062F\u0644 \u062F\u0644\u0627\u0631\u06CC: '+fmtUSD(liveMC),w/2,h/2+10);
ctx.textAlign='right';return;}
if(CFG.removeMcapOutliers&&allPoints.length>=3){
var filtered=[];
for(var fo=0;fo<allPoints.length;fo++){
if(fo===0||fo===allPoints.length-1){filtered.push(allPoints[fo]);continue;}
var prevP=allPoints[fo-1],nextP=allPoints[fo+1];
var navg=(prevP.val+nextP.val)/2;
if(navg===0){filtered.push(allPoints[fo]);continue;}
var dev=Math.abs(allPoints[fo].val-navg)/navg;
if(dev>0.5)continue;
filtered.push(allPoints[fo]);}
allPoints=filtered;}
var maxVal2=0,minVal2=Infinity;
for(var i3=0;i3<allPoints.length;i3++){
if(allPoints[i3].val>maxVal2)maxVal2=allPoints[i3].val;
if(allPoints[i3].val<minVal2)minVal2=allPoints[i3].val;}
var range2=maxVal2-minVal2;if(range2<=0)range2=maxVal2*0.1||1;
maxVal2+=range2*0.1;minVal2-=range2*0.1;
ctx.strokeStyle='#30363d';ctx.lineWidth=0.5;ctx.font='9px Tahoma';ctx.fillStyle='#8b949e';
for(var i4=0;i4<=4;i4++){
var y3=padT+ch-(ch*i4/4);
ctx.beginPath();ctx.moveTo(padL,y3);ctx.lineTo(w-padR,y3);ctx.stroke();
ctx.textAlign='right';ctx.fillText(fmtBT(minVal2+(maxVal2-minVal2)*i4/4),padL-5,y3+3);}
ctx.strokeStyle='#58a6ff';ctx.lineWidth=2;ctx.beginPath();
for(var i5=0;i5<allPoints.length;i5++){
var x2=padL+cw*(i5/(allPoints.length-1));
var y4=padT+ch-(ch*((allPoints[i5].val-minVal2)/(maxVal2-minVal2)));
if(i5===0)ctx.moveTo(x2,y4);else ctx.lineTo(x2,y4);}
ctx.stroke();
var lastP2=allPoints[allPoints.length-1];
var lx2=padL+cw;
var ly2=padT+ch-(ch*((lastP2.val-minVal2)/(maxVal2-minVal2)));
ctx.fillStyle='#58a6ff';ctx.beginPath();ctx.arc(lx2,ly2,5,0,Math.PI*2);ctx.fill();
ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(lx2,ly2,5,0,Math.PI*2);ctx.stroke();
ctx.fillStyle='#e6edf3';ctx.font='bold 10px Tahoma';ctx.textAlign='center';
ctx.fillText(fmtMoney(lastP2.val),lx2,ly2-12);ctx.textAlign='right';
}
function switchTab(tab){
ST.activeTab=tab;
var views=['tse-hm-mapview','tse-hm-valueview','tse-hm-watchview','tse-hm-qwatchview','tse-hm-tvview','tse-hm-tv2view'];
var tabs=['hm-tab-map','hm-tab-value','hm-tab-watch','hm-tab-qwatch','hm-tab-tv','hm-tab-tv2'];
var toolbar=el('tse-hm-toolbar');
for(var i=0;i<views.length;i++){
var v=el(views[i]);if(v)v.style.display='none';
var t=el(tabs[i]);if(t)t.classList.remove('hm-tab-active');}
var idx=tab==='map'?0:tab==='value'?1:tab==='watch'?2:tab==='qwatch'?3:tab==='tv'?4:5;
var activeView=el(views[idx]);if(activeView)activeView.style.display='flex';
var activeTab=el(tabs[idx]);if(activeTab)activeTab.classList.add('hm-tab-active');
toolbar.style.display=(tab==='map')?'flex':'none';
if(tab==='map')render();
else if(tab==='value')setTimeout(renderValueTab,60);
else if(tab==='watch'){updateWatchCount();setTimeout(renderWatchTab,60);}
else if(tab==='qwatch')setTimeout(function(){renderQWatchTab(true);},60);
else if(tab==='tv')setTimeout(function(){renderTVTab(true);},60);
else if(tab==='tv2')setTimeout(function(){renderTV2Tab(true);},60);
saveUserPrefs();
}
function toggleMinimize(wrap){
ST.minimized=!ST.minimized;
if(ST.minimized){
var views=['tse-hm-mapview','tse-hm-valueview','tse-hm-watchview','tse-hm-qwatchview','tse-hm-tvview','tse-hm-tv2view'];
for(var i=0;i<views.length;i++){var v=el(views[i]);if(v)v.style.display='none';}
el('tse-hm-toolbar').style.display='none';
wrap.style.width='320px';wrap.style.height='auto';el('hm-btn-minimize').textContent='\u25A1';}
else{switchTab(ST.activeTab);
wrap.style.width='';wrap.style.height='';el('hm-btn-minimize').textContent='\u2500';}
}
function toggleFullscreen(){
var wrap=el('tse-hm-wrap');
var fsEl=document.fullscreenElement||document.webkitFullscreenElement;
if(!fsEl){if(wrap.requestFullscreen)wrap.requestFullscreen();else if(wrap.webkitRequestFullscreen)wrap.webkitRequestFullscreen();}
else{if(document.exitFullscreen)document.exitFullscreen();else if(document.webkitExitFullscreen)document.webkitExitFullscreen();}
}
function onFullscreenChange(){
ST.fullscreen=!!(document.fullscreenElement||document.webkitFullscreenElement);
el('hm-btn-fullscreen').textContent=ST.fullscreen?'\uD83D\uDDD7':'\u26F6';
setTimeout(function(){switchTab(ST.activeTab);},150);
}
function bindWatchSearch(){
var inp=el('hm-watch-search'),res=el('hm-watch-results');
if(!inp||!res)return;
inp.addEventListener('input',function(){
var q=this.value.trim();
if(q.length<1){res.style.display='none';return;}
var keys=Object.keys(mw.AllRows),matches=[];
for(var i=0;i<keys.length;i++){
var key=keys[i];
if(!isSymbolVisible(key))continue;
var r=mw.AllRows[key];
var name=(r.l18||'')+' '+(r.l30||'');
if(name.indexOf(q)===-1)continue;
matches.push({key:key,name:r.l18||'',full:r.l30||''});}
if(matches.length===0){res.style.display='none';return;}
var html='';
for(var m=0;m<matches.length;m++){
html+='<div class="hm-watch-result" data-watch-add="'+matches[m].key+'"><b>'+matches[m].name+'</b> <span style="color:#8b949e;">'+matches[m].full+'</span></div>';}
res.innerHTML=html;res.style.display='block';});
}
function closeAllDropdowns(){
var dds=document.querySelectorAll('.hm-dd.open');
for(var i=0;i<dds.length;i++)dds[i].classList.remove('open');
}
function bindAllEvents(wrap){
bindMapEvents(el('tse-hm-map'));
bindUnifiedTooltip(wrap);
bindWatchSearch();
var ctxMenu=el('hm-context-menu');
if(ctxMenu){
ctxMenu.addEventListener('click',function(e){
var item=closestByClass(e.target,'hm-ctx-item');
if(!item)return;
var action=item.getAttribute('data-ctx-action');
var key=ST.contextMenuKey;
if(action==='watch'&&key){addWatchSymbol(key);showToast('\u0628\u0647 \u062F\u06CC\u062F\u0647\u200C\u0628\u0627\u0646 \u0627\u0636\u0627\u0641\u0647 \u0634\u062F','#238636');}
if(action==='hide'&&key){hideSymbolFromMap(key);}
hideContextMenu();});
document.addEventListener('click',function(e){
if(!closestByClass(e.target,'hm-context-menu'))hideContextMenu();});}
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
el('hm-tab-tv2').addEventListener('click',function(){switchTab('tv2');});
el('hm-btn-qwatch-reset').addEventListener('click',resetSessionExcluded);
var qwBtns=document.querySelectorAll('[data-qw-mode]');
for(var q1=0;q1<qwBtns.length;q1++)qwBtns[q1].addEventListener('click',function(){setQWatchMode(this.getAttribute('data-qw-mode'));});
var mcapDailyBtn=el('hm-btn-mcap-daily');
if(mcapDailyBtn)mcapDailyBtn.addEventListener('click',function(){CFG.mcapMode='daily';saveUserPrefs();renderMarketCapChart();});
var mcapMonthlyBtn=el('hm-btn-mcap-monthly');
if(mcapMonthlyBtn)mcapMonthlyBtn.addEventListener('click',function(){CFG.mcapMode='monthly';saveUserPrefs();renderMarketCapChart();});
var mcapOutliersBtn=el('hm-btn-mcap-outliers');
if(mcapOutliersBtn)mcapOutliersBtn.addEventListener('click',function(){
CFG.removeMcapOutliers=!CFG.removeMcapOutliers;
saveUserPrefs();renderMarketCapChart();});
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
var scCb=el('hm-sort-color');
if(scCb)scCb.addEventListener('change',function(){
CFG.sortByColor=this.checked;
if(this.checked){
CFG.sizeBy='equal';
var sb=el('hm-sizeby');
if(sb)sb.value='equal';}
saveUserPrefs();render();});
var reverseSizeCb=el('hm-reverse-size');
if(reverseSizeCb)reverseSizeCb.addEventListener('change',function(){CFG.reverseSize=this.checked;saveUserPrefs();render();});
var intraRadios=document.querySelectorAll('input[name="hm-intraday-mode"]');
for(var ir=0;ir<intraRadios.length;ir++)intraRadios[ir].addEventListener('change',function(){CFG.intradayMode=this.value;saveUserPrefs();renderIntradayChart();});
var logYCb=el('hm-log-y');
if(logYCb)logYCb.addEventListener('change',function(){CFG.intradayLogY=this.checked;saveUserPrefs();renderIntradayChart();});
var roBtn=el('hm-btn-remove-outliers');
if(roBtn)roBtn.addEventListener('click',function(){
CFG.removeOutliers=!CFG.removeOutliers;
this.style.background=CFG.removeOutliers?'#238636':'';
this.textContent=CFG.removeOutliers?'\u2713 \u067E\u0627\u0631\u0627\u0632\u06CC\u062A \u062D\u0630\u0641 \u0645\u06CC\u200C\u0634\u0648\u062F':'\uD83E\uDDF9 \u062D\u0630\u0641 \u067E\u0627\u0631\u0627\u0632\u06CC\u062A';
saveUserPrefs();renderIntradayChart();});
el('hm-btn-settings').addEventListener('click',function(){
var sp=el('tse-hm-settings');
var show=sp.style.display==='none'||sp.style.display==='';
sp.style.display=show?'block':'none';
if(show){var wr=wrap.getBoundingClientRect();
sp.style.left=Math.max(10,wr.right-390)+'px';
sp.style.top=Math.min(window.innerHeight-500,Math.max(10,wr.top+40))+'px';
renderHiddenList();syncNotifUI();}});
el('hm-set-close').addEventListener('click',function(){el('tse-hm-settings').style.display='none';});
el('hm-btn-restore-symbols').addEventListener('click',restoreHiddenSymbols);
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
var v=parseInt(this.value,10);if(v>=20&&v<=90)ST.notifSettings.badgeThreshold=v;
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
ST.watchThresholds[k2]=parseInt(e.target.value,10)||0;saveUserPrefs();}});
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
else{e.target.checked=false;showToast('\u062D\u062F\u0627\u06A9\u062B\u0631 \u06F1\u06F0 \u0646\u0645\u0627\u062F','#da3633');}}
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
var v=parseInt(this.value,10);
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
el('hm-set-gap').addEventListener('change',function(){CFG.gap=parseInt(this.value,10)||0;saveUserPrefs();render();});
el('hm-set-refresh').addEventListener('change',function(){CFG.refreshMs=parseInt(this.value,10)||2000;saveUserPrefs();restartLoop();});
var header=el('tse-hm-header');
header.addEventListener('mousedown',function(e){
if(e.target.tagName==='BUTTON'||ST.fullscreen)return;
ST.dragStart={x:e.clientX-wrap.offsetLeft,y:e.clientY-wrap.offsetTop};
e.preventDefault();});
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
document.addEventListener('click',function(){ensureAudioCtx();},{once:true});
document.addEventListener('keydown',function(){ensureAudioCtx();},{once:true});
}
function mainLoop(){
if(!ST.visible){ST.timer=setTimeout(mainLoop,CFG.refreshMs);return;}
try{
var nowMs=Date.now();
if(nowMs-ST.lastAutoSnapCheck>=15000){
ST.lastAutoSnapCheck=nowMs;
var tv=computeTvalTotal();maybeAutoSnap(tv);}
if(nowMs-ST.lastHistRec>=2000){
ST.lastHistRec=nowMs;recordHistoryLight();}
if(nowMs-(ST.lastBgSave||0)>=30000){
ST.lastBgSave=nowMs;
try{storageSave();}catch(e){}}
if(nowMs-(ST.last6MinSave||0)>=360000){
ST.last6MinSave=nowMs;
try{storageSave6Min();}catch(e){}}
checkSymbolThresholds();
if(ST.activeTab==='map')render();
else if(ST.activeTab==='value'){
if(isAfterClose()){if(!ST.valueClosedDone){renderValueTab();ST.valueClosedDone=true;}}
else{ST.valueClosedDone=false;
if(nowMs-ST.lastValueRender>=4000){ST.lastValueRender=nowMs;renderValueTab();}}}
else if(ST.activeTab==='watch'){
if(nowMs-ST.lastWatchRender>=2000){ST.lastWatchRender=nowMs;renderWatchTab();}}
else if(ST.activeTab==='qwatch')renderQWatchTab(false);
else if(ST.activeTab==='tv')renderTVTab(false);
else if(ST.activeTab==='tv2')renderTV2Tab(false);
}catch(e){}
ST.timer=setTimeout(mainLoop,CFG.refreshMs);
}
function restartLoop(){clearTimeout(ST.timer);mainLoop();}
function storageLoop(){
try{if(isAfterClose()){
var flag=ST.storagePrefix+'closed_'+todayJStr();
if(!localStorage.getItem(flag)){storageSave();localStorage.setItem(flag,'1');}}
else storageSave();}catch(e){}
ST.saveTimer=setTimeout(storageLoop,600000);
}
function destroy(){
clearTimeout(ST.timer);clearTimeout(ST.saveTimer);ST.visible=false;
saveUserPrefs();
var ids=['tse-hm-wrap','tse-hm-settings','tse-hm-tooltip'];
for(var i=0;i<ids.length;i++){var e=el(ids[i]);if(e)e.remove();}
document.removeEventListener('fullscreenchange',onFullscreenChange);
delete window.TSE_HEATMAP;
}
window.TSE_HEATMAP={
toggle:function(){var wrap=el('tse-hm-wrap');
if(wrap){ST.visible=!ST.visible;wrap.style.display=ST.visible?'flex':'none';
if(ST.visible)switchTab(ST.activeTab);}},
destroy:destroy,
refresh:function(){switchTab(ST.activeTab);}
};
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
