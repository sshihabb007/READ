# Self-Hosting Huginn with Docker Compose

Huginn runs as a Ruby on Rails web server paired with a background worker (`bin/threaded.rb`) and PostgreSQL 18 (or MySQL).

## Generate a Hardened Compose File

```bash
node scripts/huginn_scenario.mjs compose --out docker-compose.yml
```

## Required `.env` Variables

```env
HUGINN_DB_PASSWORD=<strong-random-password>
HUGINN_APP_SECRET_TOKEN=<output of: openssl rand -hex 64>
HUGINN_INVITATION_CODE=<private-signup-token>
HUGINN_TIMEZONE=UTC
```

## Security Best Practices

1. **Enable Smokescreen SSRF protection:** Keep `ENABLE_SMOKESCREEN=true` so outbound HTTP(S) requests from `WebsiteAgent`, `RssAgent`, and `PostAgent` cannot access loopback, RFC 1918, or cloud metadata IPs (`169.254.169.254`).
2. **Bind localhost by default:** Expose `127.0.0.1:3000:3000` and terminate TLS behind Caddy, Nginx, or Traefik if publishing remotely.
3. **Never embed secrets in Scenarios:** Store API keys, webhook URLs, and passwords in Huginn **Credentials** and reference them with Liquid tags: `{% credential my_secret %}`.
4. **Separate `web` and `threaded` processes:** Use `ghcr.io/huginn/huginn-single-process` for both `web` and `threaded` (`/scripts/init bin/threaded.rb`) so scheduled polling never blocks HTTP requests.
