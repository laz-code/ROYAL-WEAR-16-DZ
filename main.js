import './style.css'

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const PRICE = { 1: 6300, 2: 12000, 3: 17000 }
const COLORS = ['Bleu nuit', 'Beige', 'Bleu canard']
const SIZES = ['M', 'L', 'XL', '2XL', '3XL']
const WILAYAS = 'Adrar,Chlef,Laghouat,Oum El Bouaghi,Batna,Béjaïa,Biskra,Béchar,Blida,Bouira,Tamanrasset,Tébessa,Tlemcen,Tiaret,Tizi Ouzou,Alger,Djelfa,Jijel,Sétif,Saïda,Skikda,Sidi Bel Abbès,Annaba,Guelma,Constantine,Médéa,Mostaganem,M’Sila,Mascara,Ouargla,Oran,El Bayadh,Illizi,Bordj Bou Arréridj,Boumerdès,El Tarf,Tindouf,Tissemsilt,El Oued,Khenchela,Souk Ahras,Tipaza,Mila,Aïn Defla,Naâma,Aïn Témouchent,Ghardaïa,Relizane,El M’Ghair,El Meniaa,Ouled Djellal,Bordj Badji Mokhtar,Béni Abbès,Timimoun,Touggourt,Djanet,In Salah,In Guezzam'.split(',')
const fmt = n => n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, '\u00a0') + '\u00a0DA'

// Hero slideshow: one image every 3 seconds
const slides = $$('.slide'), dots = $$('.dot')
let cur = 0, timer
function show(n) {
  cur = n
  slides.forEach((s, k) => s.classList.toggle('on', k === n))
  dots.forEach((d, k) => d.classList.toggle('on', k === n))
}
function start() { clearInterval(timer); timer = setInterval(() => show((cur + 1) % slides.length), 3000) }
dots.forEach((d, k) => d.addEventListener('click', () => { show(k); start() }))
start()

// Order form
const form = $('#f'), rows = $('#rows'), msg = $('#msg'), go = $('#go')
let qty = 1
$('#wil').insertAdjacentHTML('beforeend', WILAYAS.map((w, k) => `<option value="${k + 1} - ${w}">${k + 1} - ${w}</option>`).join(''))

function render() {
  rows.innerHTML = Array.from({ length: qty }, (_, k) => `
    <fieldset class="piece"><legend>Article ${k + 1}</legend>
      <select name="c${k}" aria-label="Coloris article ${k + 1}">${COLORS.map(c => `<option>${c}</option>`).join('')}</select>
      <div class="sizes">${SIZES.map(s => `<label><input class="vh" type="radio" name="s${k}" value="${s}" required><span>${s}</span></label>`).join('')}</div>
    </fieldset>`).join('')
  $('#total').textContent = fmt(PRICE[qty])
  $('#sumq').textContent = qty + (qty > 1 ? ' pièces' : ' pièce')
  $$('input[name=q]').forEach(r => { r.checked = +r.value === qty })
}
function setQty(n) { qty = n; render() }
$$('input[name=q]').forEach(r => r.addEventListener('change', () => setQty(+r.value)))
$$('.pick').forEach(b => b.addEventListener('click', () => { setQty(+b.dataset.q); $('#commander').scrollIntoView() }))
render()

form.addEventListener('submit', async e => {
  e.preventDefault()
  msg.textContent = ''
  if (!form.reportValidity()) return
  const d = new FormData(form), phone = String(d.get('phone')).replace(/[\s.-]/g, '')
  if (!/^0[567]\d{8}$/.test(phone)) { msg.textContent = 'Numéro invalide : 10 chiffres, il commence par 05, 06 ou 07.'; return }
  const body = {
    name: d.get('name'), phone, wilaya: d.get('wilaya'), address: d.get('address'), qty, website: d.get('website'),
    items: Array.from({ length: qty }, (_, k) => ({ color: d.get('c' + k), size: d.get('s' + k) })),
  }
  go.disabled = true; msg.textContent = 'Envoi en cours…'
  try {
    if (window.RW_DEMO) await new Promise(r => setTimeout(r, 700))
    else if (!(await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).ok) throw 0
    form.hidden = true; $('#ok').hidden = false; $('#ok').scrollIntoView({ block: 'center' })
  } catch {
    go.disabled = false
    msg.textContent = 'Commande non envoyée. Réessayez ou écrivez-nous sur Instagram.'
  }
})

// Video: muted, plays only while visible
const v = $('video'); v.muted = true
new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause(), { threshold: .35 }).observe(v)
