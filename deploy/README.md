# Optional: automatic deploys and database keep-alive with GitHub Actions

These two workflow files are parked here because adding workflows needs an extra GitHub permission.
To turn them on:

1. Give the GitHub CLI the `workflow` permission: `gh auth refresh -h github.com -s workflow`
2. Move the files: `mkdir -p .github/workflows && git mv deploy/github-pages-workflow.yml .github/workflows/deploy.yml && git mv deploy/keepalive-workflow.yml .github/workflows/keepalive.yml`
3. Commit and push, then in the repository settings set **Pages → Source** to **GitHub Actions**.

Until then, publish updates with `npm run deploy` (builds the site and pushes it to the `gh-pages` branch).
