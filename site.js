const root = document.documentElement
const systemTheme = matchMedia('(prefers-color-scheme: dark)')
const switches = document.querySelectorAll('[data-mode]')
const previews = document.querySelectorAll('[data-screen]')
const dialog = document.querySelector('dialog')
const full = dialog.querySelector('img')
let chosen = root.dataset.theme || 'system'
const language = document.getElementById('language')
const translations = []
function translate(element, english, attribute) {
  const persian = attribute ? element.getAttribute(attribute) : element.textContent
  translations.push(en => {
    const value = en ? english : persian
    if (attribute) element.setAttribute(attribute, value)
    else element.textContent = value
  })
}
document.querySelectorAll('[data-en]').forEach(el => translate(el, el.dataset.en))
translate(document.querySelector('title'), 'Kahroba VPN | Download for Android and Windows')
translate(document.querySelector('meta[name=description]'), 'Download Kahroba VPN for Android and Windows. Free, ad-free and no account required.', 'content')
for (const [selector, text] of Object.entries({
  '.brand':'Kahroba VPN', 'nav':'Tools', '#language':'Language', '.themes':'Theme',
  '.laptop':'Enlarge Windows preview', '.phone':'Enlarge Android preview',
  '.apk':'Download for Android', '.exe':'Download for Windows',
  'dialog':'App preview', 'dialog button':'Close', '#versions button':'Close'
})) {
  const el = document.querySelector(selector)
  if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label',el.querySelector('b').textContent)
  translate(el, text, 'aria-label')
}
for (const button of switches) {
  const text = {light:'Light theme',dark:'Dark theme',system:'Use system theme'}[button.dataset.mode]
  translate(button, text, 'title')
  translate(button, text, 'aria-label')
}
translate(document.querySelector('.laptop img'), 'Kahroba VPN on Windows', 'alt')
translate(document.querySelector('.phone img'), 'Kahroba VPN on Android', 'alt')
function applyLanguage(lang) {
  const english = lang === 'en'
  root.lang = language.value = english ? 'en' : 'fa'
  root.dir = english ? 'ltr' : 'rtl'
  language.parentElement.querySelector('span').textContent = root.lang.toUpperCase()
  translations.forEach(update => update(english))
  applyTheme()
}
language.addEventListener('change', () => {
  applyLanguage(language.value)
  try { localStorage.setItem('kahroba-language', root.lang) } catch {}
})
function applyTheme() {
  const tone = chosen === 'system' ? (systemTheme.matches ? 'dark' : 'light') : chosen
  root.dataset.tone = tone
  for (const button of switches) button.setAttribute('aria-pressed', String(button.dataset.mode === chosen))
  for (const button of previews) {
    const screen = button.querySelector('img')
    const lang = root.lang === 'en' ? '-en' : ''
    screen.src = 'assets/' + button.dataset.screen + lang + '-' + tone + '.png'
    if (dialog.open && full.alt === screen.alt) full.src = screen.src
  }
}
systemTheme.addEventListener('change', applyTheme)
switches.forEach(button => button.addEventListener('click', () => {
  chosen = button.dataset.mode
  try { localStorage.setItem('kahroba-theme', chosen) } catch {}
  applyTheme()
}))
applyLanguage(root.lang)
previews.forEach(button => button.addEventListener('click', () => {
  const screen = button.querySelector('img')
  full.src = screen.src
  full.alt = screen.alt
  dialog.showModal()
}))
dialog.addEventListener('click', e => {
  if (e.target !== full) dialog.close()
})
const versions = document.getElementById('versions')
const builds = {
  android: [
    ['APK · ARM64', 'Kahroba-Android-1.0.0-arm64.apk'],
    ['APK · ARMv7', 'Kahroba-Android-1.0.0-armv7.apk']
  ],
  windows: [
    ['EXE · x64', 'Kahroba-Setup-1.0.0.exe'],
    ['EXE · x86', 'Kahroba-Setup-1.0.0-x86.exe']
  ]
}
document.querySelectorAll('[data-platform]').forEach(button => {
  button.addEventListener('click', () => {
    const os = button.dataset.platform
    const en = root.lang === 'en'
    const notes = os === 'android'
      ? (en
        ? ['64-bit: for most phones', '32-bit: for old and low-end phones']
        : ['64 بیتی: برای اکثر گوشی‌ها', '32 بیتی: برای گوشی‌های ضعیف و قدیمی'])
      : []

    versions.querySelector('h3').textContent = button.getAttribute('aria-label')
    versions.querySelectorAll('a').forEach((link, i) => {
      const [label, file] = builds[os][i]
      link.href = 'https://github.com/KahrobaVPN/KahrobaVPN.github.io/releases/latest/download/' + file

      const small = link.querySelector('small')
      small.style.whiteSpace = 'pre-line'
      small.textContent = notes[i] ? label + '\n' + notes[i] : label
    })
    versions.querySelector('.compatibility').textContent = ''
    versions.showModal()
  })
})
versions.addEventListener('click', e => {
  if (e.target === versions || e.target.closest('button, a')) versions.close()
})
createGlobe(document.getElementById('world'))
const reveal = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  entry.target.classList.add('reveal')
  reveal.disconnect()
}, {threshold: .14})
reveal.observe(document.querySelector('.showcase'))
