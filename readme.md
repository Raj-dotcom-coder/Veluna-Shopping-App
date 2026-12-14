# Fashion Store

## Run locally

Install Node.js 20.19+ and MongoDB, then run:

```sh
npm install
npm start
```

Create a private `.env` file with `MONGODB_URI` set to your local MongoDB or MongoDB Atlas connection string. Set `SESSION_SECRET` to a long random value, and keep `.env` private. Open `http://localhost:3000`; the server hosts the site and its authentication API on the same origin. Check `http://localhost:3000/api/health` to verify the database connection.

To create an administrator account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before starting the server. New public signups always receive the regular user role.

## Project structure

- `index.html` and `pages/` contain the site pages.
- `components/` contains shared HTML fragments.
- `css/` contains shared and page-specific stylesheets.
- `js/` contains shared and page-specific scripts.
- `assets/` contains images, icons, and fonts.
- `server.js` connects to MongoDB and serves the website and authentication API.

## Admin dashboard

Open `admin.html` and select **Customize Dashboard** from either the Admin Panel or Dashboard to edit card titles, values, supporting text, and visibility, as well as the sales graph title, labels, and data. Changes are saved in the browser's local storage for that browser.