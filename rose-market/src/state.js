export function money(cents, signed = false) {
  if (cents === null) return '—'
  return (signed && cents > 0 ? '+' : '') + (cents / 100).toFixed(2)
}

export function market(quotes) {
  const days = quotes.map(row => ({
    ...row,
    diff: row.north === null || row.south === null ? null : row.north - row.south
  }))
  const last = days.length - 1
  const state = { start: 0, end: last, day: last }

  function range(first, second) {
    state.start = Math.min(first, second)
    state.end = Math.max(first, second)
    state.day = state.end
  }

  function select(index) {
    if (index >= state.start && index <= state.end) state.day = index
  }

  function summary() {
    const rows = days.slice(state.start, state.end + 1)
    const valid = rows.filter(row => row.diff !== null)
    const sum = valid.reduce((total, row) => total + row.diff, 0)
    const mean = valid.length ? Math.sign(sum) * Math.round(Math.abs(sum) / valid.length) : null
    return { rows, count: valid.length, mean }
  }

  return { days, state, range, select, summary }
}
