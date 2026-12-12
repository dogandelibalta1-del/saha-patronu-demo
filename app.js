let energyRefresh=-1000;function refreshEnergy(t){let panel=document.querySelector('#energyList');if(!panel?.open||t-energyRefresh<350)return;energyRefresh=t;document.querySelector('#energyRows').innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px">'+[0,1].map(t=>'<div><b>'+(t?'Rakip':'Delibalta SK')+'</b>'+players.filter(p=>p.t===t).map(p=>{let e=Math.round(p.energy??100);return '<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #ffffff20"><span>'+ shirt(p)+'. '+(p.i===0?'KL':'Oyuncu')+'</span><b style="color:'+(e>=80?'#8df45b':e>=65?'#f6cf48':'#ff655b')+'">'+(p.sentOff?'Kırmızı': '%'+e)+'</b></div>';}).join('')+'</div>').join('')+'</div>';}function frame(t){if(testing){last=t;requestAnimationFrame(frame);return;}updateSubs();refreshEnergy(t);let dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(running)step(dt);draw();requestAnimationFrame(frame);}btn.onclick=()=>{if(testing||elapsed>=300)return;running=!running;btn.textContent=running?'Duraklat':'Devam et';};document.querySelector('#reset').onclick=()=>{if(!testing)reset();};async function parallelMatches(count,settings,ratings,report,trial=null,spatial=false,seedBase=12108,cover=true,shotAudit=false){let workers=[],results=new Array(count),completed=0;try{let mode=document.querySelector('#testMode').value,limit=mode==='eco'?1:mode==='turbo'?4:2,rest=mode==='eco'?120:mode==='turbo'?0:40;let size=Math.min(count,limit,Math.max(1,(navigator.hardwareConcurrency||2)-1));await Promise.all(Array.from({length:size},(_,w)=>new Promise((resolve,reject)=>{let worker=new Worker('test-worker.js?v=12.33');workers.push(worker);worker.onerror=e=>reject(Error(e.message||'Worker error'));worker.onmessage=e=>{let m=e.data;if(m.error)reject(Error(m.error));else if(m.done)resolve();else{results[m.i]=m;completed++;report.textContent='Paralel test: '+completed+'/'+count+' · '+size+' iş parçacığı';}};worker.postMessage({indices:Array.from({length:count},(_,i)=>i).filter(i=>i%size===w),settings,ratings,rest,trial,spatial,seedBase,cover,shotAudit});})));return results;}finally{workers.forEach(w=>w.terminate());}}
async function runTest(count,comparison=null){if(testing)return;testing=true;running=false;let savedT=tactics.map(x=>({...x})),inputs=['#homeRating','#awayRating'].map(x=>document.querySelector(x)),ratings=inputs.map(x=>x.value);let originalT=savedT.map(x=>({...x})),originalRatings=ratings.slice();if(comparison){let [key,lo,hi]=comparison;let common=comparison[3]||{};savedT=[{...tacticDefaults,...common,[key]:lo},{...tacticDefaults,...common,[key]:hi}];ratings=[ratings[0],ratings[0]];}let total={goals:0,shots:0,passes:0,complete:0,onTarget:0,saves:0,fouls:0,offsides:0,yellows:0,reds:0,corners:0,penalties:0,blocked:0,oneOnOne:0,shotDistance:0,pressured:0,throws:0,freeKicks:0,directFree:0,freeGoals:0,crosses:0,dribbles:0,dribbleWon:0,dribbleLost:0,dribbleInterrupted:0,shields:0},teams=[{},{}],wins=[0,0],scores={},draws=0,maxGap=0,report=document.querySelector('#report');let parallel=null;try{if(typeof Worker!=='undefined')parallel=await parallelMatches(count,savedT,ratings,report);}catch(e){report.textContent='Paralel test açılamadı; normal test başlıyor.';}for(let i=0;i<count;i++){let flip=i%2;for(let t=0;t<2;t++){Object.assign(tactics[t],savedT[t^flip]);inputs[t].value=ratings[t^flip];}if(parallel){goals=parallel[i].goals;stats=parallel[i].stats;}else{reset();for(let n=0;n<6001&&elapsed<300;n++)step(.05);}total.goals+=goals[0]+goals[1];if(goals[0]!==goals[1])wins[(goals[0]>goals[1]?0:1)^flip]++;for(let t=0;t<2;t++){let dest=teams[t^flip];dest.goals=(dest.goals||0)+goals[t];for(let k of Object.keys(stats[t]))dest[k]=(dest[k]||0)+stats[t][k];}let key=goals.join('-');scores[key]=(scores[key]||0)+1;if(goals[0]===goals[1])draws++;maxGap=Math.max(maxGap,Math.abs(goals[0]-goals[1]));for(const a of stats){for(const k of Object.keys(total))if(k!=='goals')total[k]+=a[k]||0;}report.textContent='Test: '+(i+1)+'/'+count;if(!parallel)await new Promise(r=>setTimeout(r,document.querySelector('#testMode').value==='eco'?120:document.querySelector('#testMode').value==='turbo'?0:40));}for(let t=0;t<2;t++){Object.assign(tactics[t],originalT[t]);inputs[t].value=originalRatings[t];}testing=false;reset();report.style.whiteSpace='pre-line';report.textContent=count+' maç: Ortalama gol '+(total.goals/count).toFixed(2)+' | Şut '+(total.shots/count).toFixed(1)+' | Pas isabeti %'+(100*total.complete/Math.max(1,total.passes)).toFixed(1)+'\nMaç başına: İsabetli şut '+(total.onTarget/count).toFixed(2)+' | Kurtarış '+(total.saves/count).toFixed(2)+' | Pas '+(total.passes/count).toFixed(1)+'\nFaul '+(total.fouls/count).toFixed(2)+' | Ofsayt '+(total.offsides/count).toFixed(2)+' | Korner '+(total.corners/count).toFixed(2)+' | Penaltı '+(total.penalties/count).toFixed(2)+'\nSarı '+(total.yellows/count).toFixed(2)+' | Kırmızı '+(total.reds/count).toFixed(2)+' | Beraberlik %'+(100*draws/count).toFixed(1)+' | En büyük fark '+maxGap+'\nŞut analizi: Blok '+(total.blocked/count).toFixed(2)+' | Karşı karşıya '+(total.oneOnOne/count).toFixed(2)+' | Mesafe '+(total.shotDistance/Math.max(1,total.shots)).toFixed(1)+' m | Baskılı %'+(100*total.pressured/Math.max(1,total.shots)).toFixed(1)+'\nDuran top: Taç '+(total.throws/count).toFixed(2)+' | Frikik '+(total.freeKicks/count).toFixed(2)+' | Direkt frikik '+(total.directFree/count).toFixed(2)+' | Frikik golü '+(total.freeGoals/count).toFixed(2)+' | Orta '+(total.crosses/count).toFixed(2)+'\nÇalım: '+(total.dribbles/count).toFixed(2)+' | Başarılı '+(total.dribbleWon/count).toFixed(2)+' | Başarısız '+(total.dribbleLost/count).toFixed(2)+' | Yarıda kalan '+(total.dribbleInterrupted/count).toFixed(2)+' | Top saklama '+(total.shields/count).toFixed(2)+'\nEn sık skorlar: '+Object.entries(scores).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' (%'+(100*v/count).toFixed(1)+')').join(' · ')+'\n\n'+teams.map((a,t)=>(t?'Rakip':'Delibalta SK')+' | Galibiyet %'+(100*wins[t]/count).toFixed(1)+' | Gol '+(a.goals/count).toFixed(2)+' | Şut '+(a.shots/count).toFixed(2)+' | Top %'+(100*a.pos/Math.max(1,teams[0].pos+teams[1].pos)).toFixed(1)+' | Pas %'+(100*a.complete/Math.max(1,a.passes)).toFixed(1)+' | Top kapma '+(a.tackles/count).toFixed(2)+' | Hava topu '+(a.aerialWon/count).toFixed(2)+' | Kafa şutu '+(a.headers/count).toFixed(2)+' | Tahmini xG '+(a.xg/count).toFixed(2)+' | Kurtarış %'+(100*a.saves/Math.max(1,teams[1-t].onTarget)).toFixed(1)).join('\n')+'\n\nTAKTİK ANALİZİ (maç başına)\n'+teams.map((m,t)=>{let avg=k=>((m[k]||0)/count).toFixed(2),pct=(k,n)=>(100*(m[k]||0)/Math.max(1,n)).toFixed(1),zone=(m.leftTime||0)+(m.centerTime||0)+(m.rightTime||0);return (t?'Rakip':'Delibalta SK')+' · '+Object.values(savedT[t]).join(' / ')+'\nPas '+avg('passes')+' | Kısa %'+pct('shortPass',m.passes)+' | Orta %'+pct('mediumPass',m.passes)+' | Uzun %'+pct('longPass',m.passes)+' | Kaleci uzun '+avg('keeperLong')+' | Orta '+avg('crosses')+' | Açık oyun orta '+avg('openCrosses')+' | Ulaşan '+avg('crossComplete')+' | Direkt kafa şutu '+avg('crossHeaders')+'\nRakip yarı sahada top süresi: Sol %'+pct('leftTime',zone)+' | Merkez %'+pct('centerTime',zone)+' | Sağ %'+pct('rightTime',zone)+'\nSavunma çizgisi '+((m.lineSum||0)/Math.max(1,m.lineTime||0)).toFixed(1)+' m | Yakın baskı %'+pct('closeTime',m.pressTime||0)+'\nMaç sonu enerji %'+avg('endEnergy')+' | %65 altı oyuncu '+avg('lowEnergy')+'\nKontra şut '+avg('counterShots')+' | Kontra gol '+avg('counterGoals')+' | Açık yakalanma '+avg('exposedLosses')+'\nFaul '+avg('fouls')+' | Sarı '+avg('yellows')+' | Kırmızı '+avg('reds')+' | Rakip ofsayt '+((teams[1-t].offsides||0)/count).toFixed(2)+'\nOfsayt tuzağı toplam: '+(m.trapAttempts||0)+' deneme | Tuzak sırasında pas '+(m.trapPasses||0)+' | İleri pas '+(m.trapForwardPasses||0)+' | Başarı '+(m.trapSuccess||0)+' | Deneme başına başarı '+((m.trapAttempts||0)?(100*(m.trapSuccess||0)/m.trapAttempts).toFixed(1)+'%':'—')+((m.trapPasses||0)?'\nTuzak anında çizgi ilerleme '+((m.trapLineAdvance||0)/m.trapPasses).toFixed(2)+' m | Hedef koşucuya pas '+(m.trapRunnerPasses||0)+' | Yeni ofsayt konumu '+(m.trapFlagged||0)+' | Düdük '+(m.trapSuccess||0):'')+((m.trapRunnerSamples||0)?'\nİleri pas hedefi çizgiye mesafe: önce '+((m.trapRunnerGapBefore||0)/m.trapRunnerSamples).toFixed(2)+' m | pas anı '+((m.trapRunnerGapAfter||0)/m.trapRunnerSamples).toFixed(2)+' m (eksi=çizgi arkası)':'');}).join('\n\n')+'\n\nDEVRE ANALİZİ (maç başına)\n'+teams.map((m,t)=>{let v=k=>(m[k]||0)/count;return (comparison?(t?'Yüksek ayar':'Düşük ayar'):(t?'Rakip':'Delibalta SK'))+'\nİlk yarı: Gol '+v('halfGoals').toFixed(2)+' | Şut '+v('halfShots').toFixed(2)+' | xG '+v('halfXg').toFixed(2)+' | Top kapma '+v('halfTackles').toFixed(2)+' | Enerji %'+v('halfEnergy').toFixed(1)+'\nİkinci yarı: Gol '+(v('goals')-v('halfGoals')).toFixed(2)+' | Şut '+(v('shots')-v('halfShots')).toFixed(2)+' | xG '+(v('xg')-v('halfXg')).toFixed(2)+' | Top kapma '+(v('tackles')-v('halfTackles')).toFixed(2)+' | Enerji %'+v('endEnergy').toFixed(1);}).join('\n\n');if(comparison)report.textContent='Tek değişken testi: '+comparison.slice(0,3).join(' / ')+(comparison[3]?' | İki takım çizgi 90':'')+' (Delibalta=düşük, Rakip=yüksek)\n'+report.textContent;}document.querySelector('#test').onclick=()=>runTest(100);document.querySelector('#test1000').onclick=()=>runTest(1000);document.querySelector('#compareTest').onclick=()=>{let k=document.querySelector('#compareKey').value;let pairs={offsideHigh:['offside','0','1',{line:'90'}],offside:['offside','0','1'],cautiousHard:['tackle','-1','1'],cautiousNormal:['tackle','-1','0'],normalHard:['tackle','0','1'],zoneMan:['mark','zone','man'],mind:['mind','0','2'],shortMixed:['passing','-1','0'],mixedLong:['passing','0','1'],shortLong:['passing','-1','1'],leftRight:['direction','left','right'],wingsCenter:['direction','wings','center'],mixWings:['direction','mix','wings']};runTest(50,pairs[k]||[k,'50','90']);};document.querySelector('#matrixTest').onclick=async()=>{if(testing)return;testing=true;running=false;let report=document.querySelector('#report'),rating=document.querySelector('#homeRating').value,labels=['Çok defansif','Defansif','Dengeli','Ofansif','Çok ofansif'],lines=[],count=Number(document.querySelector('#matrixCount').value);try{for(let x=0;x<5;x++)for(let y=x+1;y<5;y++){let settings=[{...tacticDefaults,mind:String(x-2)},{...tacticDefaults,mind:String(y-2)}],matches=await parallelMatches(count,settings,[rating,rating],{set textContent(v){report.textContent=lines.join('\n')+'\n'+labels[x]+' / '+labels[y]+' · '+v;}}),wins=[0,0],draws=0,g=[0,0],diag=Array.from({length:2},()=>({blocked:0,oneOnOne:0,openShots:0,openXg:0,counterStarts:0,counterShots:0,counterGoals:0,exposedLosses:0}));for(let m of matches){let flip=m.i%2;for(let t=0;t<2;t++){let z=diag[t^flip];for(let k of ['blocked','oneOnOne','openShots','openXg','counterStarts','counterShots','counterGoals','exposedLosses'])z[k]+=(m.stats[t][k]||0);}g[flip]+=m.goals[0];g[1^flip]+=m.goals[1];if(m.goals[0]===m.goals[1])draws++;else wins[(m.goals[0]>m.goals[1]?0:1)^flip]++;}lines.push(labels[x]+' / '+labels[y]+': %'+(100*wins[0]/count).toFixed(1)+' / %'+(100*draws/count).toFixed(1)+' / %'+(100*wins[1]/count).toFixed(1)+' | Gol '+(g[0]/count).toFixed(2)+'–'+(g[1]/count).toFixed(2)+'\n  Normal hücum şut '+diag.map(z=>(z.openShots/count).toFixed(2)).join('–')+' | Normal hücum xG '+diag.map(z=>(z.openXg/count).toFixed(2)).join('–')+' | Engellenen şut '+diag.map(z=>(z.blocked/count).toFixed(2)).join('–')+' | Karşı karşıya '+diag.map(z=>(z.oneOnOne/count).toFixed(2)).join('–')+'\n  Kontra şut '+diag.map(z=>(z.counterShots/count).toFixed(2)).join('–')+' | Kontra gol '+diag.map(z=>(z.counterGoals/count).toFixed(2)).join('–')+' | 100 kazanımda kontra şut '+diag.map(z=>(100*z.counterShots/Math.max(1,z.counterStarts)).toFixed(1)).join('–')+' | Açık yakalanma '+diag.map(z=>(z.exposedLosses/count).toFixed(2)).join('–'));}report.textContent='Oyun anlayışı matrisi · '+(10*count)+' maç\nGalibiyet / Beraberlik / Galibiyet\n'+lines.join('\n');}catch(e){report.textContent=lines.join('\n')+'\nTest durdu: '+e.message;}finally{testing=false;}};
async function runFormationMatrix(targeted=false){
 if(testing)return;
 testing=true;running=false;btn.textContent='Başlat';
 let report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(x=>document.querySelector(x)),originalRatings=inputs.map(x=>x.value),originalT=tactics.map(x=>({...x})),rating=targeted==='343Check'?'75':originalRatings[0],pairs=targeted==='343Check'?[['3-4-3','4-3-3'],['3-4-3','4-4-2']]:targeted==='finalShape'?[['5-3-2','3-4-3'],['3-5-2','4-3-3']]:targeted==='rivals'?[['5-3-2','4-4-2'],['5-3-2','4-2-3-1'],['5-3-2','3-4-3'],['3-5-2','4-3-3']]: (targeted?['5-3-2','4-4-1-1','3-4-3','3-5-2']:Object.keys(formationRows)).map(f=>[f,'4-3-3']),count=targeted==='343Check'?20:50,lines=[];
 const format=(v)=>v.toFixed(2), keys=['shots','xg','pos','passes','complete','tackles','openCrosses','crossComplete','oneOnOne','counterShots','exposedLosses','endEnergy','leftTime','centerTime','rightTime'];
 try{
  for(let [formation,base] of pairs){
   let settings=[{...tacticDefaults,formation},{...tacticDefaults,formation:base}],matches;
   let header=()=> 'Diziliş testi · '+(lines.length*count)+'/'+(pairs.length*count)+' maç\nİlk takım = incelenen diziliş · İkinci takım = satırdaki rakip\nEşit güç '+rating+' · Diğer taktikler aynı · '+(count/2)+'/'+(count/2)+' taraf değişimi\n\n'+lines.join('\n\n');
   let progress={set textContent(v){report.textContent=header()+'\n\n'+formation+' / '+base+' · '+v;}};
   try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,[rating,rating],progress);}catch(e){progress.textContent='Paralel test kullanılamadı; normal test.';}
   if(!matches){matches=[];for(let i=0;i<count;i++){let flip=i%2;for(let t=0;t<2;t++){Object.assign(tactics[t],settings[t^flip]);inputs[t].value=rating;}reset();for(let n=0;n<6001&&elapsed<300;n++)step(.05);matches.push({i,goals:goals.slice(),stats});progress.textContent=(i+1)+'/'+count;await new Promise(r=>setTimeout(r,document.querySelector('#testMode').value==='eco'?120:document.querySelector('#testMode').value==='turbo'?0:40));}}
   if(matches.length!==count||matches.some(m=>!m))throw Error('Eksik maç sonucu');
   let sums=[{},{}],wins=[0,0],draws=0;
   for(let m of matches){let flip=m.i%2;if(m.goals[0]===m.goals[1])draws++;else wins[(m.goals[0]>m.goals[1]?0:1)^flip]++;for(let t=0;t<2;t++){let z=sums[t^flip];z.goals=(z.goals||0)+m.goals[t];for(let k of keys)z[k]=(z[k]||0)+(m.stats[t][k]||0);}}
   const pair=k=>sums.map(z=>format((z[k]||0)/count)).join(' / '),pcts=fn=>sums.map(z=>fn(z).toFixed(1)).join(' / ');
   lines.push(formation+' / '+base+' · Galibiyet %'+(100*wins[0]/count).toFixed(0)+' / Beraberlik %'+(100*draws/count).toFixed(0)+' / Galibiyet %'+(100*wins[1]/count).toFixed(0)+'\nGol '+pair('goals')+' | Şut '+pair('shots')+' | xG '+pair('xg')+'\nTop % '+pcts(z=>100*z.pos/Math.max(1,sums[0].pos+sums[1].pos))+' | Pas isabeti % '+pcts(z=>100*z.complete/Math.max(1,z.passes))+' | Top kapma '+pair('tackles')+'\nAçık oyun orta '+pair('openCrosses')+' | Ulaşan '+pair('crossComplete')+' | Karşı karşıya '+pair('oneOnOne')+'\nKontra şut '+pair('counterShots')+' | Açık yakalanma '+pair('exposedLosses')+' | Enerji % '+pair('endEnergy')+'\nRakip yarı saha merkez top süresi % '+pcts(z=>100*z.centerTime/Math.max(.001,z.leftTime+z.centerTime+z.rightTime)));
   report.textContent=header();
  }
  report.textContent='Diziliş karşılaştırması tamamlandı · '+(pairs.length*count)+' maç\nİlk takım = incelenen diziliş · İkinci takım = satırdaki rakip\nEşit güç '+rating+' · Diğer taktikler aynı · Her eşleşme '+count+' maç ('+(count/2)+'/'+(count/2)+' taraf)\n'+(targeted==='343Check'?'3-4-3 farklı rakipler ön kontrolü.':targeted==='finalShape'?'Üçlü savunma son kontrolü.':targeted==='rivals'?'5-3-2 farklı rakipler ve 3-5-2 dönüş kontrolü.':targeted?'Hedefli dört diziliş testi.':'İlk satır 4-3-3 / 4-3-3 kontrol eşleşmesidir.')+'\n\n'+lines.join('\n\n');
 }catch(e){report.textContent=lines.join('\n\n')+'\nTest durdu: '+e.message;}
 finally{for(let t=0;t<2;t++){Object.assign(tactics[t],originalT[t]);inputs[t].value=originalRatings[t];}testing=false;reset();}
}
document.querySelector('#formationMatrixTest').onclick=()=>runFormationMatrix(false);document.querySelector('#formationTargetTest').onclick=()=>runFormationMatrix(true);document.querySelector('#formationRivalTest').onclick=()=>runFormationMatrix('rivals');document.querySelector('#formationFinalTest').onclick=()=>runFormationMatrix('finalShape');document.querySelector('#formation343Check').onclick=()=>runFormationMatrix('343Check');


