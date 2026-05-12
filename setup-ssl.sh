#!/bin/bash

echo "================================================"
echo "Shopify App - SSL Setup Wizard"
echo "================================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "Error: .env file not found!"
    echo "Please run: cp .env.sample .env"
    echo "Then edit .env with your domain and credentials"
    exit 1
fi

# Source .env
export $(cat .env | grep -v '^#' | xargs)

# Validate required variables
if [ -z "$DOMAIN" ] || [ -z "$EMAIL" ]; then
    echo "Error: DOMAIN and EMAIL must be set in .env file"
    exit 1
fi

echo "Domain: $DOMAIN"
echo "Email: $EMAIL"
echo ""

# Check DNS
echo "Checking DNS for $DOMAIN..."
IP=$(dig +short $DOMAIN | head -n1)
if [ -z "$IP" ]; then
    echo "Warning: DNS not configured for $DOMAIN"
    echo "Please configure your domain's A record to point to this server"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "DNS resolved to: $IP"
fi

echo ""
echo "Step 1: Starting nginx and certbot..."
docker-compose up -d nginx certbot

echo "Waiting for services to be ready..."
sleep 10

echo ""
echo "Step 2: Requesting SSL certificate..."
docker exec shopify-certbot certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email $EMAIL \
  --agree-tos \
  --no-eff-email \
  --force-renewal \
  -d $DOMAIN

if [ $? -ne 0 ]; then
    echo ""
    echo "Error: Failed to obtain SSL certificate"
    echo "Please check:"
    echo "  1. Domain DNS is correctly configured"
    echo "  2. Ports 80 and 443 are open"
    echo "  3. No other service is using port 80"
    exit 1
fi

echo ""
echo "Step 3: Restarting nginx with SSL..."
docker-compose restart nginx

echo ""
echo "Step 4: Starting the app..."
docker-compose up -d app

echo ""
echo "================================================"
echo "SSL Setup Complete!"
echo "================================================"
echo ""
echo "Your app should now be accessible at:"
echo "https://$DOMAIN"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""
echo "To stop all services:"
echo "  docker-compose down"
echo ""
