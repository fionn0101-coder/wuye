(function(){
  const nodes=[
    {key:'jt',name:'境界試煉',gate:'act',landmark:[.17,.15],label:[.18,.222]},
    {key:'rift',name:'天道裂痕',timer:'rf',landmark:[.49,.17],label:[.48,.222]},
    {key:'gw',name:'仙盟官階',landmark:[.83,.124],label:[.83,.205]},
    {key:'tower',name:'鎮妖塔',gate:'act',landmark:[.148,.371],label:[.166,.504]},
    {key:'lc',name:'靈潮獸襲',timer:'lc',landmark:[.52,.408],label:[.5,.493]},
    {key:'lj',name:'論劍天梯',timer:'lj',landmark:[.86,.445],label:[.874,.534]},
    {key:'dun',name:'禁地探索',gate:'dun',landmark:[.171,.805],label:[.169,.863]},
    {key:'boss',name:'世界王',gate:'act',timer:'wb',landmark:[.466,.681],label:[.48,.848]},
    {key:'zy',name:'陣營戰',timer:'zy',landmark:[.827,.779],label:[.866,.864]},
  ];

  // 依成圖上的雲帶與水岸畫地界。點擊判定與開放遮罩讀取同一張分區圖。
  const west=[[0,.352],[.076,.358],[.123,.33],[.171,.301],[.224,.361],[.271,.364],
    [.308,.301],[.354,.275],[.397,.323],[.435,.298],[.477,.284],[.523,.275],
    [.565,.321],[.615,.36],[.655,.334],[.7,.337],[.747,.328],[.8,.355],[.851,.329],
    [.904,.314],[.95,.299],[1,.281]];
  const east=[[0,.639],[.074,.643],[.131,.621],[.18,.6],[.218,.556],[.262,.579],
    [.3,.663],[.35,.693],[.39,.694],[.428,.68],[.48,.635],[.526,.608],[.574,.608],
    [.62,.644],[.665,.626],[.712,.604],[.76,.626],[.814,.645],[.87,.647],[.927,.616],[1,.635]];
  const north=[[0,.253],[.056,.253],[.109,.26],[.149,.273],[.19,.273],[.235,.294],[.275,.316],
    [.324,.315],[.365,.291],[.403,.287],[.44,.297],[.48,.294],[.521,.28],[.557,.28],
    [.593,.257],[.632,.244],[.67,.247],[.717,.276],[.756,.304],[.806,.305],[.852,.29],
    [.907,.284],[.95,.275],[1,.264]];
  const south=[[0,.57],[.049,.583],[.089,.606],[.132,.619],[.177,.628],[.22,.633],[.27,.642],
    [.316,.63],[.355,.613],[.398,.597],[.444,.586],[.49,.57],[.535,.571],[.578,.593],
    [.62,.613],[.668,.631],[.708,.622],[.751,.61],[.796,.607],[.841,.625],[.88,.633],[.938,.614],[1,.61]];

  function interpolate(line,t){
    const i=line.findIndex(([at])=>at>=t);
    if(i<=0)return line[0][1];
    const [start,from]=line[i-1], [end,to]=line[i];
    return from+(to-from)*(t-start)/(end-start);
  }

  const grid=192,owners=new Uint8Array(grid*grid);
  for(let y=0;y<grid;y++){
    const py=(y+.5)/grid;
    const left=interpolate(west,py),right=interpolate(east,py);
    for(let x=0;x<grid;x++){
      const px=(x+.5)/grid;
      const row=py<interpolate(north,px)?0:py<interpolate(south,px)?1:2;
      const col=px<left?0:px<right?1:2;
      owners[y*grid+x]=row*3+col;
    }
  }
  const regions=createRealmMap([],grid,grid,{ownership:owners});
  let previous;

  function element(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text)node.textContent=text;
    return node;
  }

  function artLayer(className){
    const layer=element('img','war-region-art '+className);
    layer.src='art/war_world_map.webp';
    layer.alt='';
    layer.draggable=false;
    layer.setAttribute('aria-hidden','true');
    return layer;
  }

  function applyMask(layer,mask){
    layer.style.webkitMaskImage=layer.style.maskImage='url('+mask+')';
  }

  // Touch uses native two-axis scrolling; desktop also supports grabbing the map.
  function bindMousePan(scroll){
    let drag=null,suppressClick=false;
    scroll.addEventListener('pointerdown',e=>{
      drag=null;suppressClick=false;
      if(e.pointerType!=='mouse'||e.button!==0)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:scroll.scrollLeft,top:scroll.scrollTop};
    });
    scroll.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId||!(e.buttons&1))return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!suppressClick){
        if(Math.hypot(dx,dy)<=8)return;
        suppressClick=true;
        scroll.setPointerCapture(e.pointerId);
        scroll.classList.add('war-map-dragging');
      }
      scroll.scrollLeft=drag.left-dx;scroll.scrollTop=drag.top-dy;
    });
    const end=e=>{
      if(drag?.id!==e.pointerId)return;
      drag=null;scroll.classList.remove('war-map-dragging');
    };
    scroll.addEventListener('pointerup',end);
    scroll.addEventListener('pointercancel',end);
    scroll.addEventListener('lostpointercapture',end);
    scroll.addEventListener('click',e=>{
      if(!suppressClick||e.detail===0)return;
      suppressClick=false;e.preventDefault();e.stopImmediatePropagation();
    },true);
  }

  window.renderWarTree=function(host,configureNode){
    const scroll=element('section','war-tree-scroll');
    scroll.setAttribute('aria-label','征戰');
    const tree=element('div','war-tree'),board=element('div','war-puzzle-board');
    scroll.dataset.noswipe='';
    tree.append(board);
    scroll.append(tree);host.append(scroll);
    const gray=artLayer('war-region-gray'),color=artLayer('war-region-color');
    board.append(gray,color);
    const labels=nodes.map(node=>{
      const button=element('button','gsB war-tree-node');
      button.type='button';button.dataset.k=node.key;
      button.style.left=(node.label[0]*100)+'%';
      button.style.top=(node.label[1]*100)+'%';
      button.append(element('b',null,node.name));
      configureNode(button,node);
      board.append(button);
      return button;
    });
    regions.bindClicks(board,scroll,labels);
    bindMousePan(scroll);
    const open=labels.map(button=>!button.classList.contains('lk'));
    const fresh=open.map((unlocked,index)=>unlocked&&previous&&!previous[index]);
    const shown=open.map((unlocked,index)=>unlocked&&!fresh[index]);
    previous=open;
    applyMask(color,regions.maskURL(shown));
    for(const [index,unlocked] of fresh.entries()){
      if(!unlocked)continue;
      const reveal=artLayer('war-region-color war-region-reveal');
      const mask=regions.maskURL(nodes.map((_,i)=>i===index));
      // With intersect compositing, the transparent radial layer prevents a flash before animation begins.
      reveal.style.webkitMaskImage=reveal.style.maskImage='url('+mask+'),linear-gradient(transparent,transparent)';
      board.append(reveal);
      revealRealmRegion(reveal,mask,nodes[index].landmark,()=>{
        shown[index]=true;
        applyMask(color,regions.maskURL(shown));
        reveal.remove();
      });
    }
    return scroll;
  };
})();