async function runSpatialDiagnostic(){
 if(testing)return;testing=true;running=false;btn.textContent='Başlat';
 const report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),saved=inputs.map(n=>n.value),original=tactics.map(t=>({...t})),pairs=['5-3-2','4-3-3','4-4-2'],count=10,lines=[],ratings=['75','75'],keys=['shots','xg','oneOnOne','spSamples','spOptions','spNoOption','spLoss','spLossDef','spLossMid','spLossAtt','spLossCenter','spBehind','spExposed','spOneSet','spOneCounter','spOneSettled'];
 try{for(let rival of pairs){let settings=[{...tacticDefaults,formation:'3-4-3'},{...tacticDefaults,formation:rival}],matches;let progress={set textContent(v){report.textContent='Konumsal analiz · '+rival+' · '+v+'\n\n'+lines.join('\n\n');}};try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,ratings,progress,null,true);}catch(e){progress.textContent='Worker açılamadı; normal test.';}if(!matches){matches=[];for(let i=0;i<count;i++){matches.push(spatialMatch(i,settings,ratings));progress.textContent=(i+1)+'/'+count;await new Promise(r=>setTimeout(r,document.querySelector('#testMode').value==='eco'?120:0));}}
 if(matches.length!==count||Array.from({length:count},(_,i)=>matches[i]).some((m,i)=>!m||m.i!==i||!m.goals.every(Number.isFinite)||!m.stats.every(z=>z.spSamples>0)))throw Error('Eksik konumsal sonuç');
 let sums=[{},{}],connections=[{},{}],owners=[{},{}],attacks=[{all:{}},{all:{}}],roles=[{},{}],receives=[{},{}],wins=[0,0],draws=0;let merge=(dst,src)=>{for(let [k,obj] of Object.entries(src||{})){let z=dst[k]??={};for(let [j,v] of Object.entries(obj))z[j]=(z[j]||0)+v;}};for(let m of matches){let flip=m.i%2;if(m.goals[0]===m.goals[1])draws++;else wins[(m.goals[0]>m.goals[1]?0:1)^flip]++;for(let t=0;t<2;t++){let z=sums[t^flip];z.goals=(z.goals||0)+m.goals[t];for(let k of keys)z[k]=(z[k]||0)+(m.stats[t][k]||0);merge(connections[t^flip],m.stats[t].spConnections);merge(owners[t^flip],m.stats[t].spOwner);merge(attacks[t^flip],{all:m.stats[t].spAttack||{}});merge(roles[t^flip],m.stats[t].spAttackRole);merge(receives[t^flip],m.stats[t].spReceive);}}
 let fmt=(fn,n=2)=>sums.map(z=>fn(z).toFixed(n)).join(' / '),avg=k=>fmt(z=>z[k]/count),ratio=(k,b)=>fmt(z=>z[b]?100*z[k]/z[b]:0,1);
 lines.push('3-4-3 / '+rival+' · G/B/M '+wins[0]+'/'+draws+'/'+wins[1]+'\nGol '+avg('goals')+' | Şut '+avg('shots')+' | xG '+avg('xg')+'\nMerkez ileri pas opsiyonu (örnek başı) '+fmt(z=>z.spOptions/Math.max(1,z.spSamples))+' | Opsiyonsuz % '+ratio('spNoOption','spSamples')+' | Örnek '+fmt(z=>z.spSamples,0)+'\nTop kaybı (maç başı) '+avg('spLoss')+' | Kayıp savunma/orta/hücum üçte biri %: '+ratio('spLossDef','spLoss')+' ; '+ratio('spLossMid','spLoss')+' ; '+ratio('spLossAtt','spLoss')+'\nMerkezde kayıp % '+ratio('spLossCenter','spLoss')+' | Kayıpta kale tarafındaki saha oyuncusu '+fmt(z=>z.spBehind/Math.max(1,z.spLoss))+' | En fazla 4 oyuncu % '+ratio('spExposed','spLoss')+'\nKarşı karşıya (maç başı) '+avg('oneOnOne')+' | Kontra '+avg('spOneCounter')+' | Duran top '+avg('spOneSet')+' | Diğer '+avg('spOneSettled')+'\n\nMevkiye göre pas opsiyonu (örnek / merkez % / kanat % / hiç %):\n'+['D','M','F'].map(k=>({D:'Savunma',M:'Orta saha',F:'Hücum'}[k])+' · '+owners.map(a=>{let z=a[k];return z?.n?[z.n,100*z.center/z.n,100*z.wide/z.n,100*z.none/z.n].map((v,i)=>v.toFixed(i?1:0)).join(' / '):'—';}).join(' | ')).join('\n')+'\n\nHücum karar örnekleri (top forvette, karar aşaması):\n'+[['n','Toplam'],['near','Kaleye 145 birimden yakın'],['angle','Yakın + uygun açı'],['lane','Yakın + açı + açık şut hattı'],['quality','Önceki + şut puanı çalım eşiğini geçiyor'],['shotRule','Önceki + pas eşiğini geçiyor'],['forward','En iyi pas ileri'],['back','En iyi pas yatay/geri'],['none','Pas adayı yok']].map(([k,label])=>label+' '+attacks.map(a=>a.all[k]||0).join(' / ')).join('\n')+'\n\nForvet rolü kararları (örnek / yakın / ort. kale mesafesi):\n'+['C','W'].map(k=>(k==='C'?'Merkez forvet':'Kanat forveti')+' · '+roles.map(a=>{let z=a[k];return z?.n?[z.n,z.near,(z.distance/z.n).toFixed(1)].join(' / '):'—';}).join(' | ')).join('\n')+'\nForvete pas (deneme / ileri / sonuçlanan / hedef aldı / yakın aldı / ort. alma mesafesi):\n'+['C','W'].map(k=>(k==='C'?'Merkez forvet':'Kanat forveti')+' · '+receives.map(a=>{let z=a[k];return z?.n?[z.n,z.forward,z.resolved,z.received,z.near,z.received?(z.distance/z.received).toFixed(1):'—'].join(' / '):'—';}).join(' | ')).join('\n')+'\n\nPas bağlantısı (deneme / ileri / takım kontrolü / sonuçlanan):\n'+['DM','DF','MM','MF','FM','FF','DD','MD','FD'].map(k=>k+' · '+connections.map(a=>{let z=a[k];return z?[z.n,z.forward,z.team,z.resolved].join(' / '):'0 / 0 / 0 / 0';}).join(' | ')).join('\n'));
 report.textContent='Konumsal analiz · '+lines.length*count+'/30 maç\n\n'+lines.join('\n\n');}
 report.textContent='Konumsal analiz tamamlandı · 30 maç\nİlk değer 3-4-3, ikinci rakip · güç 75 · eşit taktik · 5/5 taraf\nSabit seed 12108 · aynı seed çiftleri\n\n'+lines.join('\n\n')+'\n\nNot: Merkez opsiyonu = merkezde, ileri, ofsaytsız ve yeterince açık pas hattı; .5 sn örnek. Top kaybı = motorun açık oyun el değiştirme tespiti, konum yeni top sahibine göre. Kontra = mevcut motorun 3 sn penceresi. Diğer = kontra/duran top dışı, kesin neden değil. D/M/F = savunma/orta saha/hücum rolü. Merkez ve kanat oranları aynı örnekte birlikte olabilir. Pas bağlantısı açık oyun saha oyuncuları arası, ileri ≥15 saha birimi; takım kontrolü ilk kontrol, sahipsiz topun sonraki kazanımı hariç. Hücum karar örnekleri forvetin mevcut karar akışında orta/boş kale gibi erken aksiyonlardan sonra passScore aşamasına ulaşan adımlardır; ayrı pozisyon veya şut sayısı değildir, ardışık adımlar tekrar sayılabilir. Yakın/ açı/ hat/ kalite/ pas eşiği iç içe koşullardır. Forvet rolleri diziliş rolüne göre merkez/kanat (kanat sayısı dizilişe göre değişir). Pas alma sadece hedef oyuncunun ilk takım kontrolü; yakın = kale merkezine 145 birimden az, mesafe saha birimi. Karar örnekleri tekrar edebilir. Küçük tanı örneklemi.';
 }catch(e){report.textContent=lines.join('\n\n')+'\nTest durdu: '+e.message;}finally{for(let t=0;t<2;t++){Object.assign(tactics[t],original[t]);inputs[t].value=saved[t];}testing=false;reset();}
}
document.querySelector('#spatialDiagnostic').onclick=runSpatialDiagnostic;


