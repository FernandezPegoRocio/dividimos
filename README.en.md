# Dividimos

[Español](README.md) · **English**

An app to split money with friends from your phone. No account and nothing to install: one person makes the bill, and the others get a WhatsApp message with how much to pay and the alias to send the money to.

Made at ISFT N°151 (Mar del Plata, Argentina) for the Merry Shipmas hackathon, December 2026.

## What it does

It has three modes, for the times when people always argue about who owes what.

- **Pay the same.** One total split between everyone, with an optional tip. For a barbecue, pizza or gas.
- **Pay for what you ate.** For the bar bill. Take a photo of the receipt and the app loads the items. Each person says what they ordered ("one beer and the shared fries") and the app splits it. Shared items are split only between the people who shared them.
- **Buy a gift together.** It shows how much each person pays, rounded up to $100, and how much money is left over.

In all three modes the app writes the WhatsApp messages (one for the group, one for each person, and a reminder for the people who did not pay yet), keeps track of who already paid, and saves everything on the phone, so nothing is lost if you close the page.

The app starts in Spanish; tap **English** at the top right and everything switches to English (screens, WhatsApp messages and errors), saved on the phone. Amounts stay in Argentine pesos, in the usual format.

## How to use it

Open the app link on your phone and pick a mode. That's all.

To try it on your computer without publishing anything, download this project and double-click `index.html`. Everything works except reading the receipt with AI, which needs the server (see below). Without the server, the app offers "Leerlo desde el celular" ("read it on the phone"), which reads the photo on the same phone, or you can type the items by hand.

## Publish it for free on GitHub Pages

This gives you a link that anyone can open.

1. Create a public repository on GitHub and upload all the files in this folder.
2. In the repository, go to **Settings** → **Pages**.
3. In **Branch**, choose `main` and `/ (root)`, then click **Save**.
4. Wait one or two minutes. The app will be at `https://YOUR-USER.github.io/REPOSITORY-NAME/`.

Everything works except reading the receipt with AI.

## Add AI receipt reading (optional)

The AI reads the receipt photo in a few seconds. For this you need the server in the `src/backend` folder, because the AI key cannot go in the page: anyone could see it.

**What you need**
- Node.js 22 or newer.
- An AI key. Either one works, or both together:
  - **NVIDIA**, free and no credit card, at build.nvidia.com.
  - **OpenAI**, paid per use, at platform.openai.com.

If you add both, the app uses OpenAI first and, if it fails, tries NVIDIA by itself.

**Try it on your computer**
1. Copy the file `.env.example` and rename the copy to `.env`. It must stay in this same folder, next to `package.json`.
2. Open `.env` with Notepad and paste your key after `NVIDIA_API_KEY=` or after `OPENAI_API_KEY=`.
3. Open a terminal in this folder and run:

```powershell
npm start
```

4. Double-click `index.html`. The app connects to the server on your computer by itself.

You don't need `npm install`: the project has no outside libraries.

**Publish the server on Render (free)**
1. On render.com, create a **Web Service** from your GitHub repository.
2. Set the start command to `npm start`.
3. In **Environment**, add your keys (`NVIDIA_API_KEY` or `OPENAI_API_KEY`), and in `ORIGEN_PERMITIDO` add your GitHub Pages address, for example `https://your-user.github.io`.
4. Render gives you an address, for example `https://something.onrender.com`. Put it in the first line of `src/frontend/servicios/ClienteRpc.js`, in `SERVIDOR_PUBLICADO`, and upload that file to GitHub again.

On the free plan, Render turns the server off when nobody uses it. The first reading of the day can take up to one minute; after that it is fast.

## Be careful

- **Never upload the `.env` file or paste your keys in the code.** The `.gitignore` already leaves `.env` out. On Render, keys go in **Environment**.
- The server saves nothing: no photos, no names, no amounts.
- The app does not move money. It only writes the messages with the alias; each person pays from their own bank or wallet.
- Each bill is saved only on the phone of the person who made it.
- The page has the Merry Shipmas visit counter. It only counts visits with a random number: it does not send names, amounts or photos.

## What is in this folder

- `index.html`: opens the app.
- `src/frontend/`: the app (page, styles and code).
- `src/backend/`: the server that reads receipts with AI.
- `testing/`: the automatic tests.
- `diagramas/`: the UML diagrams, to open with draw.io.
- `COMO-PROBAR.md`: a guide to test the app screen by screen (in Spanish).
- `.env.example`: a sample of the keys file, with no real keys.

## Common problems

- **"No me pude conectar con el servidor" ("I could not connect to the server").** The server is off, or `SERVIDOR_PUBLICADO` is not your server's address. The app still lets you read on the phone or type by hand.
- **The server starts but says a key is missing.** The `.env` file is not next to `package.json`, or the key was pasted wrong (no spaces or quotes).
- **"Leerlo desde el celular" takes a long time.** The first time it downloads about 30 MB. Better to use Wi-Fi.

## License

GPL-3.0.
