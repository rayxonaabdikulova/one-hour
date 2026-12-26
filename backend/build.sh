#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate
python manage.py seed_bir_soat
if [ -n "$OWNER_ADMIN_EMAIL" ] && [ -n "$OWNER_ADMIN_PASSWORD" ] && [ -n "$OWNER_ADMIN_PHONE" ]; then
  python manage.py ensure_owner_admin
fi