async function runIndependentCoverTest(){
 if(testing)return;testing=true;running=false;btn.textContent='Başlat';
 let report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),saved=inputs.map(n=>n.value),original=tactics.map(t=>({...t})),lines=[],seed=83261,count=6,ratings=['75','75'];
 try{for(let rival of ['5-3-2','4-3-3','4-4-2']){
 let settings=[{...tacticDefaults,formation:'3-4-3'},{...tacticDefaults,formation:rival}],results=[];
 for(let cover of [false,true]){
 let matches,progress={set textContent(v){report.textContent='Bağımsız A/B · '+rival+' · '+(cover?'Yeni':'Eski')+' · '+v+'\n\n'+lines.join('\n\n');}};
 try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,ratings,progress,null,true,seed,cover);}catch(e){progress.textContent='Normal test.';}
 if(!matches){matches=[];for(let i=0;i<count;i++){matches.push(spatialMatch(i,settings,ratings,seed,true,cover));progress.textContent=(i+1)+'/'+count;await new Promise(r=>setTimeout(r,0));}}
 if(matches.length!==count||Array.from({length:count},(_,i)=>matches[i]).some((m,i)=>!m||m.i!==i||!m.stats.every(z=>z.spSamples>0)||!m.goals.every(Number.isFinite)))throw Error('Eksik A/B sonucu');
 let z={w:0,d:0,l:0,g:0,ga:0,s:0,sa:0,x:0,xa:0,o:0,oa:0};for(let m of matches){let t=m.i%2,u=1-t;z.g+=m.goals[t];z.ga+=m.goals[u];z[m.goals[t]>m.goals[u]?'w':m.goals[t]===m.goals[u]?'d':'l']++;for(let [k,key] of [['s','shots'],['x','xg'],['o','oneOnOne']]){z[k]+=m.stats[t][key]||0;z[k+'a']+=m.stats[u][key]||0;}}results.push(z);}
 lines.push('3-4-3 / '+rival+'\n'+results.map((z,i)=>(i?'Yeni V12.09':'Eski V12.08')+' · G/B/M '+z.w+'/'+z.d+'/'+z.l+'\nGol '+z.g+'/'+z.ga+' | Şut '+z.s+'/'+z.sa+' | xG '+z.x.toFixed(2)+'/'+z.xa.toFixed(2)+'\nKarşı karşıya '+z.o+'/'+z.oa).join('\n'));report.textContent=lines.join('\n\n');}
 report.textContent='Bağımsız A/B tamamlandı · 36 maç\n18 eşleşmiş senaryo · her rakibe 6 eski + 6 yeni\nGüç 75 · aynı taktikler · her sürüm 3/3 taraf · seed '+seed+'\nİlk değer 3-4-3, ikinci rakip; tüm değerler toplam.\n\n'+lines.join('\n\n')+'\n\nKüçük bağımsız örneklem; kesin denge kanıtı değil.';
 }catch(e){report.textContent=lines.join('\n\n')+'\nTest durdu: '+e.message;}finally{for(let t=0;t<2;t++){Object.assign(tactics[t],original[t]);inputs[t].value=saved[t];}testing=false;reset();}
}
document.querySelector('#independentCoverTest').onclick=runIndependentCoverTest;


