// Generate synthetic teaching examples. Their score distributions are design choices, not estimates of educational effects.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {runInNewContext} from 'node:vm';
const read = p=>readFileSync(new URL(p,import.meta.url),'utf8');
const core=runInNewContext(['data','solver','relax'].map(x=>stripTypeScriptTypes(read('src/core/'+x+'.ts'))).join('\n')+
  '\n({seededRandom,readQuestionnaire,buildMatrix,matrixCSV,teamPlan,exactSearch,heuristicSearch,rankCandidates,checkAssignment})',{performance,setTimeout});
const settings=JSON.parse(read('src/core/default_settings.json'));
const csv=rows=>rows.map(r=>r.join(',')).join('\n')+'\n';
const distributed=[10,15,30,120];
const sizesFor=n=>core.teamPlan(n,n<16?3:4,null).sizes;
// Time is ordinal. Check both Pearson and Spearman (midranks for ties).
function midranks(xs){
  return xs.map(x=>xs.reduce((sum,y)=>sum+(y<x?1:y===x ? 0.5 : 0),0));
}
function centered(xs){
  const mean=xs.reduce((a,b)=>a+b,0)/xs.length;
  const scale=Math.hypot(...xs.map(x=>x-mean));
  return xs.map(x=>(x-mean)/scale);
}
// Permute a fixed grade distribution until Pearson and Spearman correlations with time both lie in [0.20, 0.30].
function assignGrades(time,scores,shuffle){
  const x=centered(time), ranks=centered(midranks(time));
  const y=centered(scores), order=centered(midranks(scores));
  const indices=scores.map((_,i)=>i);
  for(let trial=0;trial<10000;trial++){
    shuffle(indices);
    const r=indices.reduce((s,j,i)=>s+x[i]*y[j],0);
    const rho=indices.reduce((s,j,i)=>s+ranks[i]*order[j],0);
    if(r>=.20 && r<=.30 && rho>=.20 && rho<=.30)
      return indices.map(j=>scores[j]);
  }
  throw new Error('No suitable grade permutation for '+scores.length+' students');
}
function generate(n,seed){
  const rng=core.seededRandom(seed);
  const pick=a=>a[Math.floor(rng()*a.length)];
  function shuffle(a){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const ids=Array.from({length:n},(_,i)=>'S'+String(i+1).padStart(String(n).length,'0'));
  const order=shuffle(ids.map((_,i)=>i));
  const circle=[],profiles=[];
  let offset=0;
  // Shuffled study circles. The closest peers share similar availability.
  for(const [k,size] of sizesFor(n).entries()){
    const profile=n===120?pick([[3,3],[3,4],[4,3],[4,4],[3,3],[3,4]]):pick([[2,3],[3,3],[4,3],[3,4],[4,4],[5,4],[2,2]]);
    for(const i of order.slice(offset,offset+size)){
      circle[i]=k;
      profiles[i]=profile.map(v=>rng()<(n===120 ? .03 : .25)?Math.max(1,Math.min(5,v+pick([-1,1]))):v);
    }
    offset+=size;
  }
  const neutral=order[0];
  profiles[neutral]=[3,3];
  const prefs=ids.map(()=>Array(n).fill(''));
  for(let i=0;i<n;i++)for(let j=0;j<i;j++){
    const close=circle[i]===circle[j];
    let a,b;
    if(i===neutral||j===neutral){
      a=b=3;
      if(!close&&rng()<.45)b=pick([1,2]);
    }else if(close){
      a=pick([4,4,5,5,5]); b=pick([3,4,4,5,5]);
    }else{
      const base=n===120?pick([1,2,3,3,3,3,3,3,4,4,4,5,5]):pick([1,2,2,3,3,3,3,3,4,4,5]);
      a=base; b=rng()<.46?base:pick([1,2,2,3,3,3,4,4,5]);
    }
    if(rng()<.5)[a,b]=[b,a];
    prefs[i][j]=a; prefs[j][i]=b;
  }
  const scores=ids.map(()=>Math.round(45+26*(rng()+rng())));
  const count=Math.round(n/5);
  const people=shuffle(order.slice(1));
  const strict=people.slice(0,count);
  const generous=people.slice(count,2*count);
  for(const [students,ratings] of [[strict,[1,2,2]],[generous,[4,4,5]]]){
    for(const i of students){
      const intensity=n===120 ? .25+.18*rng() : .38+.24*rng();
      for(let j=0;j<n;j++){
        if(j!==neutral && circle[i]!==circle[j] && rng()<intensity)
          prefs[i][j]=pick(ratings);
      }
    }
  }
  // Non-overlapping groups of consecutive IDs with mutual ratings of 4 or 5.
  const used=new Set([neutral]);
  const starts=shuffle(ids.slice(0,-1).map((_,i)=>i));
  let remaining=Math.max(2,Math.ceil(n/14));
  for(const start of starts){
    if(used.has(start)||used.has(start+1)) continue;
    const group=[start,start+1];
    if(start+2<n && !used.has(start+2) && rng()<.55) group.push(start+2);
    for(const i of group){
      used.add(i);
      for(const j of group) if(i!==j) prefs[i][j]=pick([4,5]);
    }
    if(--remaining===0) break;
  }
  // Only peer ratings can be omitted. The importer interprets blanks as 3.
  const eligible=shuffle(ids.map((_,i)=>i)).filter(i=>prefs[i].filter(x=>x===3).length>=2);
  for(const i of eligible.slice(0,count)){
    const threes=shuffle(prefs[i].flatMap((x,j)=>x===3?[j]:[]));
    const omit=Math.round(threes.length*(.90+.10*rng()));
    for(const j of threes.slice(0,omit)) prefs[i][j]='';
  }
  // Map the original traits to cohort quantiles, keeping similar respondents
  // close in rank. Break ties using shuffled circle order, never the ID.
  // Fixed shuffles preserve the six-point demonstration in small boundary cases.
  const variant=({10:1,11:1,25:5})[n]??0;
  for(let i=0;i<variant;i++) rng();
  // Assign fixed category counts by rank, except where a seeded shuffle varies the demonstration.
  function reshape(column, cumulative){
    const ranked=order.filter(i=>i!==neutral).sort((a,b)=>profiles[a][column]-profiles[b][column]);
    if(variant) shuffle(ranked);
    const scores=ids.map((_,i)=>1+cumulative.filter(p=>i>=Math.round(n*p)).length);
    scores.splice(scores.indexOf(3),1);
    ranked.forEach((id,i)=>{profiles[id][column]=scores[i];});
  }
  reshape(0,[.01,.05,.15,.60]);
  reshape(1,[.02,.12,.54,.92]);
  const assigned=assignGrades(profiles.map(row=>row[1]),scores,shuffle);
  const grades=csv([['Student ID','Score'],...ids.map((id,i)=>[id,assigned[i]])]);
  const questionnaire=csv([['Questionnaire Data'],['ID','motivation','time',...ids],...ids.map((id,i)=>[id,...profiles[i],...prefs[i]])]);
  const data=core.buildMatrix(core.readQuestionnaire(questionnaire),settings,[]);
  return {questionnaire,grades,data};
}
function summarize(values,groups){
  const h=Array(11).fill(0);
  for(const g of groups)for(const i of g)for(const j of g)if(j<i)h[values[i][j]]++;
  const pairs=h.reduce((a,b)=>a+b);
  return [h.findIndex(x=>x>0),+(h.reduce((s,c,i)=>s+c*i,0)/pairs).toFixed(2),+((h[9]+h[10])*100/pairs).toFixed(1),h.slice(1).join('/')];
}

for(const n of [10,11,15,20,21,25,26,30,120].filter(n=>!process.argv.includes("--large")||n===120)){
  const seed=20261215+n*211;
  const {questionnaire,grades,data}=generate(n,seed);
  const {values}=data,sizes=sizesFor(n);
  const all=summarize(values,[values.map((_,i)=>i)]);
  const search={values,sizes,mode:'MAXIMIN',threshold:6,seconds:5,limit:10,seed:0};
  const candidates=n<=20?core.exactSearch(search).candidates:await core.heuristicSearch(search,()=>false,()=>{});
  const best=core.rankCandidates(values,candidates)[0];
  core.checkAssignment(search,best);
  const result=summarize(values,best);
  const rng=core.seededRandom(834+n);
  // Random partitions preserve the team sizes. Their minima differ from the distribution over all possible pairs.
  const minima=[];
  for(let trial=0;trial<10000;trial++){
    const order=values.map((_,i)=>i);
    for(let i=n-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    let start=0,min=11;
    for(const size of sizes){
      for(let i=start;i<start+size;i++)for(let j=start;j<i;j++)
        min=Math.min(min,values[order[i]][order[j]]);
      start+=size;
    }
    minima.push(min);
  }
  minima.sort((a,b)=>a-b);
  console.log(n,all.join(' '),'->',result.join(' '),'random median minimum',(minima[4999]+minima[5000])/2);
  if(process.argv.includes('--write')){
    for(const dir of distributed.includes(n)?['./','../']:['./']){
      for(const [name,content] of [['Questionnaire and Grades/questionnaire_',questionnaire],['Questionnaire and Grades/grades_',grades],['Compatibility Matrices/compatibility_',core.matrixCSV(data)]]){
        const file=new URL(dir+'Sample Data/'+name+n+'.csv',import.meta.url);
        mkdirSync(new URL('.',file),{recursive:true});
        writeFileSync(file,content);
      }
    }
  }
}
