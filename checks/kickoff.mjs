// Offline preflight only. No network, writes or simulation of official results.
const field = {speed:'pace',shooting:'shot',passing:'pass',dribbling:'dribble',
  defending:'defense',physical:'physical',positioning:'position',finishing:'finishing'};
const keeper = {reflexes:'reflex',positioning:'position',aerial:'aerial',oneOnOne:'oneOnOne',
  handling:'handling',longPassing:'longPass',shortPassing:'shortPass',agility:'agility'};
const formations = ['4-3-3','4-4-2','4-2-3-1','3-5-2','3-4-3','5-3-2','5-4-1','4-1-4-1','4-4-1-1','4-3-1-2'];
const positions = new Set(['GK','LB','CB','RB','CDM','CM','CAM','LW','RW','ST']);
function check(ok, msg) { if (!ok) throw Error(msg); }
function choice(value, options, codes) {
  const i=options.indexOf(value);
  check(i>=0,'Geçersiz taktik');
  return codes[i];
}
export function toDemoTactics(formation,t={}) {
  check(formations.includes(formation),'Geçersiz diziliş');
  const {mentality='balanced',passing='mixed',attack='mixed',marking='zonal',
    tackling='normal',offside=false,press=50,tempo=50,line=50}=t;
  check(typeof offside==='boolean' && [press,tempo,line].every(n=>Number.isInteger(n)&&n>=0&&n<=100),'Geçersiz taktik değeri');
  const directions=['left','right','wings','center','mixed'];
  return {formation,
    mind:choice(mentality,['veryDefensive','defensive','balanced','attacking','veryAttacking'],['-2','-1','0','1','2']),
    passing:choice(passing,['short','mixed','long'],['-1','0','1']),
    direction:choice(attack,directions,['left','right','wings','center','mix']),
    mark:choice(marking,['zonal','man'],['zone','man']),
    tackle:choice(tackling,['cautious','normal','hard'],['-1','0','1']),
    offside:offside?'1':'0',press:String(press),tempo:String(tempo),line:String(line)};
}

// Kickoff only. Retain IDs, empty slots and missing numbers without inventing replacements.
export function inspectKickoff(team) {
  const {players,lineup}=team;
  const {starters,substitutes}=lineup;
  check(Array.isArray(starters)&&starters.length===11&&Array.isArray(substitutes)&&substitutes.length<=7,'Kadro boyutu');
  const roster=new Map(players.map(p=>[p.id,p]));
  check(roster.size===players.length,'Tekrarlanan kadro kimliği');
  const ids=new Set(),numbers=new Set(),issues=[];
  function convert(id) {
    if(id===0)return null;
    const p=roster.get(id);
    check(Number.isSafeInteger(id)&&id>0&&p&&!ids.has(id),'Geçersiz oyuncu kimliği');
    ids.add(id);
    check(positions.has(p.position),'Geçersiz mevki');
    const isKeeper=p.position==='GK',a={};
    for(const [key,dest] of Object.entries(isKeeper?keeper:field)){
      const value=p.attributes?.[key];
      check(Number.isFinite(value)&&value>=0&&value<=99,'Eksik veya geçersiz özellik '+key);
      a[dest]=value;
    }
    const shirt=p.shirtNumber??null;
    if(shirt===null)issues.push('missing-shirt:'+id);
    else{
      check(Number.isInteger(shirt)&&shirt>=1&&shirt<=99&&!numbers.has(shirt),'Geçersiz forma numarası');
      numbers.add(shirt);
    }
    return {playerId:id,shirt,keeper:isKeeper,position:p.position,a};
  }
  const xi=starters.map(convert),bench=substitutes.map(convert).filter(Boolean);
  if(xi.some(p=>!p))issues.push('incomplete-eleven');
  if(!xi[0]?.keeper||xi.slice(1).some(p=>p?.keeper))issues.push('keeper-slot');
  return {teamId:team.teamId,tactics:toDemoTactics(lineup.formation,lineup.tactics),starters:xi,bench,issues};
}

