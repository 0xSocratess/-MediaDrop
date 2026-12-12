# MediaDrop

A WhatsApp Cloud API bot project. Users send a public social-media URL; the bot identifies supported platforms and, once a compliant media extraction provider is configured, returns eligible media in WhatsApp.

## Current status

- WhatsApp webhook verification and signed-payload validation: implemented.
- Incoming text handling and social URL classification: implemented.
- WhatsApp text replies through the Cloud API: implemented.
- Media extraction and media upload: **not yet implemented**. Do not advertise this as a working downloader until a provider has been integrated and tested for each platform.

## Supported URL families

TikTok, Instagram, Facebook, X/Twitter, and YouTube. Platform recognition does not guarantee that a particular post is downloadable. Private content, DRM-protected content, login-gated media, and content the requester is not authorised to download must be rejected.

## Environment variables

Configure these as encrypted/sensitive environment variables in the hosting dashboard:

- `WHATSAPP_VERIFY_TOKEN`: a long random string you create for Meta webhook verification.
- `WHATSAPP_PHONE_NUMBER_ID`: phone number ID from the WhatsApp API setup.
- `WHATSAPP_ACCESS_TOKEN`: Meta Cloud API access token.
- `META_APP_SECRET`: Meta app secret, used to verify webhook signatures.
- `META_GRAPH_VERSION`: optional Graph API version override (default: v23.0).

Never commit credentials or send them in chat.

## Meta webhook

- Callback URL: `https://YOUR_DEPLOYMENT_DOMAIN/api/webhook`
- Verify token: the value configured as `WHATSAPP_VERIFY_TOKEN`
- Subscribe the WhatsApp webhook to the `messages` field.

## Local checks

Node.js 20 or newer:

```sh
npm run check
```

## Security and operating limits

Before public launch, add per-user rate limits, download size and duration caps, a queue, abuse reporting, retention limits, and strict outbound URL/IP protections in the media worker. The media worker must not fetch localhost, private-network, link-local, or cloud metadata addresses. Validate every redirect and resolved IP to prevent SSRF.

## Legal and platform restrictions

Only process content that is publicly accessible and that the requester is legally entitled to download. Do not bypass access controls, private accounts, DRM, or platform restrictions. Review each platform's terms and applicable copyright law before enabling extraction.
