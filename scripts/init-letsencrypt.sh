#!/bin/bash
set -e

echo "Obtaining SSL certificate for $DOMAIN..."

# Check if certificate already exists
if [ ! -d "/etc/letsencrypt/live/$DOMAIN" ]; then
  echo "Certificate not found. Requesting new certificate..."
  
  certbot certonly \
    --webroot \
    --webroot-path=/var/www/certbot \
    --email ${EMAIL} \
    --agree-tos \
    --no-eff-email \
    --force-renewal \
    -d ${DOMAIN}
    
  echo "Certificate obtained successfully!"
else
  echo "Certificate already exists for $DOMAIN"
fi

echo "Starting nginx..."
exec "$@"
