import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { rewriteOnlineCss, REMOTE_PATHS } from './online-assets.mjs';

test('excluded artwork CSS resolves from root and nested paths, leaving offline assets alone', () => {
  const css = 'a{background:url(../../assets/img/natasha/manimanash.jpg)} b{background:url("/shop/atelier/art/kumaon-patron.jpg")} c{background:url("/assets/property-photos/local.jpg")}';
  const out = rewriteOnlineCss(css, 'shop/atelier/atelier.css');
  assert.match(out, /https:\/\/www\.roamwise\.co\.in\/assets\/img\/natasha/);
  assert.match(out, /https:\/\/www\.roamwise\.co\.in\/shop\/atelier\/art\//);
  assert.match(out, /url\("\/assets\/property-photos\/local.jpg"\)/);
  assert.equal(rewriteOnlineCss(out,'shop/atelier/atelier.css'),out);
});
test('bridge resolves later-loaded media and backgrounds, leaves remote/private/non-GET calls untouched', async () => {
  let observer, error;
  const calls=[];
  const document={readyState:'complete',documentElement:{},images:[],addEventListener(type,fn){if(type==='error')error=fn;}};
  const loc={href:'https://localhost/shop/atelier/index.html',origin:'https://localhost',pathname:'/shop/atelier/index.html',search:'',hash:'',assign(){},replace(){}};
  const window={Capacitor:{isNativePlatform:()=>true,Plugins:{}},fetch:async(...args)=>{calls.push(args);},MutationObserver:class{constructor(fn){observer=fn;}observe(){}}};
  vm.runInNewContext(fs.readFileSync('scripts/android-bridge.js','utf8'),{URL,Set,Object,window,document,location:loc});
  const video={tagName:'VIDEO',src:'/shop/media/film-drop-reel.mp4',poster:'/shop/media/film-drop-reel-cover.jpg',nodeType:1};
  const tile={tagName:'DIV',style:{backgroundImage:'url("/shop/atelier/art/kumaon-patron.jpg")'},nodeType:1};
  observer([{type:'childList',addedNodes:[video,tile]}]);
  assert.equal(video.src,'https://www.roamwise.co.in/shop/media/film-drop-reel.mp4');
  assert.equal(video.poster,'https://www.roamwise.co.in/shop/media/film-drop-reel-cover.jpg');
  assert.equal(tile.style.backgroundImage,'url("https://www.roamwise.co.in/shop/atelier/art/kumaon-patron.jpg")');
  const pic={tagName:'IMG',src:'https://localhost/assets/img/natasha/photo.jpg',removeAttribute(){}};
  error({target:pic}); assert.equal(pic.src,'https://www.roamwise.co.in/assets/img/natasha/photo.jpg');
  const stay={tagName:'IMG',src:'https://localhost/assets/property-photos/house.jpg',removeAttribute(){}};
  error({target:stay}); assert.equal(stay.src,'https://localhost/assets/property-photos/house.jpg');
  await window.fetch('/assets/img/one.jpg',{method:'GET',credentials:'include'});
  await window.fetch('/assets/img/one.jpg',{method:'POST',body:'x'});
  await window.fetch('/itinerary-library/villages/manifest.json');
  assert.equal(calls[0][0],'https://www.roamwise.co.in/assets/img/one.jpg');assert.equal(calls[0][1].credentials,'omit');
  assert.equal(calls[1][0],'/assets/img/one.jpg');assert.equal(calls[2][0],'/itinerary-library/villages/manifest.json');
});
test('every new online-only asset prefix is blocked by CI and covered in the runtime bridge',()=>{
  const workflow=fs.readFileSync('.github/workflows/build-android.yml','utf8');
  const bridge=fs.readFileSync('scripts/android-bridge.js','utf8');
  for(const path of REMOTE_PATHS){
    assert.ok(workflow.includes("--exclude='"+path+"'"),path);
    assert.ok(workflow.includes(path.slice(1)),path);
    assert.ok(bridge.includes("'"+path+"'"),path);
  }
  assert.ok(workflow.includes("--exclude='/villages/'"));
  const minSdkGuard=workflow.match(/grep -Eq "([^"\n]+)" <<< "\$SDK_BADGING"/);
  assert.ok(minSdkGuard,'SDK verification must use actual APK badging');
  const minSdkPattern=new RegExp(minSdkGuard[1],'m');
  for(const label of ['sdkVersion','minSdkVersion']){
    assert.ok(minSdkPattern.test(label+":'24'"),label+' API24');
    assert.ok(!minSdkPattern.test(label+":'26'"),label+' API26');
    assert.ok(!minSdkPattern.test(label+":'240'"),label+' malformed');
  }
  assert.ok(!minSdkPattern.test("targetSdkVersion:'36'"),'missing min SDK');
  assert.ok(workflow.includes("targetSdkVersion:'36'"));
  assert.match(workflow,/minSdk 24\b/);
  assert.match(workflow,/targetSdk 36\b/);
});
