# Map Theme Designer

A React and Vite app for customizing Google Maps themes.

## Local development

Use Node.js 22 and run:

```sh
npm ci
npm run dev
```

Optionally copy [_.env.example](./_.env.example) to `.env` and set
`VITE_GOOGLE_MAPS_API_KEY`, or enter a key in the app after signing in.
Production builds use `npm run build`; `npm run preview` serves the build locally.

## Deploy to GitHub Pages

1. Push this project, including the lockfile and
   [deployment workflow](./.github/workflows/deploy-pages.yml), to a GitHub
   repository.
2. In the repository's **Settings > Pages**, select **GitHub Actions** as the
   build and deployment source.
3. Optionally add a repository Actions secret named `VITE_GOOGLE_MAPS_API_KEY`
   under **Settings > Secrets and variables > Actions**. Without it, users can
   enter their own key in the app.
4. Push to `main`, or select **Actions > Deploy to GitHub Pages > Run workflow**.
   If your default branch is not `main`, update the workflow's push branch filter.
   The manual trigger becomes available once the workflow is on the default branch.
5. Open the URL shown by the deployment job or **Settings > Pages**, typically
   `https://<owner>.github.io/<repository>/`.

The workflow installs locked dependencies, builds the app, and publishes only
`dist` using GitHub's Pages artifact deployment. No `gh-pages` branch or personal
access token is needed. The existing relative `base: "./"` in
[vite.config.js](./vite.config.js) supports repository subpaths as well as
user/organization Pages sites.

### Maps key and access limitations

- Enable the Google Maps JavaScript API and billing for your Google Cloud project.
- Restrict the key to the Maps JavaScript API and your deployed site's HTTP
  referrers, for example `https://<owner>.github.io/*` (and your custom domain,
  if used).
- Vite embeds `VITE_*` values in public browser code. An Actions secret keeps the
  key out of source control, but does not keep it secret from site visitors.
  Never use a server-side credential here.
- The existing static-site login is for testing only. It does not protect the
  published JavaScript, account verification data, or other static assets.
  Do not publish private data or rely on this login for authorization.