async function runPassAudit(independent=false){
 if(testing)return;testing=true;running=false;btn.textContent='Başlat';
 let report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),saved=inputs.map(n=>n.value),original=tactics.map(t=>({...t})),lines=[],count=10,seed=independent?867431:54117,ratings=['75','75'],settings=[{...tacticDefaults},{...tacticDefaults}];
 try{for(let [label,group,key,buckets] of [['Saha pası','out','pass',['outShort','outLong']],['Kaleci kısa pas','keeper','shortPass',['gkShort']],['Kaleci uzun pas','keeper','longPass',['gkLong']]]){
 let trial={group,key,values:[60,90]},matches,progress={set textContent(v){report.textContent=label+' · '+v+'\n\n'+lines.join('\n\n');}};
 try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,ratings,progress,trial,true,seed,true);}catch(e){progress.textContent='Normal test.';}
 if(!matches){matches=[];for(let i=0;i<count;i++){matches.push(spatialMatch(i,settings,ratings,seed,true,true,trial));progress.textContent=(i+1)+'/'+count;await new Promise(r=>setTimeout(r,0));}}
 if(matches.length!==count||Array.from({length:count},(_,i)=>matches[i]).some((m,i)=>!m||m.i!==i||!m.stats.every(z=>z.passAudit)))throw Error('Eksik pas tanı sonucu');
 lines.push(label+' · 60 / 90');
 for(let bucket of buckets){let sums=[{},{}];for(let m of matches)for(let t=0;t<2;t++){let z=sums[t^(m.i%2)],x=m.stats[t].passAudit[bucket]||{};for(let [k,v] of Object.entries(x))z[k]=(z[k]||0)+v;}
 let fmt=(fn,d=0)=>sums.map(z=>fn(z).toFixed(d)).join(' / '),val=k=>fmt(z=>z[k]||0),pct=(k,b)=>fmt(z=>z[b]?100*(z[k]||0)/z[b]:0,1),mean=(k,b)=>fmt(z=>z[b]?(z[k]||0)/z[b]:0,2);
 lines.push((bucket.endsWith('Long')?'Uzun (>145)':'Kısa (≤145)')+' · Deneme '+val('n')+' | Takım kontrolü '+val('team')+' (% '+pct('team','n')+')\nHedef oyuncu '+val('target')+' | Diğer takım arkadaşı '+val('other')+'\nHedef sapması '+mean('err','n')+' | Mesafe '+mean('length','n')+' | Varışta alıcı mesafesi '+mean('landingGap','landings')+'\nBaskılı deneme '+val('press')+' (başarı % '+pct('pressTeam','press')+') | Baskısız '+val('free')+' (% '+pct('freeTeam','free')+')\nAçık pas hattı % '+pct('clear','n')+' | Pas arası '+val('intercept')+' | Hava kaybı '+val('aerialLoss')+'\nSahipsiz '+val('loose')+' | Dışarı '+val('out')+' | Ofsayt '+val('offside')+' | Uzaklaştırma '+val('clearance')+' | Sonuçlanmadı '+fmt(z=>(z.n||0)-(z.resolved||0)));
 }report.textContent=lines.join('\n\n');}
 report.textContent=(independent?'Bağımsız pas kontrolü tamamlandı':'Pas analizi tamamlandı')+' · 30 maç\n60 / 90 · diğer özellikler tam 75 · 4-3-3 · eşit taktik · 5/5 taraf · seed '+seed+'\n\n'+lines.join('\n\n')+'\n\nNot: 145 saha birimi ≈26 m, motorun kaleci pas özelliği sınırı; saha pasları için de tanıda aynı sınır. Başarı ilk doğrudan takım kontrolü, sahipsiz topun sonraki kazanımı hariç. Baskı <30, açık hat ≥14. Sapma sınırlanmış nominal hedefe göre; varış mesafesi yalnız varışla sonuçlanan uçuşlar. Küçük örneklem.';
 }catch(e){report.textContent=lines.join('\n\n')+'\nTest durdu: '+e.message;}finally{for(let t=0;t<2;t++){Object.assign(tactics[t],original[t]);inputs[t].value=saved[t];}testing=false;reset();}
}
document.querySelector('#passAuditTest').onclick=()=>runPassAudit(false);document.querySelector('#passIndependentTest').onclick=()=>runPassAudit(true);


