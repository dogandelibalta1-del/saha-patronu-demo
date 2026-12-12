// Offline 3-4-3 movement trial. Run from the demo root with node checks/wing-cover.cjs [seed].
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = fs.readFileSync('engine.js','utf8');
const loop = 'for(const p of players){if(p.sentOff){p.x=-100';
const guard = 'if(spatialCoverEnabled';
for (const key of [loop,guard]) assert.equal(source.split(key).length,2);
const candidate = source.replace(loop, 'const wingMarks=wingCoverage(attack,def,pressers);'+loop)
  .replace(guard,`const coverTarget=wingMarks?.get(p);
if(coverTarget){
  const weight=clamp(.62*rating(p.a.position),.4,.78);
  tx+=(coverTarget.x-tx)*weight;
  ty+=(coverTarget.y-ty)*weight;
}`+guard) + `
function wingCoverage(attack,def,pressers) {
  const defending=1-team;
  if ((counterTeam===team && elapsed<counterUntil) || !owner || !owner.i || flight || loose || setPiece || cornerPlay || trap ||
      tactics[defending].formation!=='3-4-3' || tactics[defending].mark!=='zone' ||
      Math.abs(owner.x-210)<=85) return null;
  const base=defending?20:600, d=defending?1:-1;
  if ((owner.y-base)*d>=235) return null;
  const free=def.filter(q=>isBack(q)&&!pressers.includes(q));
  const threats=attack.filter(q=>q.i&&q!==owner&&(q.y-base)*d<170&&Math.abs(q.x-210)<110)
    .sort((u,v)=>(u.y-v.y)*d||u.i-v.i).slice(0,2);
  const assignments=new Map();
  for(const q of threats){
    if(!free.length)break;
    const cost=g=>dist(g,q)+.2*Math.abs(role(g).x-q.x);
    free.sort((a,b)=>cost(a)-cost(b)||a.i-b.i);
    const guard=free.shift();
    assignments.set(guard,{x:q.x+(210-q.x)*.12,y:base+d*clamp((q.y-base)*d-14,25,166)});
  }
  return assignments;
}`;
function trial(seed) {
  testing=true;
  const results=[];
  for(const formation of ['5-3-2','4-4-2','4-3-1-2','4-3-3']){
    for(const i of [0,1]){
      const r=spatialMatch(i,[{...tacticDefaults,formation:'3-4-3'},{...tacticDefaults,formation}],[75,75],seed,false,true);
      const opponent=r.stats[1-i];
      results.push({formation,side:i,goals:r.goals[i],against:r.goals[1-i],xG:r.stats[i].xg,
        xGA:opponent.xg,shotsAgainst:opponent.shots,oneOnOne:opponent.oneOnOne,
        counterShots:opponent.counterShots,counterGoals:opponent.counterGoals});
    }
  }
  return results;
}
const seed=Number(process.argv[2]||219041);
assert(Number.isSafeInteger(seed));
const document={querySelector:()=>({value:'75',getContext:()=>({})})};
for (const [mode,code] of Object.entries({source,candidate})){
  const run=new Function('document','seed',code+'\nreturn ('+trial.toString()+')(seed);');
  console.log(JSON.stringify({seed,mode,results:run(document,seed)}));
}
