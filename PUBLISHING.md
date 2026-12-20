# Publishing dsh-sticky-notes

## GitHub

The source repository is <https://github.com/zeviane/dsh-sticky-notes>. Installing the plugin from GitHub uses the spec `github:zeviane/dsh-sticky-notes`.

## DSH community market

The `dshmarket` plugin does not crawl GitHub. It reads the curated `awesome-dsh-plugin` catalog, so a repository must be listed there before it appears in the market's search results.

The submission is one YAML file under `data/plugins/` in the `awesome-dsh-plugin/awesome-dsh-plugin` repository. A ready copy is kept at:

`market/awesome-dsh-plugin/zeviane__dsh-sticky-notes.yml`

To submit it:

1. Wait until the GitHub repository and its `package.json` have existed for at least one day (a catalog rule).
2. Fork `awesome-dsh-plugin/awesome-dsh-plugin`.
3. Copy the YAML above to `data/plugins/zeviane__dsh-sticky-notes.yml` in the fork.
4. Open a pull request against `awesome-dsh-plugin/awesome-dsh-plugin`.

Do not edit the registry's generated `README.md` or `README.zh.md` in that pull request; its GitHub Actions regenerate those files, `/plugins.json`, and the website after merge. After the merge, the market and the official Discover index pick up the entry automatically.

The market supports GitHub-only entries. Publishing the package to npm as `dsh-sticky-notes` is optional; if it is published later, the `repository` field in `package.json` already points at this repository so the catalog can link the npm package.