export function prepareDemoTeam(team) {
  const match = inspectKickoff(team);
  check(!match.issues.includes('incomplete-eleven'), 'Eksik ilk on bir');
  check(!match.issues.includes('keeper-slot'), 'Kaleci yerleşimi');
  const selected = [...match.starters, ...match.bench];
  const used = new Set(selected.map(p => p.shirt));
  const ids = new Map();
  const shirts = new Map();
  let next = 1;
  for (const p of selected) {
    if (p.shirt === null) {
      while (used.has(next)) next++;
      p.shirt = next++;
    }
    ids.set(p.shirt, p.playerId);
    shirts.set(p.playerId, p.shirt);
  }
  // Resolve the current occupant after a substitution, independent of slot order.
  return {...match, idForShirt: number => ids.get(number), shirtForId: id => shirts.get(id)};
}

export function prepareFriendlyTeam(state, lineups, template) {
  const teamId = state.club.id;
  check(Number.isSafeInteger(teamId) && teamId > 0, 'Geçersiz takım');
  check(Number.isInteger(template) && template >= 0 && template <= 3, 'Geçersiz şablon');
  const matches = lineups.filter(row => row.competition === 'friendly' && row.template === template);
  check(matches.length === 1, 'Hazırlık kadrosu bulunamadı veya yinelendi');
  const players = state.players.filter(p => !p.listed && (p.teamId == null || p.teamId === teamId));
  return prepareDemoTeam({teamId, players, lineup: matches[0]});
}

export function startDemoFriendly(home, away, engine) {
  check(home.teamId !== away.teamId, 'Aynı takım');
  const teams = [home, away];
  const ids = teams.flatMap(team => [...team.starters, ...team.bench].map(p => p.playerId));
  check(new Set(ids).size === ids.length, 'Ortak oyuncu kimliği');
  teams.forEach((team, index) => Object.assign(engine.tactics[index], team.tactics));
  engine.reset();
  teams.forEach((team, index) => {
    for (const slot of engine.side(index)) {
      const {shirt, a} = team.starters[slot.i];
      Object.assign(slot, {shirt, a: {...a},
        speed: slot.i ? engine.paceFactor(a.pace) : engine.rating(a.agility),
        skill: engine.rating(slot.i ? a.defense : a.reflex),
        finish: engine.rating(slot.i ? a.finishing : 75),
        passing: engine.rating(slot.i ? a.pass : a.shortPass)});
    }
    engine.setBench(index, structuredClone(team.bench));
  });
}

export async function loadFriendlyTeams(db, inviteId, {prepareTeam, shirtsFor}) {
  check(Number.isSafeInteger(inviteId) && inviteId > 0, 'Geçersiz davet');
  const match = await db.prepare(`
    SELECT f.home_team, f.sender, f.recipient, s.manager AS sm, r.manager AS rm
    FROM world_friendly_invites f
    JOIN world_teams s ON s.id = f.sender
    JOIN world_teams r ON r.id = f.recipient
    WHERE f.id = ? AND f.status = 'accepted'
  `).bind(inviteId).first();
  check(match && match.sender !== match.recipient &&
    [match.sender, match.recipient].includes(match.home_team), 'Hazırlık maçı bulunamadı');
  const clubs = [{id:match.sender, manager:match.sm}, {id:match.recipient, manager:match.rm}];
  if (match.home_team === match.recipient) clubs.reverse();
  const clock = await db.prepare('SELECT season FROM world_clock WHERE id=1').first();
  const [home, away, shirts] = await Promise.all([
    ...clubs.map(club => prepareTeam(db, club, clock?.season ?? 1, 'friendly')),
    shirtsFor(db, clubs[0].id, clubs[1].id)
  ]);
  const numbers = new Map(shirts.map(row => [row.id, row.number]));
  return [home, away].map(team => prepareDemoTeam({...team,
    players: team.players.map(p => ({...p, shirtNumber:numbers.get(p.id) ?? null}))
  }));
}
