#!/usr/bin/env bash
# One-shot Linux server setup for EnterpriseFlow static website (Ubuntu/Debian/Alibaba Cloud Linux/CentOS).
# Safely backs up old Nginx site configs, frees port 80 from previous apps (without deleting old app data),
# and opens TCP 80 for ALL IPv4/IPv6 (0.0.0.0/0, ::/0) with zero GeoIP / overseas IP blocking.
set -euo pipefail

WEB_ROOT="/var/www/enterpriseflow-web"
BACKUP_DIR="/root/nginx-backup-$(date +%Y%m%d_%H%M%S)"

echo "==> 1. Checking existing services on port 80..."
if command -v ss >/dev/null 2>&1; then
  ss -tlnp 2>/dev/null | grep -E ':80\b' || echo "    Port 80 is currently free."
fi

# Stop conflicting web servers (Apache / Caddy) if they hold port 80
for svc in apache2 httpd caddy; do
  if systemctl is-active --quiet "${svc}" 2>/dev/null; then
    echo "    Stopping old web server '${svc}' to free port 80..."
    systemctl stop "${svc}" || true
    systemctl disable "${svc}" || true
  fi
done

# Stop any old Docker container publishing host port 80 (preserves container & volumes, does NOT delete data)
if command -v docker >/dev/null 2>&1; then
  OLD_CONTAINERS=$(docker ps --format '{{.ID}} {{.Names}} {{.Ports}}' 2>/dev/null | grep -E '(:80->|0\.0\.0\.0:80->|\[::\]:80->)' | awk '{print $1}' || true)
  if [ -n "${OLD_CONTAINERS}" ]; then
    echo "    Stopping old Docker container(s) binding port 80: ${OLD_CONTAINERS}"
    docker stop ${OLD_CONTAINERS} || true
  fi
fi

echo "==> 2. Installing Nginx (if not already installed)..."
if command -v apt-get >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  if ! command -v nginx >/dev/null 2>&1; then
    apt-get update -y
    apt-get install -y nginx
  fi
  NGINX_CONF_DST="/etc/nginx/sites-available/enterpriseflow"
  mkdir -p /etc/nginx/sites-available /etc/nginx/sites-enabled
elif command -v dnf >/dev/null 2>&1; then
  command -v nginx >/dev/null 2>&1 || dnf install -y nginx
  NGINX_CONF_DST="/etc/nginx/conf.d/enterpriseflow.conf"
elif command -v yum >/dev/null 2>&1; then
  command -v nginx >/dev/null 2>&1 || yum install -y nginx
  NGINX_CONF_DST="/etc/nginx/conf.d/enterpriseflow.conf"
else
  echo "Unsupported package manager. Please install nginx manually." >&2
  exit 1
fi

echo "==> 3. Backing up old Nginx site configs to ${BACKUP_DIR}..."
mkdir -p "${BACKUP_DIR}"
if [ -d /etc/nginx/sites-enabled ]; then
  cp -a /etc/nginx/sites-enabled/. "${BACKUP_DIR}/sites-enabled/" 2>/dev/null || true
  rm -f /etc/nginx/sites-enabled/*
fi
if [ -d /etc/nginx/conf.d ]; then
  cp -a /etc/nginx/conf.d/. "${BACKUP_DIR}/conf.d/" 2>/dev/null || true
  rm -f /etc/nginx/conf.d/*.conf
fi

# Auto-disable IPv6 listen line if host kernel has no IPv6 address (prevents bind error on IPv4-only VPS)
cp /tmp/nginx-enterpriseflow.conf "${NGINX_CONF_DST}"
if [ ! -f /proc/net/if_inet6 ]; then
  echo "    IPv6 not enabled on this host — disabling [::]:80 listen line."
  sed -i 's/^\s*listen \[::\]:80/# listen [::]:80/' "${NGINX_CONF_DST}"
fi

if [ -d /etc/nginx/sites-enabled ]; then
  ln -sf "${NGINX_CONF_DST}" /etc/nginx/sites-enabled/enterpriseflow
fi

echo "==> 4. Preparing web root at ${WEB_ROOT}..."
mkdir -p "${WEB_ROOT}"
chmod 755 "${WEB_ROOT}"

echo "==> 5. Testing & starting Nginx..."
nginx -t
systemctl enable --now nginx
systemctl restart nginx

echo "==> 6. Opening TCP 80/443 globally (zero foreign IP blocking)..."
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp
  ufw allow 443/tcp
elif command -v firewall-cmd >/dev/null 2>&1 && systemctl is-active --quiet firewalld; then
  firewall-cmd --permanent --add-service=http
  firewall-cmd --permanent --add-service=https
  firewall-cmd --reload
fi

echo ""
echo "[OK] EnterpriseFlow website is live on port 80 (globally accessible)!"
echo "     Old Nginx configs were safely backed up to: ${BACKUP_DIR}"
echo "     Reminder: verify your cloud Security Group allows inbound TCP 80 from 0.0.0.0/0."
