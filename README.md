# App Shopify

Lightweight Shopify app scaffold using React Router and Prisma. The repository is configured for simple local development using SQLite with Docker support.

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

## Docker Setup (Production)

### Quick Commands

#### Start the app

```bash
docker-compose up --build
```

#### Start in detached mode (background)

```bash
docker-compose up -d --build
```

#### Stop the app

```bash
docker-compose down
```

#### View logs

```bash
docker-compose logs -f
```

#### Rebuild the image

```bash
docker-compose build
```

### Without Docker Compose

#### Build the image

```bash
docker build -t shopify-app .
```

#### Run the container

```bash
docker run -p 3000:3000 --env-file .env shopify-app
```

### Without Docker Compose

#### Build the image

```bash
docker build -t shopify-app .
```

#### Run the container

```bash
docker run -p 3000:3000 --env-file .env shopify-app
```

### Notes

- Docker is configured for **production only**
- For local testing, you can run Docker and access at `http://localhost:3000`
- For production deployment, configure a reverse proxy (Nginx/Apache) with SSL on your server
- Make sure `.env` is properly configured with production values
- **IMPORTANT**: In production, change `DATABASE_URL` to use a managed database (PostgreSQL/MySQL recommended)
- For local development with Shopify CLI, use `npm run dev` directly (not Docker)

## Environment

A sample file is provided at `.env.sample`. By default the Prisma datasource uses `file:dev.sqlite`.

### For Production

1. Set environment variables in your hosting provider or update your `.env` file
2. **Important**: Change `DATABASE_URL` to use a production database:
   - **Recommended**: Use a managed database like PostgreSQL
     ```
     DATABASE_URL=postgresql://user:password@host:5432/database
     ```
   - Or use a different SQLite file:
     ```
     DATABASE_URL=file:production.sqlite
     ```
3. Set `SHOPIFY_APP_URL` to your production domain
4. Configure proper `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET`

## Notes

- For production use a managed SQL database and follow your hosting provider's deployment steps.
