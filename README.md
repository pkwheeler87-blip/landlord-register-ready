# Landlord Register Ready

Static website for landlordregisterready.co.uk. Plain HTML, CSS and JavaScript, with no build step. Hosted on GitHub Pages.

## Before launch

1. **Form.** Connected to Web3Forms; submissions go to hello@landlordregisterready.co.uk. The access key is in `index.html`.
2. **Domain.** Buy landlordregisterready.co.uk, add it under Settings > Pages > Custom domain, and point its DNS at GitHub Pages. Forward certmylet.co.uk and rentalregistercheck.co.uk to it.
3. **Email.** Set up hello@landlordregisterready.co.uk so it reaches a real inbox.
4. **Policies.** Fill in every highlighted gap in `privacy/`, `cookies/` and `terms/`: postal address, ICO registration number, transfer safeguards. Have the policies checked.
5. **Preview banner.** Remove the `<div class="preview">` block from every page.
6. **Search engines.** Remove `<meta name="robots" content="noindex">` from every page.
7. **Dates.** The deadlines are in `index.html` and `assets/site.js`. Recheck them against GOV.UK and update the "last checked" date in the footer.
