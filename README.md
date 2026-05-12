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

## Docker Setup (Production with SSL)

### Prerequisites for SSL

1. A domain name pointing to your server's IP
2. Ports 80 and 443 open on your firewall
3. Configure `.env` with your domain:
   ```env
   DOMAIN=your-domain.com
   EMAIL=your-email@example.com
   SHOPIFY_APP_URL=https://your-domain.com
   ```

### First-Time SSL Setup

**Important:** Follow these steps for initial SSL certificate setup:

```bash
# 1. Start nginx and certbot first
docker-compose up -d nginx certbot

# 2. Request SSL certificate (replace with your domain and email)
docker exec shopify-certbot certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email your-email@example.com \
  --agree-tos \
  --no-eff-email \
  -d your-domain.com

# 3. Restart nginx to load certificates
docker-compose restart nginx

# 4. Start the app
docker-compose up -d app
```

See [SSL-SETUP.md](SSL-SETUP.md) for detailed instructions and troubleshooting.

### Quick Commands

#### Start all services (after SSL is configured)

```bash
docker-compose up -d --build
```

#### Stop the app

```bash
docker-compose down
```

#### View logs

```bash
docker compose logs -f
```

#### Rebuild the image

```bash
docker compose build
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

- Docker is configured for **production with SSL/HTTPS**
- SSL certificates are automatically renewed every 12 hours
- The app runs behind Nginx reverse proxy with Let's Encrypt SSL
- **IMPORTANT**: Configure your domain in `.env` before starting
- For local development, use `npm run dev` directly (not Docker)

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
