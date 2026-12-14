# Fashion Store

## Run locally

Install Node.js 20.19+ and MongoDB, then run:

```sh
npm install
npm start
```

Create a private `.env` file with `MONGODB_URI` set to your local MongoDB or MongoDB Atlas connection string. Set `SESSION_SECRET` to a long random value, and keep `.env` private. Open `http://localhost:3000`; the server hosts the site and its authentication API on the same origin. Check `http://localhost:3000/api/health` to verify the database connection.

To create an administrator account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before starting the server. New public signups always receive the regular user role.

## Deploy with MongoDB Atlas and Render

1. Create a MongoDB Atlas cluster and a dedicated database user with `readWrite` access to the `fashion_store` database only.
2. In Atlas **Network Access**, add the outbound IP ranges listed in your Render service's **Connect** → **Outbound** panel. Add your current IP separately if you also need local development access; avoid opening access to `0.0.0.0/0`.
3. In Atlas, choose **Connect** → **Drivers** and copy the connection string. Replace the username and password placeholders and URL-encode any special characters in the password.
4. For an existing Render service connected to this repository, set `MONGODB_URI` in its **Environment** settings. For a new service, create a **Blueprint** from this repository using `render.yaml`; Render generates `SESSION_SECRET`.
5. After deployment, check `https://veluna-shopping-app.onrender.com/api/health` (or your service URL). A healthy service returns `{"status":"ok","database":"connected"}`. The website and API are served by the same Render service.

The Render service requires `NODE_ENV=production`, `MONGODB_URI`, and a `SESSION_SECRET` of at least 32 characters. To seed an administrator during startup, optionally set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Render's environment settings. Do not commit Atlas credentials or secrets to the repository.

GitHub Pages cannot handle the app's API requests or session cookies. Visiting this repository's GitHub Pages site redirects to the Render-hosted app, where authentication works.

## Project structure

- `index.html` and `pages/` contain the site pages.
- `components/` contains shared HTML fragments.
- `css/` contains shared and page-specific stylesheets.
- `js/` contains shared and page-specific scripts.
- `assets/` contains images, icons, and fonts.
- `server.js` connects to MongoDB and serves the website and authentication API.
- `render.yaml` configures the Node.js web service on Render.

## Admin dashboard

Open `admin.html` and select **Customize Dashboard** from either the Admin Panel or Dashboard to edit card titles, values, supporting text, and visibility, as well as the sales graph title, labels, and data. Changes are saved in the browser's local storage for that browser.