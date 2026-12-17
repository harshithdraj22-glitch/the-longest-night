const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const setIcon = (b, id, name) => {
  b.querySelector('use').setAttribute('href', '#' + id)
  b.setAttribute('aria-label', name)
  b.title = name
}
// One timeline drives both edits, the storyboard and the seek markers.
const scenes = [
  [
    0,
    'Your turn, Papa',
    'Tara closes her father’s eyes. As soon as her hand slips away, they open again.',
  ],
  [
    3.5,
    'Too late to call',
    'They arrive at 2 AM. Check-in ends at 11 PM. Arjun hesitates over the call button.',
  ],
  [
    7.5,
    'The longest night',
    'He turns, gathers the pillow and stares at the ceiling again. Tara sleeps through it all.',
  ],
  [
    13,
    'The rewind',
    'Dawn recedes. The clock runs back to 11:48 PM and the phone returns to his hand.',
  ],
  [
    15,
    'The answer',
    'A scroll reveals the 24/7 WhatsApp assistant. A late arrival? Just ring the bell.',
  ],
  [20.5, 'A little lighter', 'Arjun lets out a breath. He pulls the quilt up to Tara’s shoulder.'],
  [23, 'His turn', 'We return to his eyes. They close, and this time they stay closed.'],
  [
    25.5,
    'A night’s sleep',
    'The star on Tara’s sleeve returns with a promise of help, day and night.',
  ],
]
const two = (n) => String(n).padStart(2, '0'),
  stamp = (t) => '00:' + two(Math.floor(t)),
  detail = (t) => stamp(t) + (t % 1 ? '.5' : '')
scenes.forEach(([start, title, copy], i) => {
  const n = two(i + 1),
    end = scenes[i + 1]?.[0] ?? 30
  const button = document.createElement('button')
  button.className = 'scene'
  button.dataset.start = start
  button.setAttribute('aria-label', 'Play from ' + title + ', ' + start + ' seconds')
  button.innerHTML = `
    <span class="sceneImg">
      <img src="media/${n}.webp" alt="" loading="lazy">
      <span class="play"><svg><use href="#play"/></svg></span>
    </span>
    <span class="timecode">
      <span>FRAME ${n}</span>
      <span>${detail(start)} – ${detail(end)}</span>
    </span>
    <span class="name">${title}</span>
    <span class="caption">${copy}</span>
  `
  $('#scenes').append(button)
})
const header = $('header'),
  menu = $('#navBtn')
