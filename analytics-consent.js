(function(){
'use strict';
const ID='G-Q86YNB6ZK7', KEY='h23_analytics_consent_v1';
const production=location.hostname==='h23works.com';
let choice=null, loaded=false, panel;
try{const stored=localStorage.getItem(KEY);if(stored==='granted'||stored==='denied')choice=stored;}catch(_){}
function isGranted(){return production&&choice==='granted';}
function start(){
 if(!isGranted())return;
 window['ga-disable-'+ID]=false;
 if(loaded){
  window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  return;
 }
 loaded=true;
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){window.dataLayer.push(arguments);};
 window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 window.gtag('js',new Date());
 window.gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
 const tag=document.createElement('script');
 tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+ID;
 document.head.appendChild(tag);
}
function clearAnalyticsCookies(){
 for(const item of document.cookie.split(';')){
  const name=item.split('=')[0].trim();
  if(name==='_ga'||name.startsWith('_ga_')){
   document.cookie=name+'=; Max-Age=0; path=/';
   document.cookie=name+'=; Max-Age=0; path=/; domain=h23works.com';
  }
 }
}
function applyChoice(value){
 const previous=choice;
 choice=value;
 if(value==='granted'&&previous!=='granted')start();
 else if(value!=='granted'){
  window['ga-disable-'+ID]=true;
  if(loaded)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  clearAnalyticsCookies();
 }
 if(panel)panel.hidden=choice!==null;
}
function choose(value){
 try{localStorage.setItem(KEY,value);}catch(_){}
 applyChoice(value);
}
window.addEventListener('storage',event=>{
 if(event.key===KEY||event.key===null){
  const value=event.newValue;
  applyChoice(value==='granted'||value==='denied'?value:null);
 }
});
function getField(field){
 return new Promise(resolve=>{
  let finished=false;
  const done=value=>{if(!finished){finished=true;clearTimeout(timer);resolve(value);}};
  const timer=setTimeout(()=>done(null),650);
  try{window.gtag('get',ID,field,done);}catch(_){done(null);}
 });
}
async function leadContext(){
 if(!isGranted()||!loaded||typeof window.gtag!=='function')return null;
 try{
  const [client,session]=await Promise.all([getField('client_id'),getField('session_id')]);
  if(!isGranted()||!/^\d{1,20}\.\d{1,20}$/.test(String(client||'')))return null;
  const result={analytics_consent:'granted',ga_client_id:String(client)};
  if(/^\d{1,16}$/.test(String(session||'')))result.ga_session_id=String(session);
  return result;
 }catch(_){return null;}
}
window.h23Analytics={isGranted,leadContext};
if(production){if(choice==='granted')start();else{window['ga-disable-'+ID]=true;clearAnalyticsCookies();}}
if(!production)return;
function mount(){
 const style=document.createElement('style');
 style.textContent='.h23-consent[hidden]{display:none!important}.h23-consent{position:fixed;z-index:10000;left:16px;right:16px;bottom:16px;max-width:680px;max-height:calc(100vh - 32px);overflow:auto;margin:auto;padding:18px;background:#0b1627;color:#f4f7fb;border:1px solid #526078;border-radius:14px;box-shadow:0 8px 32px #0008;font:inherit}.h23-consent p{margin:8px 0 14px;font-size:14px;line-height:1.5}.h23-consent a{color:#85c6ff;text-decoration:underline}.h23-consent-actions{display:flex;flex-wrap:wrap;gap:10px}.h23-consent button,.h23-analytics-settings{font:inherit;cursor:pointer;border:1px solid #8292a8;border-radius:8px;padding:9px 14px;background:#142338;color:#fff}.h23-consent button:focus-visible,.h23-analytics-settings:focus-visible{outline:3px solid #85c6ff;outline-offset:3px}.h23-analytics-settings{font-size:12px;margin:8px}.h23-consent strong{font-size:17px}';
 document.head.appendChild(style);
 panel=document.createElement('section');panel.className='h23-consent';panel.setAttribute('aria-label','Analytics preferences');panel.hidden=choice!==null;
 panel.innerHTML='<strong>Optional website analytics</strong><p>Allow Google Analytics to help us understand website visits and enquiries? You can decline and still use every contact option. Read our <a href="/privacy.html">Privacy Policy</a>.</p><div class="h23-consent-actions"><button type="button" data-choice="granted">Allow analytics</button><button type="button" data-choice="denied">Decline analytics</button></div>';
 panel.querySelectorAll('[data-choice]').forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.choice)));
 document.body.appendChild(panel);
 const settings=document.createElement('button');settings.type='button';settings.className='h23-analytics-settings';settings.dataset.h23AnalyticsSettings='';settings.textContent='Analytics preferences';
 (document.querySelector('footer')||document.body).appendChild(settings);
 document.addEventListener('click',event=>{if(event.target.closest?.('[data-h23-analytics-settings]')){panel.hidden=false;panel.querySelector('button').focus();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
