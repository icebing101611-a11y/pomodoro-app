const MODES = {
  work:        { seconds: 25 * 60, label: '专注时间', bg: '#c0392b', active: '#a93226' },
  short_break: { seconds:  5 * 60, label: '短休息',  bg: '#27ae60', active: '#1e8449' },
  long_break:  { seconds: 15 * 60, label: '长休息',  bg: '#2980b9', active: '#1f618d' },
}

const LONG_BREAK_EVERY = 4

let mode = 'work'
let remaining = MODES.work.seconds
let running = false
let timerId = null
let pomodorosDone = 0

const timerEl   = document.getElementById('timer')
const labelEl   = document.getElementById('modeLabel')
const dotsEl    = document.getElementById('dots')
const countEl   = document.getElementById('count')
const startBtn  = document.getElementById('startBtn')
const resetBtn  = document.getElementById('resetBtn')
const tabs      = document.querySelectorAll('.tab')

function fmt(s) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
}

function render() {
  timerEl.textContent = fmt(remaining)
  labelEl.textContent = MODES[mode].label
  startBtn.textContent = running ? '暂停' : '开始'
  document.title = `${fmt(remaining)} · 番茄钟`

  const filled = pomodorosDone % LONG_BREAK_EVERY || (pomodorosDone > 0 ? LONG_BREAK_EVERY : 0)
  dotsEl.textContent = '🍅'.repeat(pomodorosDone > 0 ? filled : 0)
  countEl.textContent = pomodorosDone > 0 ? `今日已完成 ${pomodorosDone} 个番茄` : ''

  const cfg = MODES[mode]
  document.documentElement.style.setProperty('--bg', cfg.bg)
  document.documentElement.style.setProperty('--btn-bg', cfg.active)
  startBtn.style.color = cfg.bg

  tabs.forEach(t => {
    t.classList.toggle('active', t.dataset.mode === mode)
  })
}

function tick() {
  if (!running) return
  remaining--
  render()
  if (remaining <= 0) {
    onDone()
  } else {
    timerId = setTimeout(tick, 1000)
  }
}

function onDone() {
  running = false
  clearTimeout(timerId)

  if (mode === 'work') {
    pomodorosDone++
    window.electronAPI?.notify('专注结束 🍅', `第 ${pomodorosDone} 个番茄完成，该休息了！`)
    switchMode(pomodorosDone % LONG_BREAK_EVERY === 0 ? 'long_break' : 'short_break')
  } else {
    window.electronAPI?.notify('休息结束 💪', '准备好了吗？开始下一个番茄！')
    switchMode('work')
  }
}

function switchMode(m) {
  mode = m
  remaining = MODES[m].seconds
  running = false
  clearTimeout(timerId)
  render()
}

function toggle() {
  running = !running
  if (running) {
    timerId = setTimeout(tick, 1000)
  } else {
    clearTimeout(timerId)
  }
  render()
}

function reset() {
  running = false
  clearTimeout(timerId)
  remaining = MODES[mode].seconds
  render()
}

startBtn.addEventListener('click', toggle)
resetBtn.addEventListener('click', reset)
tabs.forEach(t => t.addEventListener('click', () => switchMode(t.dataset.mode)))

render()
