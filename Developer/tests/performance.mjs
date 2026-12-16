// Measure elapsed time and validate candidates for a fixed synthetic cohort. Timed scores can vary by machine.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
import {runInNewContext} from "node:vm";
const read=path=>readFileSync(new URL(path,import.meta.url),"utf8");
const js=["data.ts","solver.ts","relax.ts"].map(f=>stripTypeScriptTypes(read("../src/core/"+f))).join("\n");
const core=runInNewContext(js+"\n({readMatrix,teamPlan,heuristicSearch,relaxedSearch,checkAssignment,scoreGroups})",{performance,setTimeout});
const data=core.readMatrix(read("../../Sample Data/Compatibility Matrices/compatibility_120.csv"));
const sizes=core.teamPlan(120,4,null).sizes;
const durations=process.argv.length>2?process.argv.slice(2).map(Number):[5,30];
assert.ok(durations.every(value=>Number.isFinite(value)&&value>0));
for(const seconds of durations) for(const mode of ["MAXIMIN","RELAX"]){
  const search={values:data.values,sizes,mode,threshold:4,exactThrough:20,seconds,limit:10,seed:0};
  const start=performance.now();
  const outcome=mode==="RELAX"?await core.relaxedSearch(search,()=>false,()=>{}):
    {candidates:await core.heuristicSearch(search,()=>false,()=>{})};
  const elapsed=(performance.now()-start)/1000;
  outcome.candidates.forEach(groups=>core.checkAssignment(search,groups));
  if(mode==="MAXIMIN") assert.ok(outcome.candidates.length);
  const score=outcome.candidates.length?core.scoreGroups(data.values,outcome.candidates[0]):null;
  if(mode==="RELAX"&&score) assert.ok(score.minimum>=outcome.relaxation.adopted);
  console.log(JSON.stringify({mode,seconds,elapsed,seed:0,students:120,teams:sizes.length,
    candidates:outcome.candidates.length,score,adopted:outcome.relaxation?.adopted,
    upper:outcome.relaxation?.upper,status:outcome.relaxation?.status??"success"}));
}
