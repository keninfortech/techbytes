# Google Sheets DB setup (no-token)

This website can post nominations/votes into a **Google Sheet** using an **Apps Script Web App**.

## 1) Prepare your Google Sheet
Create tabs:
- Nominations
- Votes
- Audit

Headers (Row 1):

### Nominations
created_at | business_name | category_id | category_name | owner_name | phone | email | location | membership | mpesa_ref | justification | source | user_agent

### Votes
created_at | nominee_id | nominee_name | category_id | category_name | voter_phone | voter_name | town | device_fingerprint | source | user_agent

### Audit
created_at | action | payload | ip | user_agent

## 2) Apps Script Web App
In the Google Sheet: Extensions → Apps Script → paste `apps-script/Code.gs`.

Deploy:
- Deploy → New deployment → Web app
- Execute as: Me
- Who has access: Anyone

Copy the Web App URL ending with `/exec`.

## 3) Configure allowed origin
Edit `ALLOWED_ORIGINS` in `apps-script/Code.gs` to your GitHub Pages origin:
- https://YOUR-USERNAME.github.io

## 4) Configure the website
Edit `config.js`:
- set `API_URL` to your Web App URL

Commit and deploy to GitHub Pages.
