# quietowlstudio.com

Static site: landing page, privacy policy, support page, app-ads.txt.

## Before publishing
1. index.html: put in your real game names, icons and store links.
2. privacy.html: match it to what your games collect and the SDKs you use.
3. app-ads.txt: uncomment and paste your ad network line(s). Delete the file if you don't show ads.
4. Set up email forwarding for support@quietowlstudio.com at your domain registrar.

## Publish free on GitHub Pages
1. Create a public repo and upload everything in this folder.
2. Repo Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. In Settings > Pages > Custom domain, enter `quietowlstudio.com` (the CNAME file already has it).
4. At your registrar's DNS settings add:
   - A records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - CNAME record for `www`: `<your-github-username>.github.io`
5. Once DNS works, tick "Enforce HTTPS".

## Store listing URLs
- Privacy policy: https://quietowlstudio.com/privacy.html
- Support URL: https://quietowlstudio.com/support.html
- Developer website (needed for app-ads.txt): https://quietowlstudio.com
