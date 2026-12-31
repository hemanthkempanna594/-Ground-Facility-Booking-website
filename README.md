# Greenfield Commons — Community Sports Facility Booking

A responsive, single-page community sports ground and facility booking website built purely with **HTML**, **CSS**, and **vanilla JavaScript**. Zero frameworks, build tools, backend servers, databases, or API keys required.

**Live App:** [https://hemanthkempanna594.github.io/-Ground-Facility-Booking-website/](https://hemanthkempanna594.github.io/-Ground-Facility-Booking-website/)

## Features

- **Home Dashboard (`#explore`)**: Browse community sports venues with live availability counts and summary metrics.
- **Facility Listings**: Pre-seeded football grounds, cricket pitches & practice nets, indoor badminton courts, basketball court, and red clay tennis court.
- **Search & Filters**: Filter in real time by facility name/zone/surface, sport chips, booking date, time window (morning, afternoon, evening), and open-only availability.
- **Interactive Booking System**: Select a facility, date, duration (1–3 hours), and hourly start slot with live price and schedule summary.
- **Conflict Prevention**: Strict interval-overlap detection (`startA < endB && endA > startB`) prevents double-booking across the same facility, date, and duration window — both visually in the slot grid and on final submission.
- **My Bookings (`#bookings`)**: View upcoming, past, and cancelled reservations, cancel active bookings to release slots immediately, rebook venues, or remove cancelled records.
- **Admin Panel (`#admin`)**: Add new sports facilities with custom rates, hours, amenities, and preset photography; remove existing facilities (automatically cancelling any upcoming bookings); view all stored reservations; or restore demo data.
- **Persistent Storage**: All facilities and bookings are saved in browser `localStorage` and stay synchronized across open tabs via the `storage` event.
- **Responsive Design**: Clean layouts across mobile, tablet, and desktop with accessible custom modals and toast notifications.

## Project Structure

```text
community-sports-booking/
├── index.html       # Single-page app markup & accessible modal structure
├── styles.css       # Design tokens, responsive grids & micro-interactions
├── app.js           # State management, conflict engine & localStorage layer
├── assets/          # Optimized local photography for hero and sports venues
└── README.md        # Usage and GitHub Pages deployment guide
```

## Run Locally

You can open `index.html` directly in any modern browser, or serve it with Python:

```bash
cd community-sports-booking
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a new GitHub repository and push the contents of this folder to the `main` branch.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Your booking app will be live at `https://<username>.github.io/<repo-name>/` within a minute.
