/* Model families, not exact compositions or operator claims. Series mappings checked against Renfe fleet pages. */
(() => {
  const M={
    ave:{label:'Alta velocidad · Familia AVE',color:'#b048a5',n:8,len:25,W:2.95,H:4.0,nose:10,windows:[[2.25,3.05]],electric:true},
    avant:{label:'Media distancia rápida · Familia Avant',color:'#ec7650',n:4,len:25,W:2.88,H:4.1,nose:5.7,windows:[[2.16,2.95]],electric:true},
    alvia:{label:'Larga distancia · Familia Alvia',color:'#9b4f9d',n:10,len:13,W:2.82,H:3.72,nose:5.2,windows:[[1.8,2.55]],electric:true},
    regional:{label:'Media distancia · Familia Regional',color:'#f38b32',n:3,len:25,W:2.85,H:3.95,nose:3.6,windows:[[2.1,2.98]],electric:false},
    c:{label:'Cercanías · Maqueta genérica',color:'#d83742',n:4,len:20,W:2.95,H:4.18,nose:2.1,windows:[[2.1,3.0]],electric:true},
    l:{label:'Larga y media · Maqueta genérica',color:'#7a91ad',n:5,len:22,W:2.9,H:3.95,nose:3.5,windows:[[2.2,3.0]],electric:false}
  };
  const lookup={'100':'ave','102':'ave','103':'ave','112':'ave','104':'avant','114':'avant','130':'alvia','730':'alvia','449':'regional','598':'regional','599':'regional','592':'regional','596':'regional'};
  function key(t){
    if(t.k==='c')return 'c';
    if(lookup[t.series])return lookup[t.series];
    const s=String(t.service||'').toUpperCase();
    if(/(^|\W)AVE(\W|$)/.test(s))return 'ave';
    if(/(^|\W)AVANT(\W|$)/.test(s))return 'avant';
    if(/(^|\W)ALVIA(\W|$)/.test(s))return 'alvia';
    if(/(^|\W)(REGIONAL|REGIONAL EXPRÉS|MEDIA DISTANCIA|MD)(\W|$)/.test(s))return 'regional';
    return 'l';
  }
  function illustration(t) {
    const k=key(t),m=M[k],col=m.color;
    const profile={ave:'M12 61L11 39Q13 30 26 29L189 29Q214 29 229 47L238 58L231 65H18Z',avant:'M12 64V37Q12 28 27 28H195Q213 29 223 42L237 60L230 65Z',alvia:'M12 64V42Q14 36 27 36H175V31H194Q202 32 213 47L238 59L230 64Z',regional:'M12 64V36Q15 29 29 29H204Q218 30 225 40L238 57L230 65Z',c:'M12 65V29Q15 24 27 24H213Q225 24 230 33L238 59L231 65Z',l:'M12 65V34Q18 28 27 28H211Q224 28 233 42L238 60L232 65Z'}[k];
    const roof=k==='alvia'?179:199;
    const windows=Array.from({length:k==='alvia'?7:9},(_,i)=>'<rect x="'+(25+i*18)+'" y="'+(k==='alvia'?42:36)+'" width="12" height="9" rx="1.5" fill="#121d35"/>').join('');
    const door=k==='c'?'<rect x="50" y="33" width="15" height="29" rx="2" fill="#c93b46"/><rect x="140" y="33" width="15" height="29" rx="2" fill="#c93b46"/>':'<rect x="20" y="36" width="9" height="26" rx="1" fill="#7595ae"/>';
    const roofGear=m.electric?'<path d="M92 28l9-10 15 0 7 9M96 18l19-5" fill="none" stroke="#90a5b7" stroke-width="2"/>':'<rect x="84" y="25" width="35" height="4" rx="2" fill="#9caabd"/>';
    return '<svg viewBox="0 0 250 83" aria-hidden="true"><path d="M7 73H244" stroke="#51697b" stroke-width="2"/><path d="'+profile+'" fill="#dce8f1" stroke="#64788b"/><path d="M13 57H230L237 60 230 62H13Z" fill="'+col+'"/>'+windows+door+roofGear+'<path d="M'+roof+' 34Q215 35 223 46L216 48H'+roof+'Z" fill="#1b2b40"/><rect x="37" y="65" width="34" height="6" rx="3" fill="#1f2c3c"/><rect x="172" y="65" width="33" height="6" rx="3" fill="#1f2c3c"/><path d="M230 57h5" stroke="#fcf5c2" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  globalThis.VgModels={M,key,illustration};
})();
