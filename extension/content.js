(function contentMain(C){
  'use strict';
  if(document.getElementById('ast-yt-exporter'))return;
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const {clean,text,rowSelector,row,mergeRows,format,filename}=C;
  const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
  const first=(s,r=document)=>$$(s,r).find(visible);
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const id=()=>location.pathname==='/watch'?new URL(location.href).searchParams.get('v'):null;
  const watch=()=>first('ytd-watch-flexy');
  const assertVideo=v=>{if(id()!==v)throw Error('Zmieniono film. Eksport anulowany.');};
  async function wait(fn,ms,v){const end=Date.now()+ms;do{assertVideo(v);const x=fn();if(x)return x;await sleep(200);}while(Date.now()<end);return null;}
  const panelSel='ytd-engagement-panel-section-list-renderer[target-id*="transcript" i],yt-section-list-renderer[data-target-id="PAmodern_transcript_view"]';
  const rows=()=> $$(rowSelector).filter(visible).map(row).filter(Boolean);
  async function metadata(v){
    const title=await wait(()=>{const w=watch();return w?.getAttribute('video-id')===v&&first('ytd-watch-metadata h1,#title h1',w);},15000,v);
    if(!title)throw Error('Nie potwierdzono bieżącego filmu w DOM.');
    const w=watch();
    const exp=first('ytd-watch-metadata #expand,#description-inline-expander #expand',w);
    if(exp){exp.click();await sleep(400);}
    assertVideo(v);
    const desc=first('#description-inline-expander yt-attributed-string,#description-inline-expander #description,#description-inline-expander #content,ytd-watch-metadata #description yt-attributed-string',w);
    const d=text(desc);
    return {videoId:v,url:'https://www.youtube.com/watch?v='+v,title:text(title),channel:text(first('#owner ytd-channel-name #text,#owner #channel-name',w)),description:d||clean($('meta[name="description"]')?.content),descriptionSource:d?'page':'meta_fallback'};
  }
  function transcriptButton(){
    return first('ytd-video-description-transcript-section-renderer button,ytd-video-description-transcript-section-renderer [role="button"]')||
    $$('button,[role="button"],tp-yt-paper-button',watch()||document).find(e=>visible(e)&&/^(show transcript|pokaż transkrypcj[ęe]|wyświetl transkrypcj[ęe]|pokaż zapis transkrypcji)$/i.test(text(e)||e.getAttribute('aria-label')||''));
  }
  async function transcript(v){
    const unavailable=warning=>({status:'unavailable',source:'youtube_panel',track:'',segments:[],warning});
    if(!rows().length){
      const b=await wait(transcriptButton,7000,v);
      if(!b)return unavailable('Nie znaleziono przycisku transkrypcji. Napisy mogą być niedostępne lub zmienił się DOM.');
      b.click();
    }
    if(!await wait(()=>rows().length,18000,v))return unavailable('Panel nie zwrócił czytelnych segmentów.');
    const panel=first(panelSel)||document;
    const warnings=[];
    const filter=first('ytd-transcript-search-panel-renderer input,input[placeholder*="transcript" i],input[placeholder*="transkrypcj" i]',panel);
    if(filter?.value)warnings.push('Aktywny filtr wyszukiwania; wynik może być niepełny.');
    const el=first(rowSelector);
    let scroller=null;
    for(let p=el?.parentElement;p&&p!==document.body;p=p.parentElement){
      if(p.scrollHeight>p.clientHeight+10&&/auto|scroll/.test(getComputedStyle(p).overflowY)){scroller=p;break;}
    }
    let all=[],stable=0,previous='',endReached=!scroller;
    const original=scroller?.scrollTop;
    try{
      if(scroller){scroller.scrollTop=0;await sleep(350);}
      for(let i=0;i<100;i++){
        assertVideo(v);all=mergeRows([...all,...rows()]);
        const key=all.length+':'+all.at(-1)?.time+':'+all.at(-1)?.text;
        stable=key===previous?stable+1:0;previous=key;
        if(scroller){
          endReached=scroller.scrollTop+scroller.clientHeight>=scroller.scrollHeight-4;
          if(!endReached){scroller.scrollTop+=Math.max(100,scroller.clientHeight*.8);stable=0;}
        }
        if(endReached&&stable>=3)break;
        await sleep(250);
      }
    }finally{if(scroller&&id()===v)scroller.scrollTop=original;}
    if(!endReached||stable<3)warnings.push('Limit przewijania/stabilizacji; możliwa niepełna transkrypcja.');
    if(!all.length)return unavailable('Segmenty zniknęły.');
    const track=text(first('ytd-transcript-footer-renderer #label,ytd-transcript-footer-renderer tp-yt-paper-button,[aria-label*="transcript language" i],[aria-label*="język transkrypcji" i]',panel));
    return {status:warnings.length?'partial':'ok',source:'youtube_panel',track,segments:all,warning:[...warnings,'Odczyt ścieżki udostępnionej przez YouTube; kompletność i rodzaj ścieżki nie są gwarantowane.'].join(' ')};
  }
  async function comments(v,limit){
    const container=await wait(()=>$('#comments'),5000,v);
    if(!container)return {status:'unavailable',requested:limit,items:[],warning:'Brak sekcji komentarzy.'};
    const x=scrollX,y=scrollY,entries=new Map();let stagnant=0,prev=-1;
    const threads=()=>$$('ytd-comment-thread-renderer').filter(visible);
    try{
      container.scrollIntoView({block:'start',behavior:'instant'});
      for(let i=0;i<22&&entries.size<limit&&stagnant<4;i++){
        await sleep(i===0?1800:800);assertVideo(v);
        for(const e of threads().slice(0,limit)){
          const more=first('ytd-comment-view-model #more,ytd-comment-renderer #more,ytd-expander #more',e);
          if(more)more.click();
          const item={author:text($('#author-text,#author-comment-badge #text,a[href^="/@"]',e)),text:text($('#content-text,#comment-content yt-attributed-string,#comment-content',e)),likes:text($('#vote-count-middle,#vote-count-left',e)),published:text($('#published-time-text',e))};
          if(item.text)entries.set(item.author+'\0'+item.text,item);
        }
        stagnant=entries.size===prev?stagnant+1:0;prev=entries.size;
        if(entries.size>=limit)break;
        const continuation=Array.from(document.querySelectorAll('#comments #contents > ytd-continuation-item-renderer')).filter(visible).at(-1);
        if(continuation){continuation.scrollIntoView({block:'center',behavior:'instant'});await sleep(2500);}
        else {const last=threads().at(-1);if(last)last.scrollIntoView({block:'end',behavior:'instant'});else scrollBy(0,Math.min(innerHeight*.7,650));}
      }
    }finally{if(id()===v)scrollTo(x,y);}
    const items=[...entries.values()].slice(0,limit);
    return {status:items.length>=limit?'ok':items.length?'partial':'unavailable',requested:limit,items,warning:'Próbka komentarzy głównych według bieżącej kolejności YouTube, bez odpowiedzi; nie jest to reprezentatywny sondaż.'};
  }
  async function copy(value){
    try{await navigator.clipboard.writeText(value);return true;}catch{}
    const a=document.createElement('textarea');a.value=value;a.style.cssText='position:fixed;opacity:0;pointer-events:none';document.body.append(a);a.select();
    try{return document.execCommand('copy');}catch{return false;}finally{a.remove();}
  }
  function download(d,ext,value){
    const url=URL.createObjectURL(new Blob([value],{type:ext==='json'?'application/json;charset=utf-8':'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=filename(d,ext);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  const root=document.createElement('aside');root.id='ast-yt-exporter';root.dataset.state='idle';
  root.innerHTML='<button id="ast-yt-toggle" type="button" aria-expanded="false">YouTube → GPT</button><section id="ast-yt-controls" hidden><label><input id="ast-yt-comments" type="checkbox"> Dołącz komentarze</label><label>Limit <select id="ast-yt-limit"><option>20</option><option selected>50</option><option>100</option></select></label><button id="ast-yt-export" type="button">Kopiuj + pobierz TXT</button><button id="ast-yt-agent" type="button">Przygotuj dla GPT / ReMCP</button><div id="ast-yt-status" role="status">Gotowe.</div><details id="ast-yt-details" hidden><summary>Wynik</summary><textarea id="ast-yt-text" readonly aria-label="Wynik TXT"></textarea><div class="ast-actions"><button id="ast-yt-copy" type="button">Kopiuj</button><button id="ast-yt-txt" type="button">TXT</button><button id="ast-yt-save-json" type="button">JSON</button></div><textarea id="ast-yt-json" readonly hidden aria-label="Wynik JSON"></textarea></details></section>';
  document.body.append(root);
  const ui=s=>$(s,root), status=s=>{ui('#ast-yt-status').textContent=s;};
  let result=null,busy=false,current=id(),generation=0;
  function reset(){result=null;delete root.dataset.videoId;root.dataset.state='idle';ui('#ast-yt-text').value='';ui('#ast-yt-json').value='';ui('#ast-yt-details').hidden=true;status('Gotowe.');}
  function refresh(){const v=id();root.hidden=!v;if(v!==current){current=v;generation++;if(!busy)reset();}}
  function open(){ui('#ast-yt-controls').hidden=false;ui('#ast-yt-toggle').setAttribute('aria-expanded','true');}
  refresh();window.addEventListener('yt-navigate-finish',refresh);setInterval(refresh,500);
  async function run(mode){
    if(busy||!id())return;
    const v=id(),g=generation;open();reset();busy=true;root.dataset.state='running';root.dataset.videoId=v;
    const controls=['#ast-yt-export','#ast-yt-agent','#ast-yt-comments','#ast-yt-limit'];controls.forEach(s=>ui(s).disabled=true);
    const withComments=ui('#ast-yt-comments').checked,limit=Number(ui('#ast-yt-limit').value);
    try{
      status('Odczyt tytułu i opisu…');const meta=await metadata(v);
      status('Odczyt transkrypcji…');const t=await transcript(v);
      let c={status:'not_requested',requested:0,items:[]};
      if(withComments){status('Odczyt komentarzy…');try{c=await comments(v,limit);}catch(e){assertVideo(v);c={status:'unavailable',requested:limit,items:[],warning:'Błąd komentarzy: '+e.message};}}
      assertVideo(v);if(g!==generation)throw Error('Nawigacja w trakcie eksportu.');
      result={...meta,schemaVersion:1,exportedAt:new Date().toISOString(),transcript:t,comments:c};
      const txt=format(result);ui('#ast-yt-text').value=txt;ui('#ast-yt-json').value=JSON.stringify(result,null,2);ui('#ast-yt-details').hidden=false;
      let extra='';
      if(mode==='export'){const copied=await copy(txt);assertVideo(v);download(result,'txt',txt);extra=copied?' Skopiowano; rozpoczęto pobieranie TXT.':' Schowek niedostępny; rozpoczęto pobieranie TXT.';}
      root.dataset.state=t.status==='ok'&&(!withComments||c.status==='ok')?'ready':'partial';
      status(t.segments.length+' segmentów'+(withComments?', '+c.items.length+' komentarzy':'')+'. '+(t.status==='ok'?'':'Transkrypcja: '+t.status+'.')+extra);
    }catch(e){result=null;ui('#ast-yt-text').value='';ui('#ast-yt-json').value='';ui('#ast-yt-details').hidden=true;root.dataset.state='error';status('Błąd: '+e.message);}
    finally{busy=false;controls.forEach(s=>ui(s).disabled=false);if(id()!==v||g!==generation)reset();}
  }
  ui('#ast-yt-toggle').addEventListener('click',()=>{const closed=ui('#ast-yt-controls').hidden;ui('#ast-yt-controls').hidden=!closed;ui('#ast-yt-toggle').setAttribute('aria-expanded',String(closed));});
  ui('#ast-yt-export').addEventListener('click',()=>run('export'));
  ui('#ast-yt-agent').addEventListener('click',()=>run('agent'));
  ui('#ast-yt-copy').addEventListener('click',async()=>{if(result&&id()===result.videoId)status(await copy(format(result))?'Skopiowano.':'Schowek niedostępny.');});
  ui('#ast-yt-txt').addEventListener('click',()=>{if(result&&id()===result.videoId)download(result,'txt',format(result));});
  ui('#ast-yt-save-json').addEventListener('click',()=>{if(result&&id()===result.videoId)download(result,'json',JSON.stringify(result,null,2));});
  chrome.runtime.onMessage.addListener(msg=>{if(msg?.type==='AST_YT_EXPORT')run('export');});
})(AST_YT_CORE);
