import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
const root='android/app/src/main',java=root+'/java/com/gyanverse/roamwise';
mkdirSync(java,{recursive:true});
writeFileSync(java+'/RoamWiseNotificationChannels.java',`package com.gyanverse.roamwise;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;
/** Create only missing channels; the system preserves existing user choices. */
public final class RoamWiseNotificationChannels {
 private static void add(NotificationManager m,String id,String name,String desc,int importance,boolean badge) {
   if(m.getNotificationChannel(id)!=null)return;
   NotificationChannel c=new NotificationChannel(id,name,importance);
   c.setDescription(desc); c.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
   c.setShowBadge(badge);
   if(importance<=NotificationManager.IMPORTANCE_LOW){c.setSound(null,null);c.enableVibration(false);}
   m.createNotificationChannel(c);
 }
 public static void install(Context ctx) {
   if(Build.VERSION.SDK_INT<26)return;
   NotificationManager m=ctx.getSystemService(NotificationManager.class);if(m==null)return;
   add(m,"rw_booking","Bookings & trips","Confirmations and travel reminders",NotificationManager.IMPORTANCE_DEFAULT,true);
   add(m,"rw_account","Account","Security and membership updates",NotificationManager.IMPORTANCE_DEFAULT,true);
   add(m,"rw_safety","Travel safety","Time-sensitive route and safety alerts",NotificationManager.IMPORTANCE_HIGH,true);
   add(m,"rw_partner","Partner & creator work","Bookings and creator matches",NotificationManager.IMPORTANCE_DEFAULT,true);
   add(m,"rw_travel","Travel inspiration","Opt-in guides and destination ideas",NotificationManager.IMPORTANCE_LOW,false);
   add(m,"rw_offers","Offers & benefits","Opt-in verified perks",NotificationManager.IMPORTANCE_MIN,false);
   add(m,"rw_shop","RoamWise shop","Opt-in merchandise updates",NotificationManager.IMPORTANCE_MIN,false);
   add(m,"rw_operations","RoamWise team","Staff-only operational digests",NotificationManager.IMPORTANCE_LOW,false);
 }
}
`);
const p=java+'/MainActivity.java';let activity=readFileSync(p,'utf8');
if(!activity.includes('RoamWiseNotificationChannels.install(this);')){
 if(!activity.includes('super.onCreate(savedInstanceState);'))throw Error('MainActivity anchor missing');
 activity=activity.replace('super.onCreate(savedInstanceState);','super.onCreate(savedInstanceState);\n        RoamWiseNotificationChannels.install(this);');
 writeFileSync(p,activity);
}
const manifest=root+'/AndroidManifest.xml';let m=readFileSync(manifest,'utf8');
const key='com.google.firebase.messaging.default_notification_channel_id';
if(!m.includes(key)){const i=m.indexOf('>',m.indexOf('<application'));if(i<0)throw Error('Application missing');m=m.slice(0,i+1)+'\n        <meta-data android:name="'+key+'" android:value="rw_account" />'+m.slice(i+1);writeFileSync(manifest,m);}
