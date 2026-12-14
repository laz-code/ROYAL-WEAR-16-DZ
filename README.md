# Royal Wear 16 DZ
One-page store. `npm install` then `npm run dev` (http://localhost:5173).

## Receive orders (Telegram)
1. Telegram > @BotFather > `/newbot` > copy the token.
2. Run `npm run setup`, paste the token, open your bot and press START.
3. Add the two printed variables in Vercel > Settings > Environment Variables, then redeploy.

## Deploy
Push to GitHub, then Vercel → Add New → Project → import the repo (Vite is auto-detected).