async function runShotAudit(validation=false,refine=false){
 if(testing)return;testing=true;running=false;btn.textContent='Başlat';
 let report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),saved=inputs.map(n=>n.value),original=tactics.map(t=>({...t})),lines=[],all={},count=10,seed=refine?385127:validation?90741:61317,settings=[{...tacticDefaults,formation:'4-3-3'},{...tacticDefaults,formation:'4-3-3'}];
 function merge(dst,src){for(let [key,obj] of Object.entries(src||{})){let z=dst[key]??={};for(let [k,v] of Object.entries(obj))z[k]=(z[k]||0)+v;}}
 function compare(label,z){if(!z?.resolved)return label+' · sonuçlanan şut yok';return label+' · '+z.resolved+' şut | Gol '+z.goal+' | İlk xG '+z.rxg.toFixed(2)+' | V12.15 xG '+z.rcandidate.toFixed(2)+' | Canlı xG '+z.rrefined.toFixed(2)+'\nBrier ilk / V12.15 / canlı '+(z.brier/z.resolved).toFixed(4)+' / '+(z.cbrier/z.resolved).toFixed(4)+' / '+(z.rbrier/z.resolved).toFixed(4)+' | Sonuçlanmadı '+(z.n-z.resolved);}
 function row(label,z){if(!z?.n)return label+' · örnek yok';let r=z.resolved||0,rate=r?(100*z.goal/r).toFixed(1):'—',expected=r?(100*z.rxg/r).toFixed(1):'—',previous=r?(100*z.rcandidate/r).toFixed(1):'—',live=r?(100*z.rrefined/r).toFixed(1):'—';return label+' · Şut '+z.n+' | Gol '+z.goal+' | İlk xG '+z.xg.toFixed(2)+' | V12.15 xG '+z.candidate.toFixed(2)+' | Canlı xG '+z.refined.toFixed(2)+'\nGol % '+rate+' / İlk xG % '+expected+' / V12.15 xG % '+previous+' / Canlı xG % '+live+'\nKurtarış '+z.save+' | Blok '+z.block+' | Direk '+z.post+' | Aut '+z.miss+' | Sonuçlanmadı '+(z.n-r);}
 try{for(let ratings of [['75','75'],['70','80'],['60','90']]){
 let matches,progress={set textContent(v){report.textContent='Şut/xG analizi · '+ratings.join('/')+' · '+v+'\n\n'+lines.join('\n\n');}};
 try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,ratings,progress,null,true,seed,true,validation?'validation':true);}catch(e){progress.textContent='Normal test.';}
 if(!matches){matches=[];for(let i=0;i<count;i++){matches.push(spatialMatch(i,settings,ratings,seed,true,true,null,validation?'validation':true));progress.textContent=(i+1)+'/'+count;await new Promise(r=>setTimeout(r,0));}}
 if(matches.length!==count||Array.from({length:count},(_,i)=>matches[i]).some((m,i)=>!m||m.i!==i||!m.goals.every(Number.isFinite)||m.stats.some((z,t)=>(z.shotAudit?.all?.n||0)!==z.shots||(z.shotAudit?.all?.goal||0)!==m.goals[t]||Math.abs((z.shotAudit?.all?.refined||0)-z.xg)>1e-7)))throw Error('Eksik veya tutarsız şut tanı sonucu');
 let sides=[{},{}];for(let m of matches)for(let t=0;t<2;t++){merge(sides[t^(m.i%2)],m.stats[t].shotAudit);merge(all,m.stats[t].shotAudit);}
 lines.push('Takım gücü '+ratings.join(' / ')+' · 10 maç\n'+sides.map((s,i)=>validation?compare('Takım '+(i+1),s.all):row('Takım '+(i+1),s.all)).join('\n'));report.textContent=lines.join('\n\n');}
 let sections=[['Mesafe (m)',[['0-10','0–10'],['10-20','10–20'],['20-30','20–30'],['30+','30+']],'distance'],['Kale açısı',[['narrow','Dar (<0.25 rad)'],['medium','Orta'],['wide','Geniş (≥0.55 rad)']],'angle'],['Rakip yakınlığı',[['under','Baskılı (<30 birim)'],['free','Baskısız']],'pressure'],['Şut türü',[['open','Diğer oyun'],['counter','Kontra'],['free','Direkt frikik'],['penalty','Penaltı']],'type'],['Tahmin olasılığı',[['0-5','%0–5'],['5-15','%5–15'],['15-30','%15–30'],['30+','%30+']],'prob'],['Bitiricilik',[['low','<70'],['mid','70–79'],['high','80+']],'finish'],['Rakip kaleci kurtarış bileşeni',[['low','<70'],['mid','70–79'],['high','80+']],'keeper']];
 let z=all.all||{},body=sections.map(([title,items,key])=>title+'\n'+items.map(([k,l])=>row(l,all[key+':'+k])).join('\n')).join('\n\n');
 if(validation){report.textContent=(refine?'xG kalibrasyon kontrolü tamamlandı · 30 maç':'Bağımsız xG A/B tamamlandı · 30 maç')+'\n4-3-3 · aynı taktik · 5/5 taraf · her maç ayrı seed '+seed+'+i*7919\nAynı şutlara üç tahmin; skor değişmedi. Canlı xG V12.21 formülüdür.\n\n'+lines.join('\n\n')+'\n\n'+compare('GENEL TOPLAM',z)+'\n\nŞut türleri\n'+[['open','Diğer oyun'],['counter','Kontra'],['free','Direkt frikik'],['penalty','Penaltı']].map(([k,l])=>compare(l,all['type:'+k])).join('\n\n')+'\n\nMesafe (m)\n'+['0-10','10-20','20-30','30+'].map(k=>compare(k,all['distance:'+k])).join('\n\n')+'\n\nKalibrasyon grupları (eski tahmin aralığı)\n'+['0-5','5-15','15-30','30+'].map(k=>compare('%'+k,all['prob:'+k])).join('\n\n')+'\n\nBrier düşük daha iyi; yalnız sonuçlanan şutlar. V12.15 güç uyarlaması korunur; V12.21 yalnız diğer oyun türündeki 10–30 m şutlarda V12.15 odds ×1.35 kullanır. Penaltı, direkt frikik ve kontra tahmini V12.15 ile aynı. Küçük örneklem.';return;}
 report.textContent='Şut / xG analizi tamamlandı · 30 maç\n4-3-3 · aynı taktik · 5/5 taraf · seed '+seed+'\n\n'+lines.join('\n\n')+'\n\n'+row('GENEL TOPLAM',z)+'\nBrier ilk / V12.15 / canlı (düşük iyi) '+(z.resolved?(z.brier/z.resolved).toFixed(4)+' / '+(z.cbrier/z.resolved).toFixed(4)+' / '+(z.rbrier/z.resolved).toFixed(4):'—')+'\n\n'+body+'\n\nNot: Gol % ve xG % yalnız sonuçlanan şutlar; xG toplamı tüm şutlar. Kale açısı radyan. Kaleci bileşeni refleks %45, pozisyon %25, karşı karşıya %30. Gruplar çakışabilir, güç/mesafe/baskı karışık; tek başına nedensellik değil. Diğer oyun direkt frikik/penaltı/kontra dışı. İlk, V12.15 ve canlı xG aynı şutlarda gösterilir; canlı istatistik V12.21 orta mesafe düzeltmesini kullanır. Olasılık grupları eski xG aralıklarıdır. Skor değişmedi.';
 }catch(e){report.textContent=lines.join('\n\n')+'\nTest durdu: '+e.message;}finally{for(let t=0;t<2;t++){Object.assign(tactics[t],original[t]);inputs[t].value=saved[t];}testing=false;reset();}
}
document.querySelector('#shotAuditTest').onclick=()=>runShotAudit(false);document.querySelector('#xgValidationTest').onclick=()=>runShotAudit(true);document.querySelector('#xgRefineTest').onclick=()=>runShotAudit(true,true);


