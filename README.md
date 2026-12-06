# Yamuna Nahar — Pandua, Prayagraj

A colorful, mobile-friendly community information website for Yamuna Pump Canal near Pandua, Baghla, Prayagraj, Uttar Pradesh.

## Features
- Long-scroll responsive Hindi-first website
- Click-to-enlarge photo gallery
- Live updates stored in SQLite
- Contact/feedback form backed by SQLite
- Admin area to publish updates and add gallery images
- Health endpoint at `/api/health`
- Google Maps search link for the stated place

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set a strong `ADMIN_PASSWORD`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Deploy on Render
- Create a Node Web Service from this repository.
- Build command: `npm install`
- Start command: `npm start`
- Set `ADMIN_PASSWORD` to a long, unique secret in Render Environment.
- Add a persistent disk (for example mounted at `/var/data`) and set `DATA_DIR=/var/data` so SQLite data survives deploys.
- Do not commit `.env` or real passwords.

## Important content notes
This is an independent community information website, not an official government department website. The initial gallery uses illustrative stock images, not verified photographs of the actual Yamuna Pump Canal. Replace/add authentic local photographs through the admin gallery. Confirm local facts, service details, and contact information before publishing them as official information.