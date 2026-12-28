const pink = '#cd3266'
const teal = '#078880'

export function drawChart(host, { days, state }) {
  const width = host.clientWidth
  const height = host.clientHeight
  if (!width) return
  const compact = width < 500
  const left = compact ? 29 : 40
  const right = width - 4
  const step = (right - left) / days.length
  const x = i => left + (i + .5) * step
  const top = 20
  const bottom = Math.round(height * .47)
  const middle = Math.round(height * .765)
  const scale = Math.round(height * .055)
  const y = value => bottom - (value / 100 - 9) * (bottom - top) / 7
  const inside = i => i >= state.start && i <= state.end

  function grid(level, label, stroke = '#eae6eb') {
    return `<path d="M${left} ${level}H${right}" stroke="${stroke}"/>
      <text x="${left-10}" y="${level+4}" text-anchor="end">${label}</text>`
  }

  function series(key, color) {
    let path = ''
    let dots = ''
    let connected = false
    days.forEach((row, i) => {
      if (row[key] === null) {
        connected = false
        return
      }
      const point = x(i) + ' ' + y(row[key])
      path += (connected ? 'L' : 'M') + point
      connected = true
      dots += `<circle cx="${x(i)}" cy="${y(row[key])}" r="${i === state.day ? 6 : 4.5}"
        fill="white" stroke="${color}" stroke-width="3" opacity="${inside(i) ? 1 : .4}"/>`
    })
    return `<path class="${key}" d="${path}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>${dots}`
  }

  function column({ diff, date, north, south }, i) {
    const center = x(i)
    const size = Math.min(step * .55, 54)
    const missing = diff === null
    const label = missing ? (north === null ? '北市缺报' : '南市缺报') : ''
    let content = ''
    if (missing) {
      content += `<rect x="${center-size/2}" y="${top}" width="${size}" height="${bottom-top}" rx="5" fill="url(#hatch)"/>
        <text text-anchor="middle" x="${center}" y="${top-6}">${compact ? '缺报' : label}</text>`
    }
    if (inside(i)) {
      const h = Math.abs(diff) * scale / 100
      const base = middle - (diff > 0 ? h : 0)
      if (missing) {
        content += `<rect x="${center-size/2}" y="${middle-12}" width="${size}" height="24" fill="url(#hatch)" rx="4"/>
          <text x="${center}" y="${middle+4}" text-anchor="middle">—</text>`
      } else {
        const value = (diff > 0 ? '+' : '') + (diff/100).toFixed(2)
        content += `<rect class="bar-value" data-cents="${diff}" x="${center-size/2}" y="${base}"
          width="${size}" height="${h}" rx="4" fill="${diff >= 0 ? pink : teal}"/>
          <text class="value" x="${center}" y="${diff < 0 ? middle+h+16 : base-7}" text-anchor="middle">${value}</text>`
      }
    }
    const dateLabel = date.slice(5).replace('-', '/')
    return content + `<text class="tick ${state.day === i ? 'active' : ''}" text-anchor="middle"
      x="${center}" y="${height-10}" opacity="${inside(i) ? 1 : .55}">${dateLabel}</text>`
  }

  host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#f8f6f9"/><path d="M0 6L6 0" stroke="#dcd6df"/></pattern></defs>
    <rect x="${x(state.day)-step*.44}" y="0" width="${step*.88}" height="${height-1}" fill="#fff4f7" rx="10"/>
    ${[10,12,14,16].map(n => grid(y(n*100), n)).join('')}
    <text class="label" x="0" y="${bottom+31}">每日价差</text>
    <text x="80" y="${bottom+31}">北市 − 南市</text>
    ${grid(middle-2*scale,'+2')}${grid(middle,0,'#b5acba')}${grid(middle+2*scale,'-2')}
    ${days.map(column).join('')}
    ${series('north',pink)}${series('south',teal)}
    <rect id="brush" y="0" width="0" height="${height}" fill="#cd32661a" rx="8"/>
  </svg>`

  return clientX => Math.min(days.length-1, Math.max(0,
    Math.floor((clientX-host.getBoundingClientRect().left-left)/step)))
}

export function bindChart(host, indexAt, onRange, onSelect) {
  let origin
  host.onpointerdown = event => {
    if (event.button !== 0 || !event.isPrimary) return
    host.setPointerCapture(event.pointerId)
    origin = event.clientX
  }
  host.onpointermove = event => {
    if (origin == null || !event.isPrimary) return
    const brush = host.querySelector('#brush')
    brush.setAttribute('x', Math.min(origin, event.clientX) - host.getBoundingClientRect().left)
    brush.setAttribute('width', Math.abs(event.clientX - origin))
  }
  host.onpointerup = event => {
    if (origin == null || !event.isPrimary) return
    const first = indexAt(origin)
    const last = indexAt(event.clientX)
    origin = null
    if (first === last) onSelect(last)
    else onRange(first, last)
  }
  host.onpointercancel = () => {
    origin = null
    host.querySelector('#brush').setAttribute('width', 0)
  }
}
