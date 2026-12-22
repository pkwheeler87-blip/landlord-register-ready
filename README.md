# Landlord Register Ready

Static website for landlordregisterready.co.uk. Plain HTML, CSS and JavaScript, with no build step. Hosted on GitHub Pages.

## Before launch

1. **Form.** Held back until it passes a test over HTTPS. To connect it, replace `WEB3FORMS_ACCESS_KEY` in `index.html` with the Web3Forms key 871dbe6c-2331-4dba-92f9-704e2de6af6d.
2. **Domain.** Buy landlordregisterready.co.uk, add it under Settings > Pages > Custom domain, and point its DNS at GitHub Pages. Forward certmylet.co.uk and rentalregistercheck.co.uk to it.
3. **Email.** Set up hello@landlordregisterready.co.uk so it reaches a real inbox.
4. **Policies.** Fill in every highlighted gap in `privacy/`, `cookies/` and `terms/`: postal address, ICO registration number, transfer safeguards. Have the policies checked.
5. **Preview banner.** Remove the `<div class="preview">` block from every page.
6. **Search engines.** Remove `<meta name="robots" content="noindex">` from every page.
7. **Dates.** The deadlines are in `index.html` and `assets/site.js`. Recheck them against GOV.UK and update the "last checked" date in the footer.
