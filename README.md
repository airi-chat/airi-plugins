# Airi.chat plugins

Plugins that let AI apps work with your [Airi.chat](https://www.airi.chat)
WhatsApp workspace: read how your chats are going, and prepare WhatsApp
templates, follow-up scenarios and campaigns as drafts your team reviews in
Airi.

| Plugin                            | Works in                                          |
| --------------------------------- | ------------------------------------------------- |
| [`airi-chat`](plugins/airi-chat/) | Claude Code, Claude (web, desktop, Cowork), Codex |

Every plugin uses the same Airi connector, `https://www.airi.chat/api/mcp`.
Any app that supports MCP connectors with sign-in (ChatGPT included) can
connect to it directly. What it offers is listed in
[`catalog/airi-mcp.json`](catalog/airi-mcp.json).

## Install

You need an Airi admin or manager account.

**Claude Code**

```
/plugin marketplace add airi-chat/airi-plugins
/plugin install airi-chat@airi
```

Then run `/mcp`, choose `plugin:airi-chat:airi` and sign in with Airi.

**Claude (web and desktop)**

Add the connector: Customize → Connectors → Add custom connector, URL
`https://www.airi.chat/api/mcp`. On Team and Enterprise plans an owner adds it
once for everyone. To get the skills too, upload a zip of
[`plugins/airi-chat`](plugins/airi-chat/) under Customize → Plugins.

**Codex**

```
codex plugin marketplace add airi-chat/airi-plugins
codex plugin add airi-chat@airi
codex mcp login airi
```

**ChatGPT**

Add a custom MCP server with the URL `https://www.airi.chat/api/mcp` and
OAuth, then sign in with Airi.

## What Airi shares

When you connect, Airi asks you to pick one workspace and shows what the app
may do.

- **Read:** chat counts and topics, the recent chat list with each chat's
  status and AI summary, WhatsApp templates and scenarios. Customer phone
  numbers are masked, and links, emails and phone numbers inside text are
  hidden.
- **Drafts (optional):** WhatsApp templates, follow-up scenarios and bulk
  campaigns saved as drafts. Nothing is sent, submitted to Meta or turned on:
  someone in your workspace reviews each draft and does that in Airi.

Remove an app at any time in Airi: Settings → API & webhooks → Connected apps.

[Privacy policy](https://www.airi.chat/privacy) ·
[Terms](https://www.airi.chat/terms) ·
[Contributing](CONTRIBUTING.md)

## License

[Apache-2.0](LICENSE)
