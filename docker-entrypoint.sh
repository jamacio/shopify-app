#!/bin/sh
set -e

echo "Checking database..."
if [ ! -f "/app/prisma/dev.sqlite" ]; then
  echo "Database does not exist. Running migrations..."
  npx prisma migrate deploy
else
  echo "Database exists. Running migrations..."
  npx prisma migrate deploy
fi

echo "Starting application..."
exec "$@"
