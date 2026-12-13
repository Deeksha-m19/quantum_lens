// All scores are fractions in [0,1]. Only the UI converts them to percentages.
(function (root) {
  const seed = typeof module !== 'undefined' ? require('./data') : root.seed
  const clamp = x => Math.max(0, Math.min(1, x))
  const total = scores => Object.values(scores).reduce((sum, x) => sum + x.risk, 0)

  function calc(data, horizon, spread) {
    const scores = {}
    for (const d of data) {
      // Evidence loses weight as it ages. The unobserved share may be anywhere
      // between completely unready and fully ready, giving a range of width 1-C.
      const freshness = Math.exp(-d.age / 365)
      const confidence = clamp(d.coverage * freshness * d.strength)
      const lo = confidence * d.ready
      const hi = clamp(lo + (1 - confidence))

      // CDF for a uniform Q-day scenario. The UI guarantees positive spread.
      const earliest = horizon - spread
      const exposure = clamp((d.life + d.migration - earliest) / (2 * spread))
      const direct = (1 - lo) * exposure
      scores[d.id] = {...d, confidence, lo, hi, exposure, direct, risk:direct, blast:0}
    }

    // Combine one tier of dependencies by multiplying residual safety factors.
    // The edge weights and independence assumption are illustrative.
    for (const supplier of Object.values(scores)) {
      if (!supplier.deps.length) continue
      let safe = 1 - supplier.direct
      for (const edge of supplier.deps) {
        const provider = scores[edge.id]
        safe *= 1 - edge.weight * provider.direct
        provider.blast++
      }
      supplier.risk = 1 - safe
    }
    return scores
  }

  // Optimistic counterfactual. A new array keeps previews reversible.
  function upgrade(data, id) {
    return data.map(x => x.id === id
      ? {...x, ready:1, coverage:1, strength:1, age:0, source:'Modelled upgrade'}
      : x)
  }

  function plans(data, horizon, spread) {
    const baseline = total(calc(data, horizon, spread))
    return data.map(({id, name, effort}) => {
      const after = calc(upgrade(data, id), horizon, spread)
      const removed = Math.max(0, baseline - total(after))
      return {id, name, effort, removed, value:removed / effort}
    }).sort((a, b) => b.value - a.value)
  }

  const api = {seed, calc, plans, clamp, total, upgrade}
  if (typeof module !== 'undefined') module.exports = api
  else root.QL = api
})(typeof window !== 'undefined' ? window : globalThis)
