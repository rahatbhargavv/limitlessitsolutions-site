# Deployment: GitHub -> Cloudflare Pages -> custom domain

## 1. Push to GitHub
Create a new repo under the `roco-190` account and push this folder (the Shelby assistant will do this once logged in as `roco-190`, or run: `git remote add origin https://github.com/roco-190/<repo>.git && git push -u origin main`).

## 2. Cloudflare Pages (free)
1. Go to dash.cloudflare.com and sign up or log in.
2. Left menu: **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
3. Authorize GitHub, choose the repo, click **Begin setup**.
4. Framework preset: **None**. Build command: `node build.mjs`. Build output directory: `dist`.
5. Environment variable: `NODE_VERSION` = `20`.
6. Click **Save and Deploy**. You get a `*.pages.dev` address to test on.

## 3. Form email (Web3Forms, free)
1. Go to web3forms.com, enter `rahat.bhargav19@outlook.com`, click **Create Access Key**.
2. The key arrives by email. Put it in `site.config.mjs` as `web3formsKey`. (It is a public key by design; it is not a secret.)
3. Rebuild, push, then submit a real test on the live site and confirm the email arrives (also check Junk).
4. Customer auto-confirmation email and file uploads are paid (Pro) Web3Forms features. Without Pro, the thank-you screen confirms on-screen only and the photo is ignored. Decide if you want to upgrade.

## 4. Custom domain
1. In the Pages project: **Custom domains** -> **Set up a custom domain** -> `triidenx.com`.
2. Easiest: move DNS to Cloudflare. Add the site in Cloudflare, copy the two nameservers it gives you, and paste them at your domain registrar. If the registrar is CIRA-accredited, this is under "Nameservers".
3. Add `www.triidenx.com` too, and set a redirect to the main address.
4. HTTPS is issued automatically (can take a few minutes up to a few hours).
5. Turn on **SSL/TLS -> Always Use HTTPS**.

## 5. After launch
Submit `https://triidenx.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## 6. Website assistant ("Ask" chat)
By default (`assistant: "qa"` in `site.config.mjs`) the chat answers instantly from `dist/assets/qa.json`, matched in
the visitor's browser by `assets/qa-engine.js`. It needs no API key, costs nothing and sends nothing anywhere.
The answers are written in `assistant/qa-source.mjs` plus generated from `content.mjs`; every answer is listed in
`docs/assistant-qa.md`. After changing them, run `node build.mjs` and `node scripts/qa-test.mjs`.

### Optional: AI mode (Claude)
Set `assistant: "ai"` to answer with Claude through `/api/chat` instead. Then:
The chat on every page sends questions to `/api/chat`, a Cloudflare Pages Function (`functions/api/chat.js`).
It answers only from the site's own content (built into `assistant/knowledge.generated.mjs` by `node build.mjs`),
never gives prices, dates or warranty lengths, and points people to the free quote or the phone.

1. Create an API key at console.anthropic.com (Settings -> API keys). Add a payment method and set a
   monthly **spend limit** (Settings -> Limits) so costs can never run away.
2. In the Cloudflare Pages project: **Settings -> Variables and Secrets -> Add** -> type **Secret**,
   name `ANTHROPIC_API_KEY`, paste the key. Add it for **Production** (and Preview if you test there). Redeploy.
3. Protect it from abuse: Cloudflare dashboard -> your domain -> **Security -> WAF -> Rate limiting rules** ->
   create a rule for URI path equals `/api/chat`, e.g. 10 requests per minute per IP, action Block.
4. Test on the live site: open "Ask a question", ask "Do you install mesh Wi-Fi?" and "How much does it cost?"
   (it should explain the free written quote, not give a price).

Model: Claude Opus 5.5 (`claude-opus-5-5`) at low effort, set in `assistant/handler.mjs`. Each answer costs
roughly a cent or two; the site's knowledge is cached between questions to keep it cheap.
To hide the assistant, set `assistant: false` in `site.config.mjs` and rebuild.

Local testing: `ANTHROPIC_API_KEY=... npm run dev`, then open http://localhost:3000. Without a key the chat
shows "unavailable right now" and the rest of the site works normally.