async function runPenaltyAudit(){
 if(testing)return;testing=true;running=false;btn.textContent='Başlat';
 let report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),saved=inputs.map(n=>n.value),original=tactics.map(t=>({...t})),lines=[],count=120,done=0,seed=0x145b9d;
 try{for(let t=0;t<2;t++){Object.assign(tactics[t],{...tacticDefaults,formation:'4-3-3'});inputs[t].value='75';}
 for(let [sv,kv] of [[60,75],[75,75],[90,75],[75,60],[75,90]]){let z={goal:0,save:0,post:0,miss:0,block:0};for(let i=0;i<count;i++){let r=controlledPenalty(i%2,sv,kv,(Math.imul(i+1,2654435761)^seed)>>>0);for(let k of Object.keys(z))z[k]+=r[k];done++;if(i%10===9){report.textContent='Penaltı analizi · '+done+'/600\n\n'+lines.join('\n\n');await new Promise(r=>setTimeout(r,0));}}
 lines.push('Bitiricilik / Kaleci '+sv+' / '+kv+' · '+count+' vuruş\nGol '+z.goal+' (%'+(100*z.goal/count).toFixed(1)+') | Kurtarış '+z.save+' | Direk '+z.post+' | Aut '+z.miss+' | Blok '+z.block);}
 report.textContent='Penaltı analizi tamamlandı · 600 vuruş\nHer grup 120 vuruş · 60/60 taraf · diğer saha özellikleri 75 · seed '+seed+'\n\n'+lines.join('\n\n')+'\n\nNot: Sabit, tam enerjili penaltı senaryoları; gerçek maç penaltılarının tamamını temsil etmez. Kaleci grubunda 8 özellik birlikte değişir. Penaltı xG referansı .76, henüz yeniden kalibre edilmedi.';
 }catch(e){report.textContent=lines.join('\n\n')+'\nTest durdu: '+e.message;}finally{for(let t=0;t<2;t++){Object.assign(tactics[t],original[t]);inputs[t].value=saved[t];}testing=false;reset();}
}
document.querySelector('#penaltyAuditTest').onclick=runPenaltyAudit;

async function runStrengthMatrix(){
 if(testing)return;
 testing=true;running=false;btn.textContent='Başlat';
 let report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),originalRatings=inputs.map(n=>n.value),originalT=tactics.map(t=>({...t})),settings=[{...tacticDefaults,formation:'4-3-3'},{...tacticDefaults,formation:'4-3-3'}],groups=[[75,75,20],[70,80,10],[65,85,10],[60,90,10]],lines=[],done=0;
 const header=()=> 'Takım gücü testi · '+done+'/50 maç\n4-3-3 / 4-3-3 · Aynı taktikler · Her eşleşmede eşit taraf dağılımı\nİlk / ikinci takım değerleri\n\n'+lines.join('\n\n');
 try{
  for(let [low,high,count] of groups){
   let ratings=[String(low),String(high)],matches;
   let progress={set textContent(v){report.textContent=header()+'\n\n'+low+' / '+high+' · '+v;}};
   try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,ratings,progress);}catch(e){progress.textContent='Paralel test kullanılamadı; normal test.';}
   if(!matches){matches=[];for(let i=0;i<count;i++){let flip=i%2;for(let t=0;t<2;t++){Object.assign(tactics[t],settings[t^flip]);inputs[t].value=ratings[t^flip];}reset();for(let n=0;n<6001&&elapsed<300;n++)step(.05);if(elapsed<300)throw Error('Eksik maç');matches.push({i,goals:goals.slice(),stats});progress.textContent=(i+1)+'/'+count;await new Promise(r=>setTimeout(r,document.querySelector('#testMode').value==='eco'?120:document.querySelector('#testMode').value==='turbo'?0:40));}}
   if(matches.length!==count||Array.from({length:count},(_,i)=>matches[i]).some((m,i)=>!m||m.i!==i||!m.goals.every(Number.isFinite)))throw Error('Eksik maç sonucu');
   let sums=[{},{}],wins=[0,0],draws=0,maxGap=0,scoreCounts={};
   let keys=['shots','xg','pos','passes','complete','tackles','dribbles','dribbleWon','saves','onTarget','endEnergy','oneOnOne','counterShots','fouls'];
   for(let m of matches){let flip=m.i%2,g0=m.goals[flip],g1=m.goals[1-flip];if(g0===g1)draws++;else wins[g0>g1?0:1]++;maxGap=Math.max(maxGap,Math.abs(g0-g1));let sc=g0+'-'+g1;scoreCounts[sc]=(scoreCounts[sc]||0)+1;
   for(let t=0;t<2;t++){let z=sums[t^flip];z.goals=(z.goals||0)+m.goals[t];for(let k of keys)z[k]=(z[k]||0)+(m.stats[t][k]||0);}}
   let pair=k=>sums.map(z=>((z[k]||0)/count).toFixed(2)).join(' / '),pct=fn=>sums.map((z,i)=>{let [n,d]=fn(z,i);return d>0?(100*n/d).toFixed(1):'—';}).join(' / ');
   let common=Object.entries(scoreCounts).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+' ('+v+')').join(', ');
   lines.push('Güç '+low+' / '+high+' · '+count+' maç ('+count/2+'/'+count/2+' taraf)\nGalibiyet '+wins[0]+' / Beraberlik '+draws+' / Galibiyet '+wins[1]+' · %'+(100*wins[0]/count).toFixed(0)+' / %'+(100*draws/count).toFixed(0)+' / %'+(100*wins[1]/count).toFixed(0)+'\nGol '+pair('goals')+' | Şut '+pair('shots')+' | xG '+pair('xg')+'\nTop % '+pct(z=>[z.pos,sums[0].pos+sums[1].pos])+' | Pas isabeti % '+pct(z=>[z.complete,z.passes])+' | Top kapma '+pair('tackles')+'\nÇalım başarısı % '+pct(z=>[z.dribbleWon,z.dribbles])+' | Kurtarış % '+pct((z,i)=>[z.saves,sums[1-i].onTarget])+' | Enerji % '+pair('endEnergy')+'\nKarşı karşıya '+pair('oneOnOne')+' | Kontra şut '+pair('counterShots')+' | Faul '+pair('fouls')+'\nEn büyük skor farkı '+maxGap+' | Sık skorlar '+common);
   done+=count;report.textContent=header();
  }
  report.textContent=header().replace('50/50 maç','50/50 maç tamamlandı')+'\n\nNot: Küçük örneklem, ilk güç dengesi kontrolü; kesin galibiyet oranı değildir.';
 }catch(e){report.textContent=header()+'\nTest durdu: '+e.message;}
 finally{for(let t=0;t<2;t++){Object.assign(tactics[t],originalT[t]);inputs[t].value=originalRatings[t];}testing=false;reset();}
}
document.querySelector('#strengthMatrixTest').onclick=runStrengthMatrix;

