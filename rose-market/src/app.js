import { loadQuotes } from './data.js'
import { market, money } from './state.js'
import { drawChart, bindChart } from './charts.js'

const get = id => document.getElementById(id)
const set = (id, value) => { get(id).textContent = value }

function start(quotes) {
  const model = market(quotes)
  const { days, state } = model
  const host = get('chart')
  const body = document.querySelector('tbody')
  const last = days.length - 1
  let indexAt

  function select(i) {
    model.select(i)
    render()
  }

  function range(start, end) {
    model.range(start, end)
    render()
  }

  function render() {
    const { rows, count, mean } = model.summary()
    get('from').value = days[state.start].date
    get('to').value = days[state.end].date
    get('prev').disabled = state.day === state.start
    get('next').disabled = state.day === state.end
    get('total').innerHTML = rows.length + '<small>天</small>'
    get('valid').innerHTML = count + '<small>天</small>'
    get('mean').innerHTML = money(mean) + '<small>元/扎</small>'

    const current = days[state.day]
    const [, month, day] = current.date.split('-')
    set('day', Number(month) + '月' + Number(day) + '日')
    set('north', current.north === null ? '缺报' : money(current.north))
    set('south', current.south === null ? '缺报' : money(current.south))
    set('diff', money(current.diff, true))
    set('reason', current.diff === null ? '缺报 · 不计入均值' :
      current.diff > 0 ? '北市较高' : current.diff < 0 ? '南市较高' : '两市持平')

    body.replaceChildren()
    rows.forEach(({ date, north, south, diff }, offset) => {
      const i = state.start + offset
      const row = body.insertRow()
      const button = document.createElement('button')
      button.textContent = date.slice(5).replace('-', '/')
      button.setAttribute('aria-pressed', i === state.day)
      row.insertCell().append(button)
      for (const price of [north, south]) {
        const cell = row.insertCell()
        cell.textContent = price === null ? '缺报' : money(price)
        if (price === null) cell.className = 'missing'
      }
      const delta = row.insertCell()
      delta.textContent = money(diff, true)
      if (diff) delta.className = diff > 0 ? 'positive' : 'negative'
      if (i === state.day) row.className = 'selected'
      row.onclick = event => {
        select(i)
        if (event.detail === 0) body.querySelector('.selected button').focus()
      }
    })
    indexAt = drawChart(host, model)
  }

  for (const input of [get('from'), get('to')]) {
    input.min = days[0].date
    input.max = days[last].date
    input.onchange = () => {
      const i = days.findIndex(row => row.date === input.value)
      if (i < 0) return render()
      if (input.id === 'from') range(i, Math.max(i, state.end))
      else range(Math.min(i, state.start), i)
    }
    input.onblur = () => {
      if (!input.validity.valid || !input.value) render()
    }
  }

  get('prev').onclick = () => select(state.day - 1)
  get('next').onclick = () => select(state.day + 1)
  get('reset').onclick = () => range(0, last)
  bindChart(host, x => indexAt(x), range, select)
  new ResizeObserver(() => { indexAt = drawChart(host, model) }).observe(host)
  get('status').hidden = true
  document.querySelector('main').hidden = false
  render()
}

loadQuotes().then(start).catch(error => {
  set('status', '无法载入报价，请按 README 从本地 HTTP 服务打开并检查 data/quotes.json。')
  console.error(error)
})
