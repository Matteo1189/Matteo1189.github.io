
(() => {
"use strict";
const ID="G-S57DEBLWG9", KEY="mdm-analytics-consent-v1", DAYS=180, en=document.documentElement.lang==="en";
const t=(it,eng)=>en?eng:it;
const policy=en?"/en/privacy/":"/privacy/";
let choice=null,active=false,banner,previousFocus=null,ytPromise;
const frames=new Map(),localStarts=new WeakSet();
function read(){try{const x=JSON.parse(localStorage.getItem(KEY)||"null");return x&&typeof x.allow==="boolean"&&Date.now()-x.time>=0&&Date.now()-x.time<DAYS*86400000?x.allow:null;}catch{return null;}}
function save(allow){try{localStorage.setItem(KEY,JSON.stringify({allow,time:Date.now()}));}catch{}choice=allow;}
function eraseCookies(){for(const item of document.cookie.split(";")){const name=item.split("=")[0].trim();if(!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name))continue;for(const domain of ["","; Domain="+location.hostname,"; Domain=matteodimattia.com"]){document.cookie=name+"=; Max-Age=0; Path=/"+domain+"; SameSite=Lax; Secure";}}}
function emit(name,params){if(active&&choice===true&&typeof window.gtag==="function")window.gtag("event",name,params);}
function start(){
 if(active||choice!==true)return;
 active=true;window["ga-disable-"+ID]=false;window.dataLayer=window.dataLayer||[];
 window.gtag=function(){window.dataLayer.push(arguments);};
 window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 window.gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 window.gtag("js",new Date());
 window.gtag("config",ID,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:DAYS*86400,cookie_update:false});
 const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+ID;document.head.append(s);
 for(const frame of frames.keys())attachYouTube(frame);
}
function closeBanner(){if(!banner)return;banner.hidden=true;if(previousFocus&&document.contains(previousFocus))previousFocus.focus();previousFocus=null;}
function select(allow){
 const wasActive=active;save(allow);
 if(allow){start();closeBanner();return;}
 window["ga-disable-"+ID]=true;active=false;eraseCookies();closeBanner();
 if(wasActive)location.reload();
}
function show(focus=false){if(!banner)return;previousFocus=document.activeElement;banner.hidden=false;if(focus)banner.querySelector("button").focus();}
function initBanner(){
 banner=document.createElement("section");banner.className="mdm-cookie";banner.hidden=true;banner.setAttribute("aria-label",t("Preferenze cookie","Cookie preferences"));banner.setAttribute("role","region");
 const h=document.createElement("h2");h.textContent=t("La tua privacy","Your privacy");
 const p=document.createElement("p");p.textContent=t("Uso cookie facoltativi di Google Analytics per capire come viene visitato il portfolio. Puoi rifiutarli e navigare normalmente. I video YouTube si attivano separatamente su richiesta.","I use optional Google Analytics cookies to understand how visitors use the portfolio. You can decline and browse normally. YouTube videos load separately on request.");
 const a=document.createElement("a");a.href=policy;a.textContent=t("Privacy e cookie","Privacy & cookies");p.append(" ",a);
 const actions=document.createElement("div");actions.className="mdm-cookie-actions";
 for(const [allow,label] of [[false,t("Rifiuta","Decline")],[true,t("Accetta statistiche","Accept analytics")]]){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=()=>select(allow);actions.append(b);}
 banner.append(h,p,actions);document.body.append(banner);
 document.querySelectorAll("[data-privacy-settings]").forEach(b=>b.addEventListener("click",()=>show(true)));
 if(choice===null)show();else if(choice===true)start();else eraseCookies();
}
function loadYT(){
 if(window.YT&&typeof window.YT.Player==="function")return Promise.resolve(window.YT);
 if(ytPromise)return ytPromise;
 ytPromise=new Promise((resolve,reject)=>{
  const prior=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{try{if(typeof prior==="function")prior();}finally{resolve(window.YT);}};
  const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.async=true;s.onerror=()=>reject(new Error("YouTube API unavailable"));document.head.append(s);
 });return ytPromise;
}
function attachYouTube(frame){
 const state=frames.get(frame);if(!state||state.attached||!active||choice!==true)return;state.attached=true;
 loadYT().then(YT=>{if(!active||!frame.isConnected)return;const markStart=()=>{if(!state.started){state.started=true;emit("portfolio_video_start",{video_title:state.title,video_provider:"youtube"});}};
 new YT.Player(frame,{events:{onReady(e){if(e.target.getPlayerState()===1)markStart();},onStateChange(e){
  if(e.data===1)markStart();
  if(e.data===0){if(state.started)emit("portfolio_video_complete",{video_title:state.title,video_provider:"youtube"});state.started=false;}
 }}});}).catch(()=>{state.attached=false;});
}
function activateVideo(link){
 const box=link.closest(".player");if(!box)return;
 const id=link.dataset.youtubePlay;if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
 // Keep the embed inert until playback is requested, independently of analytics.
 const source=box.querySelector("template[data-player]")?.content.querySelector("iframe");
 const frame=source ? document.importNode(source,true) : document.createElement("iframe");
 const url="https://www.youtube-nocookie.com/embed/"+id;
 if(!source){
  frame.title=box.dataset.title||"YouTube video";frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";
 }
 frame.src=url+"?autoplay=1&playsinline=1&enablejsapi=1&origin="+encodeURIComponent(location.origin);
 box.replaceChildren(frame);frames.set(frame,{title:frame.title,attached:false,started:false});emit("portfolio_video_request",{video_title:frame.title,video_provider:"youtube"});attachYouTube(frame);frame.focus();
}
choice=read();window["ga-disable-"+ID]=choice!==true;
initBanner();
document.addEventListener("click",e=>{
 const a=e.target.closest&&e.target.closest("a");if(!a)return;
 if(a.hasAttribute("data-youtube-play")&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();activateVideo(a);return;}
 const href=a.getAttribute("href")||"";
 let method=null;
 if(/^mailto:/i.test(href))method="email";else if(/^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//i.test(href))method="whatsapp";else if(/^https:\/\/(?:www\.)?linkedin\.com\//i.test(href))method="linkedin";
 if(method)emit("contact_click",{contact_method:method});
});
document.addEventListener("play",e=>{
 const v=e.target;if(!(v instanceof HTMLVideoElement)||v.closest(".hero")||v.getAttribute("aria-hidden")==="true"||localStarts.has(v))return;
 if(!active)return;localStarts.add(v);emit("portfolio_video_start",{video_title:v.getAttribute("aria-label")||"Portfolio video",video_provider:"local"});
},true);
document.addEventListener("ended",e=>{const v=e.target;if(!(v instanceof HTMLVideoElement)||!localStarts.has(v))return;emit("portfolio_video_complete",{video_title:v.getAttribute("aria-label")||"Portfolio video",video_provider:"local"});localStarts.delete(v);},true);
window.addEventListener("storage",e=>{if(e.key===KEY&&read()!==choice){window["ga-disable-"+ID]=true;active=false;location.reload();}});
})();
