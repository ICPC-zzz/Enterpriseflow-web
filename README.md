# EnterpriseFlow — Official Website

Minimalist, pixel-styled static landing page for **EnterpriseFlow** (Apache 2.0 open-source, evidence-driven autonomous Kubernetes SRE agent). Zero external CDN or font dependencies so it loads quickly from both mainland China and overseas.

## Local Preview

Open `index.html` directly in your browser, or run:

```bash
cd E:\code\Enterpriseflow-web
python -m http.server 8088
```

Then visit `http://127.0.0.1:8088`.

## Deploy to Your Linux Server (China & Global Access)

First-time setup (installs Nginx, configures gzip + caching, opens TCP 80/443 globally without GeoIP blocking, and uploads all site files):

```powershell
powershell -ExecutionPolicy Bypass -File .\deploy\deploy.ps1 -ServerIp <YOUR_SERVER_IP> -InitServer
```

Subsequent updates (only uploads updated static files):

```powershell
powershell -ExecutionPolicy Bypass -File .\deploy\deploy.ps1 -ServerIp <YOUR_SERVER_IP>
```

> **Cloud Firewall Reminder**: In your cloud console Security Group (安全组), ensure an inbound rule allows **TCP 80** (and **443** once HTTPS is added) from **`0.0.0.0/0`** with no country/region IP restriction.
