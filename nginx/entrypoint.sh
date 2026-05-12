#!/bin/sh

# Replace environment variables in nginx config
envsubst '${DOMAIN}' < /etc/nginx/nginx.conf.template > /etc/nginx/conf.d/default.conf

# Start nginx
nginx -g 'daemon off;'
