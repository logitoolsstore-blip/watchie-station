# Watchie Station website and back office

Plain HTML and JavaScript, no build step:

| File | What it is | Who uses it |
| --- | --- | --- |
| `index.html` | The shop website (Khmer and English, phone-first) | Customers |
| `admin.html` | The back office: orders, invoices, stock, purchases, buyers, settings | You and your team (username and password) |
| `data.js` | Shared data, drawings and website layout used by both pages | Both |
| `ui.js` | The shared dropdown design used on every page | Both |
| `users.js` | The owner login (password stored only as a hash). Nobody can sign up | Back office |
| `logo.svg`, `favicon.png`, `icon-180.png` | Your logo and phone/home-screen icons | Both |
| `khqr.jpg` | Your ABA KHQR payment image | Back office receipts |
| `test.html` | Desktop test lab: shop and back office side by side in phone frames, with phone size, language, skip-login and reset buttons | You, on a laptop |

Customers open `yourname.github.io/watchie-station/`. Your team opens `.../admin.html`, or taps **Staff login** at the bottom of the shop.

## Put it online with GitHub Pages (free)

1. Create a GitHub account, then a new repository named `watchie-station` (Public).
2. Click **Add file > Upload files**, drag in `index.html`, `admin.html`, `data.js`, `ui.js`, `users.js`, `logo.svg`, `favicon.png`, `icon-180.png`, `khqr.jpg`, `test.html` and this `README.md`, then click **Commit changes**.
3. Go to **Settings > Pages**. Under **Branch**, pick `main` and `/ (root)`, then **Save**.
4. After 1 to 2 minutes your site is live at `https://YOUR-USERNAME.github.io/watchie-station/`.
5. Optional: buy a domain (about $10 to $15 a year) and add it under **Settings > Pages > Custom domain**.

To change the design later, edit the file on GitHub (pencil icon) and commit. The site updates in about a minute.

## Or push with git (Terminal)

From inside this folder:

```
git init
git add .
git commit -m "Watchie Station website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/watchie-station.git
git push -u origin main
```

Then turn on Pages as in step 3 above. Next time, after changing files: `git add . && git commit -m "Update" && git push`.

The preview login (`demo`) only works on the Claude preview and on your own computer. On your GitHub site it is switched off automatically, so only the owner account and the staff you create can log in.

## Important: demo mode vs. real shared data

Right now the pages save data **in the browser of the phone you use** (localStorage). That means:

- Orders a customer places on their own phone do **not** reach your phone yet. They still message you on Telegram, which is how you'd confirm them anyway.
- Your team members each see their own copy of the data.
- The login uses a username and a strong password (at least 8 characters, letters and numbers). Passwords are stored only as salted hashes, and 5 wrong tries lock the login for 1 minute. This keeps casual visitors out, but the data still sits in the browser, so it is not full security until you connect Supabase.

GitHub Pages only hosts files; it has no database. To share data between customers, you and your team, connect a free **Supabase** project (database plus real login). This is the next step:

1. Create a free project at supabase.com.
2. Create tables `products`, `addons`, `customers`, `orders`, `purchases`, `settings`, and turn on Row Level Security. The public can read products, add-ons and settings, and insert orders with status `wait`. Only signed-in team members can read or change everything else.
3. Create a user for each team member under **Authentication** (email and password), and replace the login screen with Supabase sign-in.
4. In `data.js`, replace `load()` and `save()` with Supabase calls. Both pages already read and write only through `WS.load()` and `WS.save()`, so nothing else has to change.
5. Product photos go to Supabase Storage instead of being saved inside the data.

The builder prompt in the Watchie Station plan describes this setup. You can paste it into Claude or Lovable, together with these three files.

## Testing on a laptop

Open `test.html` (or tap the pink "Desktop test lab" button on the shop when it's open on a laptop). You get both phones side by side. Place an order in the shop and confirm it in the back office without logging in each time. It works best online (GitHub Pages or the Claude preview). If you double-click the file on your computer, some browsers block the two frames from sharing data.

## First login

Nobody can sign up on the website. The only way in is an account the owner gives you.

- The **owner account** is set in `users.js` (the "back end"). Username: `kokmeng`. It starts with a temporary password (given to you privately in the Claude chat, never written in this repository). On the first login the back office makes you choose your own strong password, and the temporary one stops working.
- To add staff, log in as owner and go to **Settings > Team > Create a new account**. Type a name and username, tap **Generate** for a password (or type one), pick the role, then **Create account**. Send the username and password to the staff member. They choose their own password at their first login.
- Staff can't see costs, profit or settings.
- Forgot the owner password? Ask Claude for a new `users.js` (it bumps `rev`), upload it, and log in with the new temporary password.

Upload `users.js` together with the other files.

## Product photos

Open **Stock** and tap the 📷 on any watch to add photos (you can pick several at once), or open ✎ to manage them: tap ★ to make a photo the cover, × to remove it. Up to 8 photos per watch, and the shop shows them as a swipe gallery.

Photos uploaded this way are saved inside the browser data, which has a limit of about 5 MB. For many photos, put the image files in an `img/` folder in your GitHub repository and paste the file name (for example `img/w001-1.jpg`) in the photo link box instead. That keeps the data small and the shop fast.

## Payment QR

`khqr.jpg` is your ABA KHQR. It prints on POS receipts and A4 invoices. Change it in **Settings > Payment QR**.
