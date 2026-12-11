# Watchie Station website and back office

Plain HTML and JavaScript, no build step:

| File | What it is | Who uses it |
| --- | --- | --- |
| `index.html` | The shop website (Khmer and English, phone-first) | Customers |
| `admin.html` | The back office: orders, invoices, stock, purchases, buyers, settings | You and your team (username and password) |
| `data.js` | Shared data, drawings and website layout used by both pages | Both |
| `ui.js` | The shared dropdown design used on every page | Both |
| `config.js` | Your Supabase Project URL and anon key (online database). Empty = this device only. |
| `cloud.js` | Syncs the shop and back office with Supabase. |
| `supabase-setup.sql` | Paste into the Supabase SQL Editor once to create the tables, rules and photo storage. |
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

## Online database (Supabase): share products, orders and stock everywhere

Without it, data lives only in the browser of each phone. With it, every customer sees the same watches and photos, and you and your staff share orders, stock and buyers from any phone or computer. Supabase's free plan is enough for a shop this size.

**One-time setup (about 15 minutes):**

1. Go to **supabase.com**, sign up, and click **New project**. Name it `watchie-station`, choose a strong database password (keep it to yourself) and the region **Southeast Asia (Singapore)**.
2. When the project is ready, open **SQL Editor › New query**. Open `supabase-setup.sql` from this folder, change `your-email@example.com` near the bottom to your own email, paste everything into the editor and press **Run**. It should say "Success".
3. Open **Authentication › Users › Add user › Create new user**. Enter the same email and a strong password, tick **Auto Confirm User**, and create it. This is your back office login.
4. Open **Authentication › Sign In / Providers** and turn **off** "Allow new users to sign up", so strangers can't make accounts.
5. Open **Project Settings › API** (or **Data API**). Copy the **Project URL** and the **anon public** key into `config.js`:
   ```js
   window.WS_CLOUD={ url:"https://xxxx.supabase.co", anon:"eyJhbGciOi..." };
   ```
   The anon key is meant to be public. The rules from step 2 decide what it can do. Never put the `service_role` key here.
6. Upload `config.js` (and the other files) to your hosting. Open `/admin` and sign in with your **email** and password.

On your first sign-in, the products and orders already on that phone or computer are uploaded. **Sign in first from the device that has your products.** After that, every device loads the same data.

**What is protected:**

- Customers can only read the shop record: products, photos and shop settings. Cost prices, buyers, orders and purchases are never sent to the shop.
- Only emails in the `staff` table can read or change the back office data or upload photos.
- A small dot next to the page title shows sync status: green means saved online, yellow means saving, and red means offline (it retries by itself).

**Add a staff member:** Authentication › Users › Add user (their email and a password, Auto Confirm). Then run this in the SQL Editor:
`insert into public.staff (email, name, role) values ('their-email@example.com', 'Their name', 'staff');`
To remove someone, delete their row from the `staff` table (Table Editor) and their user under Authentication.

When `config.js` is empty, the site works exactly as before, on one device only, with the logins in `users.js`.

## Testing on a laptop

Open `test.html` (or tap the pink "Desktop test lab" button on the shop when it's open on a laptop). You get both phones side by side. Place an order in the shop and confirm it in the back office without logging in each time. It works best online (GitHub Pages or the Claude preview). If you double-click the file on your computer, some browsers block the two frames from sharing data.

## First login

Nobody can sign up on the website. The only way in is an account the owner gives you.

- The **owner account** is set in `users.js` (the "back end"). Username: `watchiestation`, with the password you chose (it is stored only as a hash, never written in this repository). You can change it later in Back office › Settings › Team.
- To add staff, log in as owner and go to **Settings > Team > Create a new account**. Type a name and username, tap **Generate** for a password (or type one), pick the role, then **Create account**. Send the username and password to the staff member. They choose their own password at their first login.
- Staff can't see costs, profit or settings.
- Forgot the owner password? Ask Claude for a new `users.js` (it bumps `rev`), upload it, and log in with the new temporary password.

Upload `users.js` together with the other files.

## Product photos

Open **Stock** and tap the 📷 on any watch to add photos (you can pick several at once), or open ✎ to manage them: tap ★ to make a photo the cover, × to remove it. Up to 8 photos per watch, and the shop shows them as a swipe gallery.

Photos uploaded this way are saved inside the browser data, which has a limit of about 5 MB. For many photos, put the image files in an `img/` folder in your GitHub repository and paste the file name (for example `img/w001-1.jpg`) in the photo link box instead. That keeps the data small and the shop fast.

## Payment QR

`khqr.jpg` is your ABA KHQR. It prints on POS receipts and A4 invoices. Change it in **Settings > Payment QR**.
