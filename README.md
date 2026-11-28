# EnterpriseFlow — Public Project Page

Pure static academic project page for **EnterpriseFlow** (closed-source autonomous Kubernetes SRE agent), designed for direct hosting on GitHub Pages with zero external CDN dependencies and zero proprietary architecture disclosure.

## Local Preview

Open `index.html` directly in any browser, or run a local static preview server:

```bash
cd E:\code\Enterpriseflow-web
python -m http.server 8088
```

Then visit `http://127.0.0.1:8088`.

## Publish to GitHub Pages

1. Push this directory to `https://github.com/ICPC-zzz/Enterpriseflow-web`:
   ```bash
   cd E:\code\Enterpriseflow-web
   git init -b main
   git add .
   git commit -m "Add EnterpriseFlow academic project page"
   git remote add origin https://github.com/ICPC-zzz/Enterpriseflow-web.git
   git push -u origin main
   ```
2. On GitHub, change the repository visibility to **Public** when ready.
3. Go to **Settings → Pages → Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
   - Click **Save**.
4. Your site will be live at `https://icpc-zzz.github.io/Enterpriseflow-web/`.

## Updating After Official Leaderboard Listing

Once SREGym officially publishes the score on the leaderboard, update the status badge and notice banner in `index.html` from *"Submitted for Review"* to the official verified leaderboard link.
