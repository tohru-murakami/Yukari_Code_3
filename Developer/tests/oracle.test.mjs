// Use small instances so every permutation fits in the test budget. Compare objectives across tied partitions.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
import {runInNewContext} from "node:vm";
import test from "node:test";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const sources = ["data.ts", "solver.ts"].map(file => stripTypeScriptTypes(read("../src/core/" + file))).join("\n");
const {exactSearch, readMatrix} = runInNewContext(sources + "\n({exactSearch,readMatrix})");
const fixtures = JSON.parse(read("fixtures/exact.json")).cases;
const legacy = JSON.parse(read("fixtures/python-exact.json"));

function scores(values, groups) {
  const all = [];
  for (const group of groups)
    for (let a = 0; a < group.length; a++)
      for (let b = a + 1; b < group.length; b++) all.push(values[group[a]][group[b]]);
  return {minimum: Math.min(...all), total: all.reduce((a,b) => a+b,0)};
}
function key({minimum,total}, mode) {
  return mode === "MAXIMIN" ? [minimum,total] : [total];
}
function signature(groups) {
  return JSON.stringify(Array.from(groups, g => Array.from(g).sort((a,b) => a-b)).sort((a,b) => a[0]-b[0]));
}

// Enumerate every ordering, split into fixed-size blocks, and deduplicate.
// This factorial oracle intentionally does not use masks or the production DP.
function brute({values,sizes,mode,threshold}) {
  const remaining = values.map((_, i) => i), order = [], visited = new Set(), bestGroups = new Set();
  let best;
  function visit() {
    if (order.length < values.length) {
      for (let i = 0; i < remaining.length; i++) {
        const student = remaining.splice(i,1)[0];
        order.push(student); visit(); order.pop(); remaining.splice(i,0,student);
      }
      return;
    }
    let offset = 0;
    const groups = sizes.map(size => {const g=order.slice(offset,offset+size);offset+=size;return g;});
    const sig = signature(groups);
    if (visited.has(sig)) return;
    visited.add(sig);
    const result = scores(values,groups);
    if (mode === "THRESHOLD" && result.minimum < threshold) return;
    const current = key(result,mode);
    const diff = best ? current[0]-best[0] || (current[1]??0)-(best[1]??0) : 1;
    if (diff > 0) { best=current; bestGroups.clear(); }
    if (diff >= 0) bestGroups.add(sig);
  }
  visit();
  return bestGroups;
}
const request = (c,mode,threshold=4) => ({...c,mode,threshold,seconds:1,limit:10});

test("exact optimizer agrees with independent brute force and input permutations", () => {
  const cases=[...fixtures];
  let state=123456;
  for (let x=0;x<4;x++) {
    const n=6, values=Array.from({length:n},()=>Array(n).fill(0));
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++) {
      state = (Math.imul(state,1664525)+1013904223)>>>0;
      values[i][j]=values[j][i]=1+state%10;
    }
    cases.push({id:"seed-"+x,values,sizes:x%2?[3,3]:[2,2,2]});
  }
  for (const c of cases) for (const [mode,floor] of [["MAXIMIN",4],["SUM",4],["THRESHOLD",5]]) {
    const search=request(c,mode,floor), truth=brute(search);
    if (!truth.size) {assert.throws(()=>exactSearch(search),/noExact/);continue;}
    const result=exactSearch(search), found=Array.from(result.candidates,signature);
    assert.equal(found.length,Math.min(10,truth.size),c.id);
    assert.equal(result.hasMore,truth.size>10,c.id);
    assert.equal(new Set(found).size,found.length);
    assert.ok(found.every(sig=>truth.has(sig)),c.id);
    const order=c.values.map((_,i)=>i).reverse();
    const shuffled=order.map(i=>order.map(j=>c.values[i][j]));
    const changed=exactSearch({...search,values:shuffled});
    assert.ok(changed.candidates.every(groups=>truth.has(signature(Array.from(groups,g=>Array.from(g,i=>order[i]))))));
  }
});

// The legacy fixtures record scores at a pinned Python revision. They do not define automatic relaxation.
test("exact objectives match the pinned legacy Python results", () => {
  assert.match(legacy.pythonCommit,/^[0-9a-f]{40}$/);
  for (const result of legacy.results) {
    const c=fixtures.find(entry=>entry.id===result.id);
    assert.ok(c);
    const search=request(c,result.mode,result.floor);
    if (!result.score) {assert.throws(()=>exactSearch(search),/noExact/);continue;}
    for(const groups of exactSearch(search).candidates) {
      const calculated=scores(c.values,groups);
      for(const [field,expected] of Object.entries(result.score)) assert.equal(calculated[field],expected,c.id);
    }
  }
});

test("invalid compatibility files and infeasible rule boundaries fail clearly", () => {
  assert.throws(()=>readMatrix("ID,A,B\nA,0,3\nB,4,0\n"),/matrixSymmetry/);
  assert.throws(()=>readMatrix("ID,A,B\nA,0,11\nB,11,0\n"),/matrixRange/);
  assert.throws(()=>exactSearch(request({...fixtures[0],sizes:[1,3]},"MAXIMIN")),/invalidPlan/);
  assert.throws(()=>exactSearch(request(fixtures[0],"THRESHOLD",0)),/invalidSearch/);
});
