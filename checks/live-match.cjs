// node checks/live-match.cjs [0..3] runs one shard, omit the argument for all 20 games.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
process.chdir(join(__dirname,'..'));
const scripts=['engine.js','app.js'].map(f=>readFileSync(f,'utf8'));
const assert=require('node:assert/strict'),fs=require('fs'),html=fs.readFileSync('index.html','utf8'),nodes=new Map();
global.requestAnimationFrame=()=>{};
global.document={querySelector(k){if(!nodes.has(k))nodes.set(k,{value:'75',textContent:'',getContext:()=>({})});return nodes.get(k)},querySelectorAll(){return []}};
global.Option=class{constructor(text,value){this.text=text;this.value=value}};
for(let k of ['#outList','#inList','#pickTeam','#subPanel']){
 const el=document.querySelector(k);Object.assign(el,{value:k==='#pickTeam'?'0':'',open:true,options:[],replaceChildren(o){this.options=[o]},add(o){this.options.push(o)}})
}


function runSimulation(){
const shapes=Object.keys(formationRows);
for(let n=Number(process.argv[2]??0); n<20; n+=(process.argv[2]?4:1)){
 let seed=10901+Math.floor(n/2)*7919;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let t=0;t<2;t++){
  const j=(n+5*t)%10;
  Object.assign(tactics[t],tacticDefaults,{formation:shapes[j],press:String(30+j*7),tempo:String(85-j*6),mark:j%2?'man':'zone',offside:String(j%2)});
  document.querySelector(t?'#awayRating':'#homeRating').value=String([65,75,85][(Math.floor(n/2)+t+(n%2))%3]);
 }
 reset();updateSubs(true);btn.onclick();assert(running);
 const requested=[0,0];let switched=0,canceled=0;
 for(let i=0;i<6001&&elapsed<300;i++){
  step(.05);
  if(i===1100||i===3210){
   const snapshot=JSON.stringify([stats,goals,elapsed,players.map(p=>[p.x,p.y,p.energy,shirt(p)])]);
   for(let t=0;t<2;t++){
    applyLiveTactic(t,'formation',shapes[(n+5*t+2+switched)%10]);
    applyLiveTactic(t,'mind',String((n+t+switched)%5-2));
    applyLiveTactic(t,'direction',['left','right','mix','center','wings'][(n+t+switched)%5]);
   }
   switched++;assert.equal(snapshot,JSON.stringify([stats,goals,elapsed,players.map(p=>[p.x,p.y,p.energy,shirt(p)])]));
  }
  for(let t=0;t<2;t++){
   const ix=requested[t];
   if(ix<5&&elapsed>[20,68,118,167,218][ix]&&!pendingSubs[t]){
    let p=ix===2?side(t).find(q=>!q.i):null;
    if(!p)p=side(t).filter(q=>q.i).sort((a,b)=>a.energy-b.energy)[0];
    const sub=benches[t].find(q=>q.keeper===!p.i);
    assert(requestSub(t,shirt(p),sub.shirt));requested[t]++;
   }
  }
  assert(players.every(p=>Number.isFinite(p.x+p.y+p.energy)&&p.energy>=0&&p.energy<=100));
 }
 assert.equal(elapsed,300);assert(!running);assert(!pendingSubs.some(Boolean));
 for(let t=0;t<2;t++){
  const s=stats[t],c=changes[t],on=players.filter(p=>p.t===t);
  assert.equal(requested[t],5);
  assert.equal(new Set([...on.map(shirt),...benches[t].map(q=>q.shirt),...c.map(v=>v.outNumber)]).size,18);
  assert.equal(benches[t].length,7-c.length);
  assert(s.shots>=s.onTarget&&s.onTarget>=goals[t]&&s.complete<=s.passes&&s.xg>=0&&s.xg<=s.shots);
  canceled+=5-c.length;
 }
 assert.equal(canceled,0);console.log(JSON.stringify({n,goals,canceled,changes:changes.map(c=>c.length),shots:stats.map(s=>s.shots),reds:stats.map(s=>s.reds)}))
}

}
new Function('assert',scripts.join('\n')+'\n('+runSimulation.toString()+')();')(assert);
