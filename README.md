# Jaamun: go-live guide (GitHub Pages + GoDaddy domain)

There are **two ways** to take payments. Both run entirely from GitHub Pages.

## OPTION 1: EASY MODE (about 15 minutes, no backend)
Everything works from the three files. You only need a Razorpay account.

1. Razorpay Dashboard → Test mode → Settings → API Keys → Generate. Copy only the **Key ID** (starts `rzp_test_`). Never share or paste the Key Secret anywhere.
2. Razorpay Dashboard → Settings → Payment Capture: make sure it is **Automatic**, so payments are captured without a manual step.
3. (Optional, recommended) Get a free access key at **web3forms.com** (enter your email). Every paid order is then emailed to you with name, phone, address, items, delivery date and total.
4. (Optional) Your WhatsApp number with country code, for example `919876543210`. After paying, the customer sees a button that sends the order to your WhatsApp.
5. Open `script.js` and fill the top block:
   `RAZORPAY_KEY_ID:'rzp_test_xxx'`, `WEB3FORMS_KEY:'xxx'`, `WHATSAPP:'91xxxxxxxxxx'`.
6. Do **Part C (GitHub)** and **Part D (GoDaddy)** below. Test a payment. For live money: finish Razorpay KYC, generate a **live** Key ID, and replace the test one in `script.js`.

Where do you see orders in Easy mode? In your email, your WhatsApp, and Razorpay Dashboard → Transactions → Payments → open a payment → **Notes** (order ID, name, phone, address, PIN, delivery date and slot, items, expected total).
The `#admin` page shows a shortcut to that list.

Trade-off: in Easy mode the amount is calculated in the customer's browser and the payment is not signature-checked on a server. A technical customer could edit the page and pay less. Each email and Razorpay note lists the **expected total**, so compare it with the amount Razorpay actually received before you prepare an order. If you want full protection, use Option 2.

## OPTION 2: SECURE MODE (about 40 minutes)
Adds a free Google Apps Script backend that creates the Razorpay order with the correct price, verifies the payment signature, stores orders in a Google Sheet and powers a password-protected admin page at `/#admin`. Follow Parts A to E below, and leave the Option 1 keys empty. If `API_URL` is filled in, Secure mode is used.

GitHub Pages only hosts static files, so Option 2 is split in two:

| Part | Where it lives | Cost |
|---|---|---|
| Website: `index.html`, `style.css`, `script.js`, `images/` | GitHub Pages, on your GoDaddy domain | Free |
| Orders, Razorpay payment checks, admin data: `backend/Code.gs` | Google Apps Script + a Google Sheet | Free |

Do the parts in this order: **A (Razorpay) → B (backend) → C (GitHub) → D (GoDaddy DNS) → E (test)**. Option 1 only needs C and D.

---
## A. Razorpay keys
1. Log in to the Razorpay Dashboard and switch to **Test mode**.
2. Settings → API Keys → Generate. Copy the **Key ID** and **Key Secret**. Never put the secret in the website files.

## B. Backend (Google Apps Script)
1. Create a new Google Sheet named "Jaamun Orders".
2. Extensions → Apps Script. Delete the sample code and paste all of `backend/Code.gs`.
3. Project Settings (gear) → tick **Show "appsscript.json" manifest file**. Open it and paste `backend/appsscript.json`. This sets the time zone to Asia/Kolkata.
4. Project Settings → **Script properties** → add:
   - `RAZORPAY_KEY_ID` = your key id
   - `RAZORPAY_KEY_SECRET` = your key secret
   - `ADMIN_PASSWORD` = a long random password (you will use it to open the admin page)
   - `ADMIN_EMAIL` = (optional) an email address that gets a message for every paid order
5. Deploy → New deployment → type **Web app** → Execute as **Me** → Who has access **Anyone** → Deploy. Approve the permissions when asked.
6. Copy the **Web app URL** (ends in `/exec`).
7. Open `script.js`, find `API_URL:''` at the top and paste the URL between the quotes.
   If you ever change `Code.gs`, use Deploy → Manage deployments → Edit → **New version**.

## C. GitHub Pages
1. Create a GitHub account and a new public repository, for example `jaamun`.
2. Upload the contents of this folder: `index.html`, `style.css`, `script.js`, `images/` and `.nojekyll`. Do not upload `backend/` if you want the code private; it contains no secrets, so it is also safe to leave in.
3. Settings → Pages → Build and deployment → Source: **Deploy from a branch** → Branch `main`, folder `/ (root)` → Save.
4. Settings → Pages → **Custom domain**: enter `www.yourdomain.com` and Save. Do this BEFORE changing DNS. GitHub recommends verifying the domain first (Settings → Pages → Add a domain) to prevent takeover.

## D. GoDaddy DNS
GoDaddy → My Products → your domain → DNS. Delete GoDaddy's default parked `A @` record and any "Forwarding", then add:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `YOUR-GITHUB-USERNAME.github.io` (no repo name, no https) |

Optional IPv6 for @ (AAAA): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
Do not use wildcard (`*`) records. DNS can take up to 24 hours. When GitHub shows the green "DNS check successful", tick **Enforce HTTPS** (needed for Razorpay and location sharing).
With `www` as the custom domain, GitHub automatically redirects the bare domain to `www`.

## E. Test, then go live
1. Open your site. Skip the intro, add a sweet, check out with a PIN like 500049 and pay with a Razorpay **test** card or UPI.
2. Open `https://www.yourdomain.com/#admin`, sign in with `ADMIN_PASSWORD`. The order should appear as **Paid** with the address, a Google Maps link and the schedule.
3. Check the Google Sheet "Orders" tab: the same order should be there.
4. For real payments: complete Razorpay KYC, switch the dashboard to Live mode, generate live keys and replace the two Script properties. No website change is needed.

---
## Things to edit
- `script.js` top block (`OE_CONFIG`): products, prices, delivery fee, free-delivery limit, order cut-off hour, allowed PIN codes, contact text.
- `backend/Code.gs`: the same prices, fee and PIN list (top of file). The backend recalculates every amount itself, so a customer cannot change what they pay in the browser.
- In `index.html`, change `images/og.jpg` to the full address `https://www.yourdomain.com/images/og.jpg` so link previews work on WhatsApp.
- Replace `images/gulab-jamun.jpg` with a real photograph of your own sweets (keep the file name, or change it in `script.js`).

## Good to know
- Admin is at `/#admin` and needs the password. Wrong guesses are limited (20 per 15 minutes).
- Razorpay's activation review checks that your live site has contact details and policy pages (Privacy, Terms, Refund/Cancellation, Shipping). Add these before applying for live mode.
- Apps Script free quotas (about 20,000 external calls a day) are far above what a sweet shop needs.
- With neither `RAZORPAY_KEY_ID` nor `API_URL` the site runs in **demo mode**: no payment is taken and orders are saved only in that browser.
