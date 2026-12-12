/* 無夜仙城 網頁版：在 Claude 以外執行時，用 Firebase 代替 Claude 平台的 db／user／room（AI 關閉） */
(function(){
if(window.claude||/claudeusercontent\.com$/.test(location.hostname))return;
var V='10.12.2';['app','auth','firestore','database'].forEach(function(n){document.write('<script src="https://www.gstatic.com/firebasejs/'+V+'/firebase-'+n+'-compat.js"><\/script>')});
document.write('<script src="web2.js"><\/script>');
})();
