const PRICE = { 1: 6300, 2: 12000, 3: 17000 }
const s = (v, n = 120) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  const b = req.body || {}
  if (b.website) return res.status(200).json({ ok: true }) // honeypot
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env
  if (!token || !chat) return res.status(500).json({ error: 'not configured' })

  const qty = Number(b.qty), phone = s(b.phone, 20)
  const items = Array.isArray(b.items) ? b.items.slice(0, 3) : []
  if (!PRICE[qty] || items.length !== qty || !/^0[567]\d{8}$/.test(phone) || !s(b.name) || !s(b.address) || !s(b.wilaya))
    return res.status(400).json({ error: 'invalid' })

  const text = [
    'Nouvelle commande - Royal Wear 16 DZ',
    `Client : ${s(b.name)}`, `Tel : ${phone}`, `Wilaya : ${s(b.wilaya)}`, `Adresse : ${s(b.address, 250)}`,
    ...items.map((i, k) => `Article ${k + 1} : ${s(i.color, 30)} / ${s(i.size, 5)}`),
    `Total : ${PRICE[qty]} DA (${qty} piece${qty > 1 ? 's' : ''})`,
  ].join('\n')

  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text }),
  })
  return r.ok ? res.status(200).json({ ok: true }) : res.status(502).json({ error: 'telegram' })
}
