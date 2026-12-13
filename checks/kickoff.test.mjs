import assert from 'node:assert/strict';
import {inspectKickoff,toDemoTactics} from './kickoff.mjs';

const players=Array.from({length:18},(_,i)=>{
  const position=i===0||i===11?'GK':'CM';
  const keys=position==='GK'?
    ['reflexes','positioning','aerial','oneOnOne','handling','longPassing','shortPassing','agility']:
    ['speed','shooting','passing','dribbling','defending','physical','positioning','finishing'];
  return {id:100+i,shirtNumber:90-i,position,attributes:Object.fromEntries(keys.map((k,j)=>[k,30+j*9]))};
});
const lineup={formation:'4-3-3',starters:players.slice(0,11).map(p=>p.id),substitutes:players.slice(11).map(p=>p.id)};
const team={teamId:7,lineup,players};
const before=structuredClone(team);
const sample=inspectKickoff(team);
assert.deepEqual(team,before);
assert.deepEqual(sample.issues,[]);
assert.deepEqual(sample.starters[0].a,{reflex:30,position:39,aerial:48,oneOnOne:57,handling:66,longPass:75,shortPass:84,agility:93});
assert.deepEqual(sample.starters[1].a,{pace:30,shot:39,pass:48,dribble:57,defense:66,physical:75,position:84,finishing:93});
assert.equal(sample.bench[0].playerId,111);
assert.equal(sample.bench[0].shirt,79);
assert.deepEqual(toDemoTactics('3-4-3',{mentality:'veryDefensive',passing:'long',attack:'mixed',press:0,tempo:100,line:45,marking:'man',tackling:'hard',offside:true}),
 {formation:'3-4-3',mind:'-2',passing:'1',direction:'mix',press:'0',tempo:'100',line:'45',mark:'man',tackle:'1',offside:'1'});
function mutate(fn){const t=structuredClone(team);fn(t);return inspectKickoff(t)}
assert.deepEqual(mutate(t=>{t.lineup.starters[7]=0;t.lineup.substitutes=[]}).issues,['incomplete-eleven']);
assert.deepEqual(mutate(t=>t.players[0].shirtNumber=null).issues,['missing-shirt:100']);
assert.deepEqual(mutate(t=>t.lineup.starters.reverse()).issues,['keeper-slot']);
for(const fn of [t=>t.lineup.substitutes[0]=100,t=>t.players[1].shirtNumber=90,t=>delete t.players[0].attributes.aerial,t=>t.lineup.tactics={press:110},t=>t.lineup.formation='invalid',t=>t.lineup.starters[8]=999])assert.throws(()=>mutate(fn));
console.log('Kickoff checks passed');

import {prepareDemoTeam, startDemoFriendly} from './kickoff.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const fixture = structuredClone(team);
fixture.players[0].shirtNumber = 1;
fixture.players[1].shirtNumber = null;
fixture.players[12].shirtNumber = null;
const home = prepareDemoTeam(fixture);
assert.equal(home.shirtForId(101), 2);
assert.equal(home.shirtForId(112), 3);
assert.equal(fixture.players[1].shirtNumber, null);
assert.throws(() => prepareDemoTeam({...team, lineup:{...lineup, starters: Array(11).fill(0)}}));
const opponent = structuredClone(fixture);
opponent.teamId = 8;
opponent.players.forEach(p => p.id += 100);
opponent.lineup.starters = opponent.lineup.starters.map(id => id + 100);
opponent.lineup.substitutes = opponent.lineup.substitutes.map(id => id + 100);
opponent.lineup.formation = '4-4-2';
const away = prepareDemoTeam(opponent);
assert.throws(() => startDemoFriendly(home, home, {}), /Aynı takım/);
const engine = readFileSync(new URL('../engine.js', import.meta.url), 'utf8');
runInNewContext(engine + `
  let seed = 763021;
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  startDemoFriendly(home, away, {tactics, reset, side, rating, paceFactor,
    setBench(index, players) { benches[index] = players; }});
  assert.equal(tactics[1].formation, '4-4-2');
  step(.05);
  assert.ok(requestSub(1, away.shirtForId(201), away.shirtForId(212)));
  assert.equal(requestSub(0, home.shirtForId(101), home.shirtForId(111)), false);
  assert.ok(requestSub(0, home.shirtForId(101), home.shirtForId(112)));
  hold = 1;
  processSubs();
  assert.equal(away.idForShirt(changes[1][0].inNumber), 212);
  assert.equal(away.idForShirt(shirt(side(1).find(p => p.i === 1))), 212);
  assert.equal(changes[0].length, 1);
  assert.equal(home.idForShirt(changes[0][0].outNumber), 101);
  assert.equal(home.idForShirt(changes[0][0].inNumber), 112);
  const active = side(0).map(p => home.idForShirt(shirt(p)));
  assert.ok(active.includes(112) && !active.includes(101));
  assert.equal(new Set(active).size, 11);
`, {home, away, startDemoFriendly, assert, document:{querySelector: () => ({value:'75', getContext: () => ({})})}});
console.log('Match identity checks passed');

import {prepareFriendlyTeam} from './kickoff.mjs';
const state = {club:{id:7}, players};
const friendly = {...lineup, competition:'friendly', template:1};
const rows = [{...friendly, competition:'league', formation:'4-4-2'}, friendly];
assert.equal(prepareFriendlyTeam(state, rows, 1).tactics.formation, '4-3-3');
assert.throws(() => prepareFriendlyTeam(state, rows, 0));
assert.throws(() => prepareFriendlyTeam(state, [...rows, friendly], 1));
for (const invalid of [{listed:true}, {teamId:8}]) {
  const copy = structuredClone(state);
  Object.assign(copy.players[1], invalid);
  assert.throws(() => prepareFriendlyTeam(copy, rows, 1));
}

import {loadFriendlyTeams} from './kickoff.mjs';
const invite = {sender:7, recipient:8, home_team:8, sm:'a', rm:'b'};
const db = {prepare(query) {
  assert.match(query.trim(), /^SELECT/);
  if (query.includes('world_clock')) return {first: () => ({season:3})};
  assert.match(query, /status = 'accepted'/);
  return {bind: id => ({first: () => id === 1 ? invite : null})};
}};
const readers = {
  prepareTeam(connection, club, season, competition) {
    assert.equal(connection, db);
    assert.equal(season, 3);
    assert.equal(competition, 'friendly');
    return club.id === 8 ? opponent : fixture;
  },
  shirtsFor: () => [{id:201, number:99}, {id:101, number:99}]
};
await assert.rejects(loadFriendlyTeams(db, 2, readers), /bulunamadı/);
const pair = await loadFriendlyTeams(db, 1, readers);
assert.deepEqual(pair.map(t => t.teamId), [8, 7]);
assert.deepEqual(pair.map(t => t.idForShirt(99)), [201, 101]);
