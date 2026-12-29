# Supa School

A demonstration of School Digital Solutions 2027 (Stoneface Communications and Techmanic): one school website, online store, Flafecon School Assistant and Lwazi Connect CRM working together. The school, people and dates are fictional.

| Part | Where |
|---|---|
| Design 1, The Exercise Book | `primary/` |
| Design 2, The Formal School | `formal/` |
| Design 3, The Classic School | `classic/` |
| Page text and menus | `data/pages.js` (one file for all three designs; inner pages open as `page.html?p=<id>`) |
| Page photos | `pages-img/`, described in `data/photos.js`; a design can replace one in its `design.js` |
| Online store | `page.html?p=store` in each design |
| Lwazi Connect | `portal/`: the redesigned Lwazi Connect with a made-up school that lives in the browser. One click signs in; `portal/index.html#parent`, `#teacher`, `#principal`, `#admin` and `#learner` open straight away |
| School Assistant, powered by Flafecon | chat bubble on the website, "School Assistant" in the CRM, server in `api/school.js` |
| School facts | `data/school.js`, read by the website, store and assistant |

## Run it

```
python serve.py
```

Then open http://localhost:4173. Everything works except live AI; the assistant uses written replies.

## Update the CRM

The screens in `portal/css` and `portal/js/app` come from the LwaziConnect project unchanged. To copy in a newer version:

```
sh update-crm.sh "path/to/LwaziConnect"
```

The demo's own parts are `portal/index.html` and `portal/demo/`. They replace the database and sign-in of the real product.

## Switch on live AI

1. Import this repository into Vercel. No build step is needed.
2. Add `OPENAI_API_KEY` in the project's environment variables, and `OPENAI_MODEL` if you want a different model.
3. Set a monthly spending limit in the OpenAI account.

## Demo script

1. Website: send an admissions enquiry, report an absence, order a blazer and Civvies Day.
2. Open the portal as Office: see them under Today, Admissions, Messages and Store orders.
3. School Assistant: "Draft a Civvies Day notice", then Use as a notice, then Send notice.
4. The notice is now on the website's Notices page and in the parent portal.
5. Open Teacher and Parent in two tabs. Save the 7A register as the teacher and the parent's page changes by itself.

The demo is always at 08:40 on a school day; in the summer holidays it shows early February. Data is kept in one browser, and the sample school starts fresh each day. To clear website orders and enquiries too, clear the site's data in that browser.

## Before any real school uses it

- Real logins and a database. The portal has no security: anyone can open any role.
- Assistant staff mode must check the login and read records on the server.
- A payment gateway. The checkout is a test and takes no money.
- A POPIA review, including sending learner information to the AI provider.
- WhatsApp, email and SA-SAMS are not connected.
