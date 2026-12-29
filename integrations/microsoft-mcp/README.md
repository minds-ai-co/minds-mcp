# Microsoft MCP certification package

This directory contains the source for the Minds submission to Microsoft MCP
server certification. The package targets the hosted Streamable HTTP endpoint at
`https://getminds.ai/mcp` and the complete advertised tool surface.

The committed files contain no OAuth client secret, API key, reviewer
credential, or Azure Key Vault secret. By default the generated manifest uses
Microsoft's `DCRBasedAuthorization` reference for Dynamic Client Registration
(no static client secret or Azure Key Vault required); an explicit Azure Key
Vault URI is also supported if needed.

## Package contents

- `manifest.template.json`: public package metadata with placeholders for the
  Partner Center app ID and Azure Key Vault URI.
- `mcptools.json`: ASCII-safe snapshot of the advertised MCP tools and schemas,
  generated from the live server card by `scripts/sync-mcp-surface.mjs` at the
  repository root.
- `intro.md`: reviewer and administrator documentation.
- `Color.png` and `Outline.png`: Microsoft 365 package icons.
- `scripts/validate.mjs`: validates package structure, metadata, tool titles,
  descriptions, and image dimensions.
- `scripts/build-package.mjs`: produces a submission-ready ZIP without placing
  secrets in the repository.

## Refresh and validate

The daily `Sync MCP surface` workflow refreshes `mcptools.json` from the
production server card and opens a pull request when it changes. To refresh by
hand:

```bash
node scripts/sync-mcp-surface.mjs
node integrations/microsoft-mcp/scripts/validate.mjs
```

For pre-release validation, set `MINDS_SERVER_CARD_URL` to the staging server
card and record that the resulting package must not be submitted until
production has the same tool metadata.

## Build the private submission ZIP

```bash
MICROSOFT_MCP_APP_ID="00000000-0000-0000-0000-000000000000" \
  node integrations/microsoft-mcp/scripts/build-package.mjs
```

`MICROSOFT_KEY_VAULT_URI` defaults to `DCRBasedAuthorization` (or accepts
`https://example.vault.azure.net/` for static Key Vault OAuth).

The generated ZIP is written under `integrations/microsoft-mcp/dist/`, which is
ignored by Git. Upload that ZIP to the existing Minds offer in Partner Center.

## Submission guardrails

- Complete Microsoft Partner Center business verification first.
- Enroll the verified publisher in the Microsoft 365 and Copilot program.
- Use the `Apps and Agents for M365 and Copilot` offer type.
- Store `ClientId`, `ClientSecret`, `AuthorizationUrl`, `TokenUrl`, `RefreshUrl`,
  and `Scopes` in Azure Key Vault with the exact required casing.
- Grant Microsoft's certification service principal only the Key Vault Secrets
  User access needed for review.
- Run the wire-level audit against production immediately before submission.
- Do not submit a staging-only schema or commit any OAuth secret.

Canonical setup documentation remains in `reference/`. This directory is only
the Microsoft package adapter and must not become a separate documentation
source of truth.