function expandMenu(open) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  setIcon(menu, open ? 'close' : 'menu', open ? 'Close navigation' : 'Open navigation')
}
menu.onclick = () => expandMenu(!header.classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) expandMenu(false)
})
window.matchMedia('(max-width:850px)').addEventListener('change', () => expandMenu(false))
function mark() {
  header.classList.toggle('solid', scrollY > 25)
  let id = all('main>section')
    .filter((e) => e.getBoundingClientRect().top < innerHeight * 0.28)
    .pop()?.id
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 5) id = 'process'
  all('nav a').forEach((a) => {
    if (a.hash === '#' + id) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
addEventListener('scroll', mark, { passive: true })
addEventListener('resize', mark)
mark()
for (const study of all('.study,.cast')) {
  const imgs = [...study.querySelectorAll('img')],
    buttons = [...study.querySelectorAll('.pick button')]
  const show = (i) => {
    imgs.forEach((im, j) => {
      im.classList.toggle('active', i === j)
      im.setAttribute('aria-hidden', i !== j)
    })
    buttons.forEach((btn, j) => btn.setAttribute('aria-pressed', j === i))
  }
  buttons.forEach((b, i) => (b.onclick = () => show(i)))
  show(0)
  if (study.classList.contains('prod'))
    all('details').forEach(
      (d, i) =>
        (d.ontoggle = () => {
          if (d.open) {
            all('details').forEach((k) => {
              if (k !== d) k.open = false
            })
            show(i)
          }
        }),
    )
}
const ref = $('#sheet')
$('.sheet').onclick = () => {
  const im = $('.sheet img.active')
  ref.querySelector('img').src = im.src
  ref.querySelector('img').alt = im.alt
  ref.showModal()
}
ref.onclick = (e) => {
  if (e.target === ref) ref.close()
}
const modal = $('#viewer'),
  v = $('video'),
  seek = $('#seek'),
  play = $('[data-toggle]'),
  full = $('#full'),
  format = all('.format button'),
  center = $('.centerPlay'),
  hero = $('.posterSeek input')
const screenBox = $('.screen')
let idle,
  portrait = false,
  muted = false,
  initialTime = null
const chapterAt = (t) => scenes.reduce((index, scene, i) => (scene[0] <= t ? i : index), 0)

function awake() {
  modal.classList.remove('idle')
  clearTimeout(idle)
  if (!v.paused && modal.open)
    idle = setTimeout(() => {
      if (
        !v.paused &&
        !seek.matches(':active') &&
        !modal.querySelector('button:focus-visible,input:focus-visible')
      )
        modal.classList.add('idle')
    }, 1900)
}
function state() {
  const go = !v.paused && !v.ended
  modal.classList.toggle('running', go)
  setIcon(
    play,
    go ? 'pause' : v.ended ? 'again' : 'play',
    go ? 'Pause' : v.ended ? 'Replay' : 'Play',
  )
  center.hidden = !v.ended
  setIcon(center, 'again', 'Replay film')
  awake()
}
function refresh(t) {
  t = Math.min(t, 30)
  $('#elapsed').textContent = stamp(t)
  if (!seek.matches(':active')) seek.value = t
  seek.parentElement.style.setProperty('--val', (t / 30) * 100 + '%')
  seek.setAttribute('aria-valuetext', Math.floor(t) + ' seconds of 30')
  const i = chapterAt(t)
  if (i >= 0) $('.chapter').textContent = two(i + 1) + '   /   ' + scenes[i][1]
}
function failure() {
  $('#fail').hidden = false
  modal.classList.add('error')
}
function run() {
  v.play().catch((e) => {
    if (e.name === 'NotAllowedError') {
      state()
    } else if (e.name !== 'AbortError') failure()
  })
}
function choose(tall, time, auto) {
  const change = tall !== portrait || v.error
  portrait = tall
  format.forEach((btn, i) => btn.setAttribute('aria-pressed', Boolean(i) === portrait))
  $('#fail').hidden = true
  modal.classList.remove('error')
  // Keep the same frame when changing format, even if the new file needs to buffer.
  initialTime = change || !v.readyState ? time : null
  if (change) {
    v.src = portrait ? 'media/vertical.mp4' : 'media/film.mp4'
    $('#fail a').href = v.src
    v.preload = 'auto'
    v.load()
  }
  v.currentTime = time
  v.muted = muted
  refresh(time)
  if (auto) run()
  else {
    v.pause()
    state()
  }
  awake()
}
v.onloadedmetadata = () => {
  if (initialTime !== null && Math.abs(v.currentTime - initialTime) > 0.05)
    v.currentTime = initialTime
  initialTime = null
}
const canExpand =
  (document.fullscreenEnabled && screenBox.requestFullscreen) || v.webkitEnterFullscreen
if (!canExpand) {
  full.hidden = true
  $('.expandKey').hidden = true
}
function nativeFullscreen() {
  if (!v.webkitEnterFullscreen) return
  try {
    v.webkitEnterFullscreen()
  } catch {
    /* The inline player still fills the viewport. */
  }
}
function fullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {})
    return
  }
  // A dialog cannot enter fullscreen itself. Expand the container with its controls.
  if (document.fullscreenEnabled && screenBox.requestFullscreen) {
    screenBox.requestFullscreen().catch(nativeFullscreen)
  } else nativeFullscreen()
}
function launch(t = 0, tall = false, f = false) {
  if (!modal.open) {
    modal.showModal()
    v.focus({ preventScroll: true })
  }
  choose(tall, t, true)
  if (f) fullscreen()
}
function toggle() {
  if (v.paused || v.ended) {
    if (v.ended) v.currentTime = 0
    run()
  } else {
    v.pause()
  }
}
function syncSound() {
  muted = v.muted
  all('[data-audio]').forEach((b) =>
    setIcon(b, muted ? 'muted' : 'sound', muted ? 'Unmute film' : 'Mute film'),
  )
}
all('[data-audio]').forEach(
  (b) =>
    (b.onclick = () => {
      v.muted = !v.muted
      syncSound()
      awake()
    }),
)
all('[data-start]').forEach(
  (b) =>
    (b.onclick = () => {
      if (b.hasAttribute('data-listen')) muted = false
      launch(+b.dataset.start, b.hasAttribute('data-portrait'), b.hasAttribute('data-full'))
    }),
)
all('[data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()))
modal.onclose = () => {
  if (modal.open) return
  v.pause()
  initialTime = null
  if (document.fullscreenElement === screenBox) document.exitFullscreen().catch(() => {})
  clearTimeout(idle)
  hero.value = 0
  hero.parentElement.style.setProperty('--val', '0%')
  $('.startTime').textContent = '00:00'
}
format.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (portrait !== !!i) choose(!!i, v.ended ? 0 : (initialTime ?? v.currentTime), !v.paused)
    }),
)
v.onplay = v.onpause = v.onended = state
v.ontimeupdate = () => refresh(initialTime ?? v.currentTime)
v.onseeked = state
v.onvolumechange = syncSound
v.onerror = failure
syncSound()
v.onclick = () => {
  if (modal.classList.contains('idle') && matchMedia('(pointer:coarse)').matches) {
    awake()
    return
  }
  toggle()
}
play.onclick = center.onclick = toggle
modal.onpointermove = awake
modal.onfocusin = awake
modal.addEventListener(
  'touchstart',
  (e) => {
    if (e.target !== v) awake()
  },
  { passive: true },
)
full.onclick = fullscreen
document.addEventListener('fullscreenchange', () =>
  setIcon(
    full,
    document.fullscreenElement ? 'shrink' : 'expand',
    document.fullscreenElement ? 'Exit full screen' : 'Full screen',
  ),
)
all('.progress').forEach((el) => {
  const input = el.querySelector('input')
  scenes.slice(1).forEach(([t]) => {
    const tick = document.createElement('i')
    tick.className = 'tick'
    tick.style.left = (t / 30) * 100 + '%'
    el.querySelector('.track').append(tick)
  })
  el.onpointermove = (e) => {
    const r = el.getBoundingClientRect(),
      p = Math.min(1, Math.max(0, (e.clientX - r.x) / r.width))
    el.style.setProperty('--pct', 'clamp(26px,' + p * 100 + '%,100% - 26px)')
    el.querySelector('.hint').textContent = stamp(p * 30)
  }
  input.oninput = () => {
    const t = +input.value
    el.style.setProperty('--val', (t / 30) * 100 + '%')
    if (input === seek) {
      initialTime = v.readyState ? null : t
      v.currentTime = t
      refresh(t)
      awake()
    } else $('.startTime').textContent = stamp(t)
  }
})
// Keyboard users can position the playhead before starting playback.
let adjusting = false
hero.onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    adjusting = false
    launch(Math.min(29.5, +hero.value))
  } else if (
    [
      'ArrowLeft',
      'ArrowRight',
      'Home',
      'End',
      'ArrowUp',
      'ArrowDown',
      'PageUp',
      'PageDown',
    ].includes(e.key)
  )
    adjusting = true
}
hero.onpointerdown = () => {
  adjusting = false
}
hero.onchange = () => {
  if (!adjusting) launch(Math.min(29.5, +hero.value))
}
hero.setAttribute('aria-label', 'Play from time. Use arrows to select, then press Enter.')

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    expandMenu(false)
    menu.focus()
  }
  if (e.target === hero || !modal.open || e.altKey || e.ctrlKey || e.metaKey) return
  awake()
  if ((e.key === ' ' && !(e.target instanceof HTMLButtonElement)) || e.key === 'k') {
    e.preventDefault()
    toggle()
  }
  if (e.key === 'm' && !e.repeat) v.muted = !v.muted
  if (e.key === 'f' && !full.hidden && !e.repeat) fullscreen()
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    v.currentTime = Math.max(0, Math.min(30, v.currentTime + (e.key === 'ArrowLeft' ? -3 : 3)))
  }
})