async function runIntegratedCheck(balance=false, tactical=false){
 if(testing)return;
 testing=true;running=false;btn.textContent='Başlat';
 const report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),saved=inputs.map(n=>n.value),original=tactics.map(t=>({...t})),baseSeed=tactical?4278191:balance?6843197:972431,lines=[];
 const groups=tactical?[
 ['3-4-3 dengeli / 5-3-2',{formation:'3-4-3'},{formation:'5-3-2'},[75,75],10],
 ['3-4-3 merkez kısa pas tempo45 / 5-3-2',{formation:'3-4-3',direction:'center',passing:'-1',tempo:'45'},{formation:'5-3-2'},[75,75],10],
 ['3-4-3 defansif çizgi40 pres40 / 5-3-2',{formation:'3-4-3',mind:'-1',line:'40',press:'40'},{formation:'5-3-2'},[75,75],10]
 ]:balance?[
 ['Eşit kontrol · 4-3-3 / 4-3-3',{formation:'4-3-3'},{formation:'4-3-3'},[75,75],20],
 ['5-3-2 / 3-4-3',{formation:'5-3-2'},{formation:'3-4-3'},[75,75],10],
 ['5-3-2 / 4-3-3',{formation:'5-3-2'},{formation:'4-3-3'},[75,75],10],
 ['5-3-2 / 4-4-2',{formation:'5-3-2'},{formation:'4-4-2'},[75,75],10]
 ]:[
 ['Eşit kontrol · 4-3-3 / 4-3-3',{formation:'4-3-3'},{formation:'4-3-3'},[75,75]],
 ['10 güç farkı · 4-3-3 / 4-3-3',{formation:'4-3-3'},{formation:'4-3-3'},[70,80]],
 ['30 güç farkı · 4-3-3 / 4-3-3',{formation:'4-3-3'},{formation:'4-3-3'},[60,90]],
 ['3-4-3 / 5-3-2 · dengeli',{formation:'3-4-3'},{formation:'5-3-2'},[75,75]],
 ['3-4-3 ofansif kanat pres65 / 5-3-2 defansif uzun pas çizgi40',{formation:'3-4-3',mind:'1',direction:'wings',press:'65'},{formation:'5-3-2',mind:'-1',passing:'1',line:'40'},[75,75]],
 ['4-2-3-1 ofansif kısa pas pres70 çizgi65 / 4-4-2 defansif uzun pas çizgi40',{formation:'4-2-3-1',mind:'1',passing:'-1',press:'70',line:'65'},{formation:'4-4-2',mind:'-1',passing:'1',line:'40'},[80,70]]
 ];
 const total=groups.reduce((n,g)=>n+(g[4]||8),0);let done=0,checks=0,unresolved=0,tot={goals:0,shots:0,xg:0,passes:0,complete:0,fouls:0,offsides:0,penalties:0,reds:0};
 const header=()=> (tactical?'5-3-2 karşı taktik kontrolü':balance?'Eşit güç ve 5-3-2 denge kontrolü':'Bütünleşik motor kontrolü')+' · '+done+'/'+total+' maç\n'+(tactical?'3 taktik × 10 maç · 5/5 taraf · eşleşmiş başlangıç seedleri':balance?'20 eşit kontrol + 3 × 10 diziliş maçı · eşit taraf dağılımı':'8 maç/grup · 4/4 taraf')+' · bağımsız maç seed: ' +baseSeed+(tactical?' + i*7919':' + grup*104729 + i*7919')+'\nİlk / ikinci takım; belirtilmeyen taktikler varsayılan.\n\n'+lines.join('\n\n');
 try{
 for(let [j,[label,left,right,power,count=8]] of groups.entries()){
  const settings=[{...tacticDefaults,...left},{...tacticDefaults,...right}],ratings=power.map(String),seed=baseSeed+(tactical?0:j*104729);
  const progress={set textContent(v){report.textContent=header()+'\n\n'+label+' · '+v;}};
  let matches;
  try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,ratings,progress,null,true,seed,true,'validation');}catch(e){progress.textContent='Normal test.';}
  if(!matches){matches=[];for(let i=0;i<count;i++){matches.push(spatialMatch(i,settings,ratings,seed,true,true,null,'validation'));progress.textContent=(i+1)+'/'+count;await new Promise(r=>setTimeout(r,0));}}
  if(matches.length!==count||Array.from({length:count},(_,i)=>matches[i]).some((m,i)=>!m||m.i!==i||m.goals?.length!==2||m.stats?.length!==2))throw Error('Eksik maç sonucu: '+label);
  const keys=['shots','xg','passes','complete','pos','endEnergy','oneOnOne','fouls','offsides','penalties','reds'],sums=[{goals:0},{goals:0}],wins=[0,0];let draws=0,maxGap=0,physicalWins=[0,0],physicalGoals=[0,0],physicalXg=[0,0];
  for(let m of matches){
   let flip=m.i%2,g=m.goals;if(!g.every(v=>Number.isInteger(v)&&v>=0))throw Error('Geçersiz skor');
   if(g[0]===g[1])draws++;else{let w=g[0]>g[1]?0:1;wins[w^flip]++;physicalWins[w]++;}for(let t=0;t<2;t++){physicalGoals[t]+=g[t];physicalXg[t]+=m.stats[t].xg;}
   maxGap=Math.max(maxGap,Math.abs(g[0]-g[1]));
   for(let t=0;t<2;t++){
    const z=m.stats[t],q=z.shotAudit?.all||{},dst=sums[t^flip];
    if(keys.some(k=>!Number.isFinite(z[k]??0)||(z[k]??0)<0)||!Number.isFinite(z.endEnergy)||z.endEnergy>100||z.complete>z.passes||(q.n||0)!==z.shots||(q.goal||0)!==g[t]||Math.abs((q.refined||0)-z.xg)>1e-7||(q.resolved||0)>(q.n||0)||(q.resolved||0)!==['goal','save','post','miss','block'].reduce((n,k)=>n+(q[k]||0),0))throw Error('İstatistik tutarsızlığı: '+label+' maç '+m.i+' takım '+t);
    checks++;unresolved+=(q.n||0)-(q.resolved||0);dst.goals+=g[t];tot.goals+=g[t];
    for(let k of keys){dst[k]=(dst[k]||0)+(z[k]||0);if(k in tot)tot[k]+=z[k]||0;}
   }
  }
  const pair=k=>sums.map(z=>(z[k]/count).toFixed(2)).join(' / '),pct=(n,d)=>d>0?(100*n/d).toFixed(1):'—';
  lines.push(label+' · güç '+power.join('/')+'\nG/B/G '+wins[0]+'/'+draws+'/'+wins[1]+' | Gol '+pair('goals')+' | Şut '+pair('shots')+' | xG '+pair('xg')+'\nTop % '+sums.map(z=>pct(z.pos,sums[0].pos+sums[1].pos)).join(' / ')+' | Pas % '+sums.map(z=>pct(z.complete,z.passes)).join(' / ')+' | Enerji '+pair('endEnergy')+'\nKarşı karşıya '+pair('oneOnOne')+' | Faul '+pair('fouls')+' | Ofsayt '+pair('offsides')+' | En büyük fark '+maxGap+(balance&&j===0?'\nFiziksel taraf 0/1 (takım etiketi değil) · G/B/G '+physicalWins[0]+'/'+draws+'/'+physicalWins[1]+' | Gol toplamı '+physicalGoals.join(' / ')+' | xG toplamı '+physicalXg.map(x=>x.toFixed(2)).join(' / '):''));
  done+=count;report.textContent=header();
 }
 report.textContent=header().replace(total+'/'+total+' maç',total+'/'+total+' maç tamamlandı')+'\n\nGENEL TOPLAM · maç başına iki takım\nGol '+(tot.goals/done).toFixed(2)+' | Şut '+(tot.shots/done).toFixed(2)+' | xG '+(tot.xg/done).toFixed(2)+' | Pas '+(tot.passes/done).toFixed(1)+' | Pas isabeti % '+(tot.passes?100*tot.complete/tot.passes:0).toFixed(1)+'\nFaul '+(tot.fouls/done).toFixed(2)+' | Ofsayt '+(tot.offsides/done).toFixed(2)+' | Penaltı '+tot.penalties+' | Kırmızı '+tot.reds+'\nTeknik kontrol ' +checks+'/'+(total*2)+' takım · sonuçlanmamış şut '+unresolved+' (devre/maç sonu dahil)\nNot: Teknik kontrol denge onayı değildir. '+(tactical?'10 maç/grup küçük örneklem; aynı başlangıç seedleri, davranış değişince rastgele akış ayrışabilir. Taktik paketleri birden çok ayarı değiştirir; tek ayar etkisi veya kesin karşı taktik kanıtı değildir.':balance?'10–20 maç/grup küçük örneklem; eşit güç kontrolü ayrı, fiziksel taraf ve takım etiketi farklı. 5-3-2 üç farklı rakiple sınanır.':'8 maç/grup küçük örneklem; taktik grubunda birden çok değişken farklı.')+' Ana oyun entegrasyonu test edilmedi.';
 }catch(e){report.textContent=header()+'\nTest durdu: '+e.message;}
 finally{for(let t=0;t<2;t++){Object.assign(tactics[t],original[t]);inputs[t].value=saved[t];}testing=false;reset();}
}
document.querySelector('#integratedCheckTest').onclick=()=>runIntegratedCheck(false);
document.querySelector('#balanceCheckTest').onclick=()=>runIntegratedCheck(true);
document.querySelector('#counterTacticTest').onclick=()=>runIntegratedCheck(false,true);


