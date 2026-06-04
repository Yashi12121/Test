# YashiX Realtime License Server For Vercel

This is the Vercel version of the YashiX license server.

It uses:

- Static admin UI: `public/admin.html`
- Serverless API: `api/admin.js` and `api/license.js`
- Postgres database: Neon / Vercel Marketplace Postgres

## Features

- Create keys by minutes, hours, days, or LIFE unlimited
- One key binds to one machine on first activation
- Realtime admin dashboard refreshes every 5 seconds
- `EXPIRE` makes the key invalid immediately
- `REVOKE` blocks the key
- `RESET` clears the machine binding
- The app checks the server on start and every 30 seconds while running

## Required Environment Variables

Set these in Vercel Project Settings -> Environment Variables:

```text
ADMIN_PASSWORD=2516
DATABASE_URL=your_postgres_connection_string
```

If you use Vercel Marketplace Postgres / Neon, Vercel can inject the database URL for you.

## Deploy Option A: Vercel CLI

1. Install Node.js.
2. Open terminal in this folder:

```powershell
cd C:\Users\Admin\Desktop\SS\CSharp\vercel-license-server
```

3. Install packages:

```powershell
npm install
```

4. Login to Vercel:

```powershell
npx vercel login
```

5. Link/create project:

```powershell
npx vercel link
```

6. Add environment variables:

```powershell
npx vercel env add ADMIN_PASSWORD production
npx vercel env add DATABASE_URL production
```

7. Deploy production:

```powershell
npx vercel deploy --prod
```

Vercel will print a URL like:

```text
https://your-project.vercel.app
```

Admin page:

```text
https://your-project.vercel.app/admin
```

App API URL:

```text
https://your-project.vercel.app/api/license
```

## Deploy Option B: GitHub + Vercel Dashboard

1. Put this `vercel-license-server` folder in a GitHub repo.
2. In Vercel, click `Add New -> Project`.
3. Import the GitHub repo.
4. Set Framework Preset to `Other`.
5. Add environment variables:

```text
ADMIN_PASSWORD
DATABASE_URL
```

6. Deploy.

## Connect YashiX.exe

Open this file next to `YashiX.exe`:

```text
license-server-url.txt
```

Put your Vercel API URL inside:

```text
https://your-project.vercel.app/api/license
```

Then run the app and activate with a key from the web admin.

## Local Dev

Create `.env.local`:

```text
ADMIN_PASSWORD=2516
DATABASE_URL=postgres://USER:PASSWORD@HOST/database?sslmode=require
```

Run:

```powershell
npm install
npx vercel dev
```

Open:

```text
http://localhost:3000/admin
```
