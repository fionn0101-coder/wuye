(function(){
if(window.claude||typeof firebase==='undefined')return;
var C={apiKey:"AIzaSyAB1k0J3prh29K1g_ekxFWwarjGg1eKlpc",authDomain:"wuye-xiancheng.firebaseapp.com",projectId:"wuye-xiancheng",storageBucket:"wuye-xiancheng.firebasestorage.app",messagingSenderId:"497326248185",appId:"1:497326248185:web:f0e8f74c7c1f6afb365228",databaseURL:"https://wuye-xiancheng-default-rtdb.asia-southeast1.firebasedatabase.app"};
firebase.initializeApp(C);
var authP=new Promise(function(res){var done=false;firebase.auth().onAuthStateChanged(function(u){if(u&&!done){done=true;res(u)}});firebase.auth().signInAnonymously().catch(function(e){console.warn('auth',e);if(!done){done=true;res(null)}})});
/* Firestore：巢狀物件／陣列存成字串，頂層數字字串照存（可查詢） */
var J='\u0001';
function enc(o){var r={};for(var k in o){var v=o[k];if(v===undefined||typeof v==='function')continue;r[k]=(v!==null&&typeof v==='object')?J+JSON.stringify(v):v}return r}
function dec(o){if(!o)return o;var r={};for(var k in o){var v=o[k];r[k]=(typeof v==='string'&&v.charAt(0)===J)?JSON.parse(v.slice(1)):v}return r}
function snap(s){return{id:s.id,exists:s.exists,data:function(){return s.exists?dec(s.data()):undefined},metadata:s.metadata}}
function qsnap(q){var d=q.docs.map(snap);return{docs:d,size:d.length,empty:!d.length,forEach:function(f){d.forEach(f)},metadata:q.metadata}}
function wq(q){return{get:function(){return q.get().then(qsnap)},where:function(a,b,c){return wq(q.where(a,b,c))},orderBy:function(a,b){return wq(q.orderBy(a,b))},limit:function(n){return wq(q.limit(n))},onSnapshot:function(f,e){return q.onSnapshot(function(s){f(qsnap(s))},e||function(){})}}}
function wcol(c){var o=wq(c);o.doc=function(id){return wdoc(id==null?c.doc():c.doc(String(id)))};o.add=function(d){return c.add(enc(d)).then(wdoc)};o.id=c.id;return o}
function wdoc(d){return{id:d.id,get:function(){return d.get().then(snap)},set:function(v,opt){return d.set(enc(v),opt||{})},update:function(v){return d.update(enc(v))},delete:function(){return d.delete()},collection:function(n){return wcol(d.collection(n))},onSnapshot:function(f,e){return d.onSnapshot(function(s){f(snap(s))},e||function(){})}}}
var FS=null;function db(){if(!FS){var f=firebase.firestore();try{f.settings({ignoreUndefinedProperties:true,merge:true})}catch(e){}FS={collection:function(p){return wcol(f.collection(p))},doc:function(p){return wdoc(f.doc(p))}}}return FS}
/* 多人連線：Realtime Database，每人一筆 presence，最多每 250ms 寫一次 */
function room(uid){var rdb=firebase.database(),base=rdb.ref('room/main'),me=base.child(uid),st={},last=0,tm=null,map={},cbs=[],ec=[];
 me.onDisconnect().remove();
 function flush(){tm=null;last=Date.now();var v=JSON.parse(JSON.stringify(st));v._t=firebase.database.ServerValue.TIMESTAMP;return me.set(v)}
 var emitT=null;function emit(){if(emitT)return;emitT=setTimeout(function(){emitT=null;var now=Date.now(),P=[];for(var k in map){var p=map[k];if(!p)continue;P.push({peer:k,sameTab:k===uid,kind:'user',presence:p})}cbs.forEach(function(f){try{f({peers:P})}catch(e){console.warn(e)}})},120)}
 var on=false;function sub(){if(on)return;on=true;var h=function(s){map[s.key]=s.val();emit()};base.on('child_added',h,function(e){ec.forEach(function(f){f(e)})});base.on('child_changed',h);base.on('child_removed',function(s){delete map[s.key];emit()})}
 return{presence:function(o){for(var k in o)st[k]=o[k];var d=Date.now()-last;if(d>=250){if(tm){clearTimeout(tm);tm=null}return flush()}if(!tm)tm=setTimeout(flush,250-d);return Promise.resolve()},
  onPeers:function(f,e){cbs.push(f);if(e)ec.push(e);sub();emit()},
  onConnection:function(f,e){rdb.ref('.info/connected').on('value',function(s){f(!!s.val())},e||function(){})}}}
var ROOM=null;
window.claude={use:function(n){return authP.then(function(u){if(!u)return null;
 if(n==='user')return{id:function(){return Promise.resolve('w_'+u.uid)}};
 if(n==='db')return db();
 if(n==='room'){ROOM=ROOM||room('w_'+u.uid);return ROOM}
 return null})}};
window.WUYE_WEB=1;
})();
