# Make the contact form work (and keep spam out)

Right now the form opens the visitor's own mail app (a `mailto:` fallback). That is not a real form: it fails for anyone without a mail app set up, and your address stays exposed. GitHub Pages can't receive form posts, so the form is wired to **Web3Forms**, a free service that emails you each message. Their free plan allows 250 messages a month.

## 1. Get your access key (2 minutes)
1. Go to https://web3forms.com and enter the email address that should receive messages.
2. They email you an **access key**. Copy it.
   The key is not a secret. It only works as a nickname for your inbox, so it is safe in a public repo.

## 2. Put the key in the site
1. Open `index.html` and find the line that starts with `<form id="form"`.
2. At the end of it, fill in the empty attribute: `data-web3forms-key="PASTE-YOUR-KEY-HERE"`
3. Commit and push. Wait about a minute, hard refresh (Ctrl+Shift+R), and send yourself a test message.
4. Check your spam folder for the first message and mark it "not spam".

With a key present the form sends in the background and shows "Thank you!" on the page. With no key it keeps using the mail-app fallback.

## 3. Turn on spam protection
Protection works in layers; you get the first two automatically:
- **Server-side spam check.** Web3Forms checks every submission, on every plan.
- **Hidden honeypot field.** The form has an invisible `botcheck` checkbox. Bots tick it, people never see it, and the site drops those messages.
- **"I am human" captcha (hCaptcha). You must switch this on.**
  1. Sign in at https://app.web3forms.com and open your form.
  2. In its settings, choose **hCaptcha** as the spam blocking option.
  3. The site already adds the captcha box once a key is set (it loads when someone clicks into the form, so page speed is unaffected). The form refuses to send until it is ticked.

hCaptcha puzzles can feel hard for some visitors, and Web3Forms says so itself. Google reCAPTCHA and Cloudflare Turnstile are alternatives, but they are on the paid plan.

## 4. Extra tips
- Your email address is written in plain text in the hero (`mailto:`), where scrapers can harvest it for spam. If spam arrives anyway, replace that link with a "Contact" link to `#contact`.
- If you ever see a lot of junk, check the Web3Forms dashboard for the submissions list and tighten the captcha setting.
- Never put passwords or private tokens in `index.html`. Your **GitHub admin token** must stay only in the admin sign-in box. The Web3Forms access key is the only secret-looking value that is safe to publish.
