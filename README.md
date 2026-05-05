# jamacios

Lightweight Shopify app scaffold using React Router and Prisma. The repository is configured for simple local development using SQLite. Docker-related files were removed.

## Quick Start

1. Install dependencies

npm ci

2. Create environment file

npm run copy-env

Edit `.env` with your app credentials and settings.

3. Prepare local database and run migrations

npm run setup

4. Start development server

npm run dev

## Commands

- Install dependencies

```bash
npm ci
```

- Copy environment sample to `.env`

```bash
npm run copy-env
```

- Prepare database and run Prisma migrations (local)

```bash
npm run setup
```

- Start development (Shopify CLI managed tunnel)

```bash
npm run dev
```

- Production build and start

```bash
npm run build
npm run start
```

## Environment

A sample file is provided at `.env.sample`. By default the Prisma datasource uses `file:dev.sqlite`. To use a managed database set `DATABASE_URL` in `.env` and update `prisma/schema.prisma`.

## Notes

- Docker, docker-compose and Makefile were intentionally removed to keep local development simple.
- For production use a managed SQL database and follow your hosting provider's deployment steps.
