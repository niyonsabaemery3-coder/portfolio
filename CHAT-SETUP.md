# Chat ya realtime (Firebase) — uko bayishyiraho

## 1. Kora Firebase project
1. https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable**.
3. **Build → Realtime Database → Create database** (hitamo location, utangirire "locked mode").
4. Muri Realtime Database → tab **Rules** → kopa ibiri muri `firebase-rules.json` → **Publish**.

## 2. Ibisubizo bya ENV
| Variable | Aho uyikura |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Project settings (⚙️) → General → Your apps → **Add app → Web (</>)** → `apiKey` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Project settings → General → **Project ID** |
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | Realtime Database → Data tab → URL hejuru (`https://xxx-default-rtdb.firebaseio.com`) |
| `FIREBASE_SERVICE_ACCOUNT` | Project settings → **Service accounts → Generate new private key** → fungura JSON, kopa **ibirimo byose**, ubishyire kuri **umurongo umwe** |

`FIREBASE_SERVICE_ACCOUNT` ni ibanga: ntukayishyire kuri GitHub, ntukayite NEXT_PUBLIC.
Ushobora kuyihindura umurongo umwe: `node -e "console.log(JSON.stringify(require('./key.json')))"`

## 3. Shyira ENV
- Local: `.env.local` mu mizi ya project.
- Vercel: Project → Settings → Environment Variables → **Redeploy**.
- Authentication → Settings → **Authorized domains**: ongeramo domain yawe.

## 4. Gerageza
1. Fungura website → 💬 → andika izina → ohereza.
2. Fungura `/admin` → **Messages** → uzabona conversation ako kanya.
