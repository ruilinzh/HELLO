export async function loadQuotes() {
  const response = await fetch('./data/quotes.json')
  if (!response.ok) throw new Error('读取报价失败')
  const byDate = new Map()
  for (const { date, north, south } of await response.json()) {
    const row = byDate.get(date) ?? { date, north: null, south: null }
    if (north != null) row.north = Math.round(north * 100)
    if (south != null) row.south = Math.round(south * 100)
    byDate.set(date, row)
  }
  if (!byDate.size) throw new Error('报价为空')
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
}
