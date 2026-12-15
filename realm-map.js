(function(){
  window.createRealmMap=function(groups,MW,MH,{aspect=1.5,firstWeight=.55,ownership=null}={}){
    // 區塊圖：加雜訊扭曲的就近分區 → 接縫不規則
    let RM=ownership;
    function hsh(x,y){let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
    function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,s=t=>t*t*(3-2*t),a=hsh(xi,yi),b=hsh(xi+1,yi),c=hsh(xi,yi+1),d=hsh(xi+1,yi+1),u=s(xf),v=s(yf);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
    function fbm(x,y){return vn(x,y)*.55+vn(x*2.1,y*2.1)*.3+vn(x*4.3,y*4.3)*.15}
    function regionMap(){if(RM)return RM;RM=new Uint8Array(MW*MH);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const x=i/MW,y=j/MH,wx=x+(fbm(x*5,y*5)-.5)*.16,wy=y+(fbm(x*5+9,y*5+4)-.5)*.16;let best=0,bd=1e9;
      groups.forEach((points,k)=>{for(const[sx,sy]of points){const dx=(wx-sx),dy=(wy-sy)*aspect,dd=(dx*dx+dy*dy)*(k===0?firstWeight:1);if(dd<bd){bd=dd;best=k}}});RM[j*MW+i]=best}return RM}
    // 依開放區塊做遮罩（羽化邊＝墨暈）
    function bindClicks(map, wrap, labels){
      let press=null;
      map.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        press={id:e.pointerId,x:e.clientX,y:e.clientY,left:wrap.scrollLeft,top:wrap.scrollTop,moved:false};
      });
      const trackMove=e=>{
        if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)press.moved=true;
      };
      map.addEventListener('pointermove',trackMove);
      map.addEventListener('pointerup',trackMove);
      map.addEventListener('pointercancel',e=>{if(press?.id===e.pointerId)press.moved=true});
      map.addEventListener('click',e=>{
        const start=press;
        press=null;
        if(e.detail>0&&start&&(start.moved||start.left!==wrap.scrollLeft||start.top!==wrap.scrollTop)){
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        if(e.target!==map||e.detail===0)return;
        const bounds=map.getBoundingClientRect();
        if(!bounds.width||!bounds.height)return;
        const x=Math.floor((e.clientX-bounds.left)/bounds.width*MW);
        const y=Math.floor((e.clientY-bounds.top)/bounds.height*MH);
        if(x<0||x>=MW||y<0||y>=MH)return;
        labels[regionMap()[y*MW+x]].click();
      },true);
    }
    function maskURL(on){const R=regionMap(),A=new Float32Array(MW*MH);for(let i=0;i<A.length;i++)A[i]=on[R[i]]?1:0;
     const B=new Float32Array(A.length);for(let pass=0;pass<2;pass++){for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){let s=0,n=0;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const x=i+di,y=j+dj;if(x<0||y<0||x>=MW||y>=MH)continue;s+=(pass?B:A)[y*MW+x];n++}(pass?A:B)[j*MW+i]=s/n}}
     const c=document.createElement('canvas');c.width=MW;c.height=MH;const g=c.getContext('2d'),im=g.createImageData(MW,MH);for(let i=0;i<A.length;i++){im.data[i*4+3]=Math.round(Math.min(1,A[i]*1.25)*255)}g.putImageData(im,0,0);return c.toDataURL()}
    return {regionMap,maskURL,bindClicks};
  };
  window.revealRealmRegion=function(layer,mask,[x,y],onComplete){
    const cx=.5+(x-.5)*.35,cy=.46+(y-.46)*.35,start=performance.now()+500;
    function frame(time){
      if(!layer.isConnected)return;
      const progress=Math.max(0,Math.min(1,(time-start)/1700)),radius=progress*95;
      const circle="radial-gradient(circle at "+(cx*100)+"% "+(cy*100)+"%,#000 "+radius+"%,transparent "+(radius+12)+"%)";
      layer.style.webkitMaskImage=layer.style.maskImage="url("+mask+"),"+circle;
      if(progress<1)requestAnimationFrame(frame);else onComplete();
    }
    requestAnimationFrame(frame);
  };
})();
