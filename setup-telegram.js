// npm run setup : finds your Telegram chat id, sends a test message, saves .env
import readline from 'node:readline/promises'
import { writeFileSync } from 'node:fs'

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const token = (await rl.question('Bot token from @BotFather: ')).trim()
rl.close()
const api = m => `https://api.telegram.org/bot${token}/${m}`
const get = async m => (await fetch(api(m))).json()

const me = await get('getMe').catch(() => ({}))
if (!me.ok) { console.log('Invalid token (or no internet). Copy the full token from @BotFather.'); process.exit(1) }
console.log(`\nOpen https://t.me/${me.result.username} , press START and send "hi". Waiting...`)

let chat
for (let i = 0; i < 90 && !chat; i++) {
  const u = await get('getUpdates')
  chat = (u.result || []).map(x => x.message?.chat?.id).filter(Boolean).pop()
  if (!chat) await new Promise(r => setTimeout(r, 2000))
}
if (!chat) { console.log('No message received. Run it again after sending "hi" to the bot.'); process.exit(1) }

await fetch(api('sendMessage'), {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ chat_id: chat, text: 'Royal Wear 16 DZ : le bot est prêt. Vos commandes arriveront ici.' }),
})
writeFileSync('.env', `TELEGRAM_BOT_TOKEN=${token}\nTELEGRAM_CHAT_ID=${chat}\n`)
console.log(`\nDone, test message sent and .env saved.\nNow add these 2 variables in Vercel > Settings > Environment Variables, then redeploy:\n\nTELEGRAM_BOT_TOKEN=${token}\nTELEGRAM_CHAT_ID=${chat}\n\nKeep the token private.`)
