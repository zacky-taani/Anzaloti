# Production deployment

The repository contains the application and deployment automation; it does not provision a VPS, Atlas cluster, DNS, TLS certificates, or third-party monitoring accounts.

## One-time VPS setup

1. Provision an Ubuntu LTS VPS and restrict SSH to trusted administrator IPs.
2. Install Node.js 20 LTS, Nginx, PM2, Certbot, and Git.
3. Clone this repository to `/var/www/anzaloti`; create `.env` there with mode `600` and owner set to the deployment user. Use unique production secrets and the production Atlas URI. Do not copy `.env.example` values into production.
4. Configure the domain and TLS using `nginx/anzaloti.conf`. Confirm the certificate and automatic renewal before exposing the site.
5. Set up the production MongoDB Atlas cluster, allow only the VPS egress IP, enable backups/PITR, and test a restore procedure.
   - Create a separate `anzaloti_audit` database and `audit_events` collection; add indexes on `{ actorId: 1, createdAt: -1 }`, `{ entityType: 1, entityId: 1, createdAt: -1 }`, and `{ action: 1, createdAt: -1 }`.
   - Create a dedicated Atlas user with `insert` permission only on `anzaloti_audit.audit_events`. Set `AUDIT_MONGODB_URI` to this database's connection string. Do not grant the application `MONGODB_URI` user access to the audit database.
6. Configure the GitHub `production` environment with `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PRIVATE_KEY`, and `DEPLOY_KNOWN_HOSTS`. The known-hosts value must be verified out-of-band. Enable required reviewers for production deployments.
7. Set Sentry's server/client DSNs and `SENTRY_ENVIRONMENT`. To upload source maps during builds, also configure `SENTRY_ORG`, `SENTRY_PROJECT`, and a private `SENTRY_AUTH_TOKEN` in the deployment environment.
8. From the repository root, build and start the standalone Next.js server with `pm2 startOrReload ecosystem.config.json --env production --update-env`, then run `pm2 save` and configure `pm2 startup`.
9. Install PM2 log rotation with `sh deploy/configure-pm2-logrotate.sh`.
10. Add the entries in `crontab.example` to the deployment user's crontab. The cron script calls only allow-listed endpoints and reads `CRON_SECRET` from the protected `.env`.

After the production GitHub environment is configured, pushes to `main` deploy only after the CI verification job succeeds. CI uses `npm ci --legacy-peer-deps` because NextAuth declares Nodemailer 7 as an optional peer for its email sign-in provider, while this app uses Credentials auth and Nodemailer 10 directly for its SMTP integration. The host must already contain the repository and a valid `.env`; the workflow intentionally does not create production credentials or run database migrations.

## Before launch

- Run all required Playwright journeys and checkout/payment smoke tests against a controlled production-like database.
- Verify emails using the configured mail provider and confirm the Atlas backup and restore operation.
- Confirm PM2 processes, Nginx TLS, Sentry event delivery, and alerts from the deployed environment.
- Configure Sentry error-rate and P95 latency alert rules and Atlas storage, connection, replication, and Performance Advisor alerts in their respective consoles.

The email queue currently runs in-process with the web application; it is not a durable standalone worker. Vendor payout release is event/cron-driven after the dispute window, while actual withdrawal requests require an administrator. Do not deploy a separate payout or email worker until those jobs have a durable worker implementation.