const attributeLabels={out:['Hız','Şut','Pas','Dripling','Savunma','Fizik','Pozisyon','Bitiricilik'],keeper:['Refleks','Pozisyon','Hava topları','Karşı karşıya','Top tutma','Uzun pas','Kısa pas','Çeviklik']};
async function runAttributeTest(){
 if(testing)return;
 let [group,key]=document.querySelector('#attributeChoice').value.split(':');
 if(!attributeTests[group]?.includes(key))return;
 let count=Number(document.querySelector('#attributeCount').value);if(![10,20,50].includes(count))count=10;
 let label=attributeLabels[group][attributeTests[group].indexOf(key)],report=document.querySelector('#report'),inputs=['#homeRating','#awayRating'].map(k=>document.querySelector(k)),originalRatings=inputs.map(n=>n.value),originalT=tactics.map(t=>({...t})),settings=[{...tacticDefaults},{...tacticDefaults}],trial={group,key,values:[60,90]},ratings=['75','75'],matches;
 let header=(group==='keeper'?'Kaleci':'Saha oyuncusu')+' · '+label+' · 60 / 90\nDiğer bütün özellikler tam 75 · 4-3-3 · Aynı taktikler · '+count/2+'/'+count/2+' taraf\n';
 testing=true;running=false;btn.textContent='Başlat';
 try{
  let progress={set textContent(v){report.textContent=header+v;}};
  try{if(typeof Worker!=='undefined')matches=await parallelMatches(count,settings,ratings,progress,trial);}catch(e){progress.textContent='Paralel test açılamadı; normal test.';}
  if(!matches){matches=[];for(let i=0;i<count;i++){let flip=i%2;attributeTrial={...trial,values:[trial.values[flip],trial.values[1-flip]]};for(let t=0;t<2;t++){Object.assign(tactics[t],settings[t^flip]);inputs[t].value='75';}reset();for(let n=0;n<6001&&elapsed<300;n++){step(.05);if(n%300===299)await new Promise(r=>setTimeout(r,document.querySelector('#testMode').value==='eco'?120:document.querySelector('#testMode').value==='turbo'?0:40));}if(elapsed<300)throw Error('Eksik maç');matches.push({i,goals:goals.slice(),stats});progress.textContent=(i+1)+'/'+count;}}
  if(matches.length!==count||Array.from({length:count},(_,i)=>matches[i]).some((m,i)=>!m||m.i!==i||!m.goals.every(Number.isFinite)))throw Error('Eksik maç sonucu');
  let sums=[{},{}],wins=[0,0],draws=0;for(let m of matches){let flip=m.i%2,g0=m.goals[flip],g1=m.goals[1-flip];if(g0===g1)draws++;else wins[g0>g1?0:1]++;for(let t=0;t<2;t++){let z=sums[t^flip];z.goals=(z.goals||0)+m.goals[t];for(let [k,v] of Object.entries(m.stats[t]))if(typeof v==='number'&&Number.isFinite(v))z[k]=(z[k]||0)+v;}}
  let pair=k=>sums.map(z=>((z[k]||0)/count).toFixed(2)).join(' / '),pct=fn=>sums.map((z,i)=>{let [n,d]=fn(z,i);return d>0?(100*(n||0)/d).toFixed(1):'—';}).join(' / '),tot=k=>sums.map(z=>z[k]||0).join(' / '),ratio=(n,d)=>pct(z=>[z[n],z[d]]);
  report.textContent=header+count+'/'+count+' maç tamamlandı\nGalibiyet '+wins[0]+' / Beraberlik '+draws+' / Galibiyet '+wins[1]+'\nGol '+pair('goals')+' | Şut '+pair('shots')+' | xG '+pair('xg')+'\nİsabetli şut '+pair('onTarget')+' | Şut isabeti % '+ratio('onTarget','shots')+' | Gol/şut % '+ratio('goals','shots')+'\nPas '+pair('passes')+' | Pas isabeti % '+ratio('complete','passes')+'\nTop % '+pct(z=>[z.pos,(sums[0].pos||0)+(sums[1].pos||0)])+' | Top kapma '+pair('tackles')+' | Faul '+pair('fouls')+'\nÇalım '+pair('dribbles')+' | Başarılı çalım '+pair('dribbleWon')+' | Başarı % '+ratio('dribbleWon','dribbles')+'\nHava topu '+pair('aerialWon')+' | Top saklama '+pair('shields')+' | Enerji % '+pair('endEnergy')+'\nKarşı karşıya '+pair('oneOnOne')+' | Kontra şut '+pair('counterShots')+' | Ofsayt '+pair('offsides')+'\nKurtarış '+pair('saves')+' | Kurtarış % '+pct((z,i)=>[z.saves,sums[1-i].onTarget])+'\nKaleci tutma/sektirme (toplam): '+tot('gkCaught')+' / '+tot('gkParried')+' | Tutma % '+pct(z=>[z.gkCaught,(z.gkCaught||0)+(z.gkParried||0)])+'\nKaleci orta toplama (toplam) '+tot('gkCrossClaims')+'\nKaleci uzun pas (başarılı/deneme) '+sums.map(z=>(z.gkLongComplete||0)+'/'+(z.gkLongAttempts||0)).join(' | ')+' · % '+ratio('gkLongComplete','gkLongAttempts')+'\nKaleci kısa pas (başarılı/deneme) '+sums.map(z=>(z.gkShortComplete||0)+'/'+(z.gkShortAttempts||0)).join(' | ')+' · % '+ratio('gkShortComplete','gkShortAttempts')+'\n\nİlk tarama: küçük örneklem; tek başına kesin özellik dengesi kanıtı değildir.';
 }catch(e){report.textContent=header+'Test durdu: '+e.message;}
 finally{attributeTrial=null;for(let t=0;t<2;t++){Object.assign(tactics[t],originalT[t]);inputs[t].value=originalRatings[t];}testing=false;reset();}
}
document.querySelector('#attributeTest').onclick=runAttributeTest;

const subPanel=document.querySelector('#subPanel');
const pickTeam=document.querySelector('#pickTeam');
const outList=document.querySelector('#outList');
const inList=document.querySelector('#inList');
const confirmSwap=document.querySelector('#confirmSwap');
const subStatus=document.querySelector('#subStatus');
let lastBench, lastSelection='', lastRefresh=-1;

function playerInfo(a,keeper) {
  return keeper ? 'Refleks '+Math.round(a.reflex)+' · Pozisyon '+Math.round(a.position)+' · Çeviklik '+Math.round(a.agility)
    : 'Hız '+Math.round(a.pace)+' · Pas '+Math.round(a.pass)+' · Savunma '+Math.round(a.defense)+' · Bitiriş '+Math.round(a.finishing);
}
function populate(select, rows, hint) {
  const saved = select.value;
  select.replaceChildren(new Option(hint,''));
  for(const [id,label] of rows) select.add(new Option(label,String(id)));
  select.value = rows.some(([id])=>String(id)===saved) ? saved : '';
}
function updateSubs(force=false) {
  if(testing || !benches.length) return;
  if(lastBench!==benches){
    lastBench=benches;
    lastSelection='';
    outList.value=inList.value='';
    lastRefresh=-1;
  }
  const t=Number(pickTeam.value), left=substitutionLimit-changes[t].length;
  const order=pendingSubs[t];
  document.querySelector('#subCount').textContent=order?'Bekliyor':left+' hak';
  if(!subPanel.open) return;
  const stamp=[t,changes[t].length,tactics[t].formation,side(t).map(shirt).join(),!!order].join('/');
  if(stamp!==lastSelection) {
    lastSelection=stamp;
    populate(outList,side(t).map(p=>[shirt(p),'#'+shirt(p)+' · '+(!p.i?'Kaleci':isBack(p)?'Savunma':isMid(p)?'Orta saha':'Forvet')]),'Oyuncu seç');
    populate(inList,benches[t].map(q=>[q.shirt,'#'+q.shirt+' · '+q.roleName]),'Yedek seç');
    document.querySelector('#subsDone').textContent=changes[t].map(q=>q.minute+"′  ↓ "+q.outNumber+'   ↑ '+q.inNumber).join('   •   ');
    force=true;
  }
  if(!force && lastRefresh===Math.floor(elapsed*3))return;
  lastRefresh=Math.floor(elapsed*3);
  const p=side(t).find(q=>shirt(q)===Number(outList.value));
  const sub=benches[t].find(q=>q.shirt===Number(inList.value));
  outList.disabled=inList.disabled=!!order||!left||elapsed>=300;
  for(const opt of inList.options){
    const q=benches[t].find(x=>x.shirt===Number(opt.value));
    opt.disabled=!!(p&&q&&(p.i===0)!==q.keeper);
  }
  document.querySelector('#outInfo').textContent=p?'%'+Math.round(p.energy)+' enerji'+(p.yellow?' · Sarı kart':'')+' · '+playerInfo(p.a,!p.i):'';
  document.querySelector('#inInfo').textContent=sub?'%100 enerji · '+playerInfo(sub.a,sub.keeper):'';
  confirmSwap.textContent=order?'Değişikliği iptal et':'Değişikliği onayla';
  confirmSwap.disabled=!order && !!subError(t,p,sub);
  subStatus.textContent=order?'#'+order.outNumber+' → #'+order.inNumber+' · İlk duraklamada uygulanacak.' :
    (elapsed>=300?subNotes[t].startsWith('Maç')?subNotes[t]:'Maç sona erdi.':!left?'Değişiklik hakkı bitti.':
     !elapsed?'Maçı başlattıktan sonra onaylayabilirsin.':p&&sub?subError(t,p,sub)||'İlk duraklamada uygulanır. Çıkan oyuncu geri dönemez.':subNotes[t]||'Çıkacak oyuncuyu ve yedeğini seç.');
}
pickTeam.onchange=()=>{outList.value=inList.value='';updateSubs(true)};
outList.onchange=()=>{inList.value='';updateSubs(true)};
inList.onchange=subPanel.ontoggle=()=>updateSubs(true);
confirmSwap.onclick=()=>{
  if(testing)return;
  const t=Number(pickTeam.value);
  if(pendingSubs[t]){pendingSubs[t]=null;subNotes[t]='Değişiklik iptal edildi.'}
  else requestSub(t,Number(outList.value),Number(inList.value));
  updateSubs(true);
};

reset();updateSubs(true);requestAnimationFrame(frame);
