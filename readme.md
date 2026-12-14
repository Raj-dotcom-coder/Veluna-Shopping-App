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

1. Create a MongoDB Atlas cluster and a database user with read/write access. In **Network Access**, allow connections from your Render service. If your Render plan does not provide fixed outbound IPs, Atlas may require `0.0.0.0/0`; use a dedicated database user with a strong password.
2. In Atlas, choose **Connect** → **Drivers** and copy the connection string. Replace the username and password placeholders, URL-encode special characters in the password, and use `fashion_store` as the database name if you include one in the URI.
3. In Render, create a **Blueprint** from this repository and apply the `render.yaml` configuration. When prompted, set `MONGODB_URI` to the Atlas connection string. Render generates `SESSION_SECRET` for you.
4. After deployment, open `https://<your-render-service>.onrender.com/api/health`. A healthy service returns `{"status":"ok","database":"connected"}`. The website and its API are served from the same Render service.

The Render service requires `NODE_ENV=production`, `MONGODB_URI`, and a `SESSION_SECRET` of at least 32 characters. To seed an administrator during startup, optionally set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Render's environment settings. Do not commit Atlas credentials or secrets to the repository.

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