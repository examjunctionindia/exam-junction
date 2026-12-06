# Telegram PDF integration — development

PDF bytes remain in Telegram; no R2. The development integration will ingest new PDF group posts through a webhook, enforce a 20 MB limit, keep Telegram file identifiers server-side, and let admins assign a website display name and batch mapping before publishing. This work is isolated on `telegram-files-dev` and is not deployed.

## Setup still required
- Apply the metadata SQL migration to the correct Supabase project.
- Deploy a separate development Worker; do not overwrite the video test Worker.
- Add secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, TELEGRAM_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
- Configure Telegram webhook and verify bot group permissions.
- Integrate and test student Open/Download on batch-detail page before production.

Telegram Bot API cannot arbitrarily import old group history; new posts are handled after webhook setup.