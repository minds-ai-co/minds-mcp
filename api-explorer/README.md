# Minds Public API Explorer

Static page served at https://minds-api-explorer.vercel.app/. It fetches the
production OpenAPI contract (`https://api.getminds.ai/api/v1/openapi.json`) at
runtime, so endpoint content is never copied here.

Hosting: Vercel project `minds-api-explorer` in the Minds team (`minds2`, Hobby
plan). There is no Git integration: production changes only with a manual
deploy from this folder, which needs Alexander's OK.

```bash
cd api-explorer
npx vercel@latest link --yes --scope minds2 --project minds-api-explorer
npx vercel@latest deploy --prod --scope minds2
```

Source recovered from the live deployment `dpl_D1WTwrzdXKL4sAporTKMnvH7RBLQ`
(31 Jul 2026) on 9 Dec 2026, because it was not in any repository.
