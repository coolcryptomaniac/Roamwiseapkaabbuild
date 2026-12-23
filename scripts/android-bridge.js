/* Android WebView navigation guard: same-site links stay inside the app,
 * explicit external new-tab links open Chrome Custom Tabs when available.
 * Folder links (/wallet/, /shop/) are opened as their index.html, because the app's local
 * server would otherwise answer them with the home page.
 * Never intercept Cashfree redirects, auth popups, tel/mailto or form submits.
 */
(function(){
 'use strict';
 if(!window.Capacitor||!window.Capacitor.isNativePlatform||!window.Capacitor.isNativePlatform())return;
 /* Capacitor's local server answers a directory URL such as /wallet/ or /shop/?x=1 with the
  * ROOT index.html, which then cannot find its styles or scripts: an unstyled, stuck copy of
  * the planner. Every bundled page is a real file, so always ask for it by name. */
 function pageFile(pathname){
  if(!pathname||pathname==='/'||pathname.slice(-1)!=='/')return '';
  return pathname+'index.html';
 }
 // Static village pages are not bundled; even externally launched local URLs must not loop.
 if(/^\/villages(?:\/|$)/.test(location.pathname)){location.replace('https://www.roamwise.co.in'+location.pathname+location.search+location.hash);return;}
 var wrong=pageFile(location.pathname);
 if(wrong){location.replace(wrong+location.search+location.hash);return;}
 var allowed=new Set(['roamwise.co.in','www.roamwise.co.in']);
 /* Heavy files the app does not bundle (build-android.yml excludes; ANDROID-SIZE-RULES.md).
  * Images, fetches and links to them load from the website instead of failing locally. */
 var SITE='https://www.roamwise.co.in';
 var REMOTE_ONLY=['/assets/editorial/','/itinerary-library/villages/photos.json','/certificates/files/','/shop/curated-src/','/assets/email/','/shop/ads/','/media-shop/ads/','/assets/img/','/assets/og/','/shop/atelier/art/','/shop/media/'];
 function remoteOnly(u){try{var x=new URL(u,location.href);if(x.origin!==location.origin)return '';for(var i=0;i<REMOTE_ONLY.length;i++){if(x.pathname.indexOf(REMOTE_ONLY[i])===0)return SITE+x.pathname+x.search;}}catch(e){}return '';}
 function fixMedia(el){
  if(!el||!el.tagName)return;
  var t=el.tagName;
  if(/^(IMG|VIDEO|AUDIO|SOURCE)$/.test(t)){
   var r=remoteOnly((el.getAttribute&&el.getAttribute('src'))||el.currentSrc||el.src||'');
   if(r){if(t==='IMG'&&el.removeAttribute)el.removeAttribute('srcset');el.src=r;
    if(t==='SOURCE'&&el.parentNode&&el.parentNode.load)el.parentNode.load();}
   if(t==='VIDEO'&&el.poster){var poster=remoteOnly(el.poster);if(poster)el.poster=poster;}
  }
  // Artwork/catalogue cards set background-image dynamically using API data.
  // Keep the local app shell but request the deliberately excluded media online.
  if(el.style&&el.style.backgroundImage){
   var old=el.style.backgroundImage;
   var next=old.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,function(m,q,url){var r=remoteOnly(url.trim());return r?'url("'+r+'")':m;});
   if(next!==old)el.style.backgroundImage=next;
  }
 }
 function sweep(root){if(!root)return;fixMedia(root);
  var nodes=root.querySelectorAll?root.querySelectorAll('img,video,audio,source,[style]'):(root.images||[]);
  for(var i=0;i<nodes.length;i++)fixMedia(nodes[i]);
 }
 document.addEventListener('error',function(ev){fixMedia(ev.target);},true);
 function install(){
  sweep(document);
  if(window.MutationObserver&&document.documentElement){
   new window.MutationObserver(function(records){for(var i=0;i<records.length;i++){
    var m=records[i];if(m.type==='attributes')fixMedia(m.target);
    else for(var j=0;j<m.addedNodes.length;j++)if(m.addedNodes[j].nodeType===1)sweep(m.addedNodes[j]);
   }}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset','poster','style']});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
 if(window.addEventListener)window.addEventListener('load',function(){sweep(document);});
 if(window.fetch){var _f=window.fetch;window.fetch=function(input,init){
  var u=typeof input==='string'?input:(input&&(input.url||input.href));var r=u&&remoteOnly(u);
  var method=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase();
  if(!r||!(/^(GET|HEAD)$/.test(method)))return _f.call(this,input,init);
  if(input&&input.url&&typeof Request!=='undefined')return _f.call(this,new Request(r,input),Object.assign({},init,{credentials:'omit'}));
  return _f.call(this,r,Object.assign({},init,{credentials:'omit'}));
 };}
 /* Keep excluded page destinations online rather than falling through to Capacitor's local home page. */
 var webOnly=new Set(['admin','agent','deck','funding-model','generator','invest','nmims','staff','villages']);
 function openSite(url){
  var site=SITE+url.pathname+url.search+url.hash;
  var b=window.Capacitor.Plugins&&window.Capacitor.Plugins.Browser;
  if(b&&b.open)b.open({url:site}).catch(function(){location.assign(site);});else location.assign(site);
 }
 document.addEventListener('click',function(ev){
  if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  var anchor=ev.target.closest&&ev.target.closest('a[href]');if(!anchor||anchor.hasAttribute('download'))return;
  var url;try{url=new URL(anchor.href,location.href);}catch{return;}
  if(!/^https?:$/.test(url.protocol))return;
  // Never rewrite OAuth, Cashfree, banking or other external payment/auth flows.
  var sameSite=url.origin===location.origin||allowed.has(url.hostname);
  if(sameSite&&webOnly.has(url.pathname.split('/')[1])){ev.preventDefault();openSite(url);return;}
  var asset=sameSite&&(remoteOnly(url.href)||(allowed.has(url.hostname)&&remoteOnly(location.origin+url.pathname+url.search)));
  if(asset){ev.preventDefault();location.assign(asset+url.hash);return;}
  if(allowed.has(url.hostname)){
   if(anchor.target==='_blank'||url.origin!==location.origin){
    ev.preventDefault();
    location.assign((pageFile(url.pathname)||url.pathname)+url.search+url.hash);
   }
   return;
  }
  /* Same-app link to a folder page: open its index.html directly (no unstyled flash). */
  if(url.origin===location.origin&&anchor.target!=='_blank'&&pageFile(url.pathname)){
   ev.preventDefault();
   location.assign(pageFile(url.pathname)+url.search+url.hash);
   return;
  }
  if(anchor.target!=='_blank')return; // retain provider redirects and SDK-owned navigation
  var browser=window.Capacitor.Plugins&&window.Capacitor.Plugins.Browser;
  if(!browser||!browser.open)return;
  ev.preventDefault();
  browser.open({url:url.href}).catch(function(){location.assign(url.href);});
 },true);
})();
