import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
test('configure native channels without overwriting existing choices; idempotent activity/manifest',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'rw-notify-')),root=join(cwd,'android/app/src/main'),java=join(root,'java/com/gyanverse/roamwise');
 try{
  mkdirSync(java,{recursive:true});writeFileSync(join(java,'MainActivity.java'),'class MainActivity { void onCreate() { super.onCreate(savedInstanceState); } }');
  writeFileSync(join(root,'AndroidManifest.xml'),'<manifest><application android:label="RoamWise"></application></manifest>');
  const script=fileURLToPath(new URL('./configure-notification-channels.mjs',import.meta.url));
  for(let i=0;i<2;i++)execFileSync(process.execPath,[script],{cwd});
  const c=readFileSync(join(java,'RoamWiseNotificationChannels.java'),'utf8');
  assert.match(c,/getNotificationChannel\(id\)!=null\)return/);
  assert.match(c,/VISIBILITY_PRIVATE/);
  for(const id of ['booking','account','safety','partner','travel','offers','shop','operations'])assert.ok(c.includes('"rw_'+id+'"'));
  assert.match(c,/"rw_safety"[^\n]+IMPORTANCE_HIGH/);assert.match(c,/"rw_offers"[^\n]+IMPORTANCE_MIN/);
  assert.equal(readFileSync(join(java,'MainActivity.java'),'utf8').split('RoamWiseNotificationChannels.install(this);').length,2);
  assert.equal(readFileSync(join(root,'AndroidManifest.xml'),'utf8').split('default_notification_channel_id').length,2);
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
