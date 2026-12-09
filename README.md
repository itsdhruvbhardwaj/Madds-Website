# Madds Technologies

- `frontend/` contains the React, Tailwind and Vite site. Product and service content lives in `frontend/src/content.js`.
- `backend/` contains the Node.js contact API and production HTTP server.
- `dist/` contains the generated pages and assets.

## Run locally

From this folder, run `npm install` on a fresh copy, then `npm run dev`. The development server prints its URL and handles the contact API on the same port. If a previous Vite server is running, stop it before starting the reorganized project.

Run `npm run build` followed by `npm start` to run the production build. The production server defaults to localhost on port 5175. Set HOST and PORT to suit your deployment.

## Contact and deployment

The default setup stores successful inquiries as private JSON files in `backend/data/` for manual follow-up. Set MADDS_INQUIRY_DIRECTORY to a dedicated persistent directory if needed. No email notifications are sent. Keep inquiry data outside the public site and review access, retention and spam controls before exposing the API publicly.

For static-only hosting, deploy the contents of `dist/` with a server-backed route at `/api/contact`, set VITE_CONTACT_ENDPOINT in the frontend build to a separately hosted JSON endpoint, or set it to an empty value to show that submissions are unavailable. Set SITE_URL for the production origin.
