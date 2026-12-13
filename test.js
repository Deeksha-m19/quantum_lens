const assert = require('node:assert/strict')
const Q = require('./dist/engine')
const rows = Q.seed()
const baseline = Q.calc(rows,12,5)
assert.equal(Object.keys(baseline).length,60)
assert.equal(baseline.D01.blast,17)
const after = Q.calc(Q.upgrade(rows,'D01'),12,5)
assert.equal(rows[0].ready,.35)
const improved = Object.values(after).filter(x=>x.deps.length && x.risk<baseline[x.id].risk)
assert.equal(improved.length,17)
assert.equal(Object.values(after).filter(x=>x.risk<.7 && baseline[x.id].risk>=.7).length,8)
for (const horizon of [4,12,22,35]) {
  const scores = Q.calc(rows,horizon,4)
  const later = Q.calc(rows,horizon+1,4)
  for (const x of Object.values(scores)) {
    assert(x.lo>=0 && x.hi<=1 && x.lo<=x.hi)
    assert(x.risk>=0 && x.risk<=1 && x.risk>=later[x.id].risk)
  }
  const plans = Q.plans(rows,horizon,4)
  for (const [i,p] of plans.entries()) {
    assert(!i || p.value<=plans[i-1].value)
    const delta = Q.total(scores)-Q.total(Q.calc(Q.upgrade(rows,p.id),horizon,4))
    assert(Math.abs(p.value-delta/p.effort)<1e-9)
  }
}
const missing = Q.calc([{...rows[0],coverage:0}],12,5).D01
assert.equal(missing.lo,0)
assert.equal(missing.hi,1)
console.log('Passed all scoring, missing evidence, upgrade and ranking tests.')
