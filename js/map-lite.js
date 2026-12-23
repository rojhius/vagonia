/* Vagonia: map renderer without WebGL or third-party JS. Raster base and real GPS positions. */
(() => {
  const size=256, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const merc=([lon,lat]) => [(lon+180)/360,(1-Math.asinh(Math.tan(clamp(lat,-85.05,85.05)*Math.PI/180))/Math.PI)/2];
  const lnglat=([x,y]) => [x*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI];
  const region=[[-9.5,43],[-8.9,43.7],[-7.5,43.8],[-1.8,43.4],[.9,42.85],[3.3,42.4],[3.1,41.9],[2.15,41.35],[.4,40.5],[.06,38.85],[-.65,38.2],[-1.4,37.5],[-3.1,36.73],[-5.65,36.0],[-7.35,37.15],[-7,39.0],[-6.84,42.0],[-8.8,42.0],[-9.5,43]];
  const cities=[['Barcelona',2.17,41.39],['Madrid',-3.7,40.42],['Valencia',-.38,39.47],['Málaga',-4.42,36.72],['Sevilla',-5.98,37.39],['Bilbao',-2.93,43.26],['Zaragoza',-.89,41.65],['Oviedo',-5.8,43.36],['Lisboa',-9.14,38.72],['A Coruña',-8.41,43.36],['Murcia',-1.13,37.98],['Palma',2.65,39.57]];
  class LiteMap {
    constructor(el,onPick,onPan) {
      this.el=el; this.canvas=el.querySelector('canvas');this.ctx=this.canvas.getContext('2d');this.center=[-3.6,40];this.zoom=5;this.mode='2d';
      this.onPick=onPick;this.onPan=onPan;this.tiles=new Map();this.pointers=new Map();this.drawn=[];this.dragged=false;
      const c=this.canvas;
      c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,[e.clientX,e.clientY]);if(this.pointers.size===1){this.dragged=false;this.down=[e.clientX,e.clientY];}else this.dragged=true;});
      c.addEventListener('pointermove',e=>{
        if(!this.pointers.has(e.pointerId))return;const old=this.pointers.get(e.pointerId), p=[e.clientX,e.clientY], prev=[...this.pointers.values()];this.pointers.set(e.pointerId,p);
        if(this.pointers.size===1){if(Math.hypot(p[0]-this.down[0],p[1]-this.down[1])>5)this.dragged=true;if(this.dragged)this.pan(p[0]-old[0],p[1]-old[1]);}
        else {const v=[...this.pointers.values()], d0=Math.hypot(prev[0][0]-prev[1][0],prev[0][1]-prev[1][1]),d1=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]); if(d0>2&&d1>2)this.zoomTo(this.zoom+Math.log2(d1/d0),[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2]);}
      });
      const up=e=>{if(!this.pointers.has(e.pointerId))return;this.pointers.delete(e.pointerId);if(!this.dragged&&this.pointers.size===0&&e.type==='pointerup'){
        const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,dd=24;
        for(const m of this.drawn){const d=Math.hypot(m.x-x,m.y-y);if(d<dd){best=m;dd=d;}}if(best)this.onPick(best.id);
      }if(this.pointers.size===1)this.down=[...this.pointers.values()][0];};
      c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
      c.addEventListener('wheel',e=>{e.preventDefault();this.zoomTo(this.zoom+(e.deltaY<0?.42:-.42),[e.clientX,e.clientY]);},{passive:false});
      c.addEventListener('keydown',e=>{const a={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];if(a){e.preventDefault();this.pan(...a);}if(e.key==='+'||e.key==='=')this.zoomTo(this.zoom+1);if(e.key==='-')this.zoomTo(this.zoom-1);});
      el.querySelector('[data-zoom="in"]').onclick=()=>this.zoomTo(this.zoom+1);
      el.querySelector('[data-zoom="out"]').onclick=()=>this.zoomTo(this.zoom-1);
    }
    get scale(){return size*2**this.zoom;}
    setView(center,zoom=this.zoom){this.center=[clamp(center[0],-180,180),clamp(center[1],-85,85)];this.zoom=clamp(zoom,2,18);}
    setMode(mode){this.mode=mode;this.el.querySelector('.satcredit').hidden=mode!=='sat';this.el.querySelector('.mapcredit').hidden=mode==='sat';}
    pan(dx,dy){const p=merc(this.center);this.center=lnglat([clamp(p[0]-dx/this.scale,0,1),clamp(p[1]-dy/this.scale,.001,.999)]);this.onPan();}
    zoomTo(n,anchor){const z=clamp(n,2,18), before=this.scale, p=merc(this.center),r=this.canvas.getBoundingClientRect(), x=anchor?anchor[0]-r.left-r.width/2:0,y=anchor?anchor[1]-r.top-r.height/2:0;this.zoom=z;const after=this.scale;this.center=lnglat([clamp(p[0]+x/before-x/after,0,1),clamp(p[1]+y/before-y/after,.001,.999)]);this.onPan();}
    project(p){const a=merc(p),b=merc(this.center);return [this.w/2+(a[0]-b[0])*this.scale,this.h/2+(a[1]-b[1])*this.scale];}
    img(z,x,y,bg='dark'){
      const id=[bg,z,x,y].join('/');
      if(this.tiles.has(id))return this.tiles.get(id);
      if(this.tiles.size>=160){for(const [key,val] of this.tiles){if(val.complete){this.tiles.delete(key);break;}}if(this.tiles.size>=200)return null;}
      const image=new Image();image.referrerPolicy='strict-origin-when-cross-origin';image.failed=false;image.onerror=()=>image.failed=true;
      image.src=bg==='sat'?'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/GoogleMapsCompatible_Level8/'+z+'/'+y+'/'+x+'.jpg':'https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png';
      this.tiles.set(id,image);return image;
    }
    draw(markers,route) {
      const c=this.canvas,g=this.ctx,w=c.clientWidth,h=c.clientHeight;if(!w||!h||!g)return;
      const dpr=Math.min(2,window.devicePixelRatio||1);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}this.w=w;this.h=h;
      g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#0a1525';g.fillRect(0,0,w,h);
      // A deliberately schematic local outline is displayed only while base tiles are unavailable.
      g.beginPath();region.forEach((v,i)=>{const [x,y]=this.project(v);i?g.lineTo(x,y):g.moveTo(x,y);});g.closePath();g.fillStyle='#1b2835';g.fill();g.strokeStyle='#33475c';g.stroke();
      const z= Math.min(this.mode==='sat'?8:18,Math.max(1,Math.floor(this.zoom))), n=2**z, tile=this.scale/n, p=merc(this.center),left=p[0]*n-w/(2*tile),top=p[1]*n-h/(2*tile);
      let loaded=0,total=0;
      for(let y=Math.max(0,Math.floor(top));y<Math.min(n,Math.ceil(top+h/tile));y++)for(let x=Math.max(0,Math.floor(left));x<Math.min(n,Math.ceil(left+w/tile));x++){
        if(total++>110)continue;const img=this.img(z,x,y,this.mode==='sat'?'sat':'dark'),X=(x-left)*tile,Y=(y-top)*tile;
        if(img?.complete&&!img.failed&&img.naturalWidth){g.save();if(this.mode!=='sat'&&'filter' in g)g.filter='invert(1) hue-rotate(180deg) saturate(.62) brightness(.77)';g.drawImage(img,X,Y,Math.ceil(tile+.2),Math.ceil(tile+.2));g.restore();loaded++;}
      }
      this.el.querySelector('.tile-note').hidden=loaded>0;
      if(loaded===0 || this.mode==='sat') {
        g.font='11px Inter,sans-serif';g.textAlign='left';for(const [name,lon,lat] of cities){const [x,y]=this.project([lon,lat]);if(x<0||x>w||y<0||y>h)continue;g.fillStyle='#8c9fb2';g.fillRect(x-1,y-1,3,3);g.fillStyle='#dae5f4';g.fillText(name,x+5,y-3);}
      }
      if(route?.coords?.length>1){
        g.beginPath();route.coords.forEach((v,i)=>{const [x,y]=this.project(v);i?g.lineTo(x,y):g.moveTo(x,y);});g.strokeStyle='#22b4e6';g.lineWidth=3.5;g.setLineDash(route.schematic?[6,6]:[]);g.stroke();g.setLineDash([]);
        for(const v of route.stops||[]){const [x,y]=this.project(v);g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fillStyle='#e2f8ff';g.fill();g.strokeStyle='#087eaa';g.stroke();}
      }
      this.drawn=[]; const zf=clamp((this.zoom-5)/8,0,1);
      for(const m of markers){const [x,y]=this.project(m.p);if(x<-30||y<-30||x>w+30||y>h+30)continue;this.drawn.push({...m,x,y});const r=(m.k==='l'?4.4:3.1)+zf*3.2;
        g.beginPath();g.arc(x,y,r+3,0,Math.PI*2);g.fillStyle=m.c+'22';g.fill();g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=m.c;g.fill();g.strokeStyle='#0b1020';g.lineWidth=1.1;g.stroke();
        if(m.selected){g.beginPath();g.arc(x,y,r+5,0,Math.PI*2);g.strokeStyle='#22b4e6';g.lineWidth=2;g.stroke();g.fillStyle='#f0f8ff';g.font='600 11px Inter,sans-serif';g.fillText(m.label,x+12,y-8);}
        if(m.b!=null&&this.zoom>=9){const a=(m.b-90)*Math.PI/180;g.beginPath();g.moveTo(x+Math.cos(a)*(r+9),y+Math.sin(a)*(r+9));g.lineTo(x+Math.cos(a+.6)*(r+4),y+Math.sin(a+.6)*(r+4));g.lineTo(x+Math.cos(a-.6)*(r+4),y+Math.sin(a-.6)*(r+4));g.closePath();g.fillStyle=m.c;g.fill();}
      }
    }
  }
  window.VgLiteMap=LiteMap;
})();
