# CommunityHub Team Project - RentSmart

**Live demo:** https://iyf-s12-communityhub-team-sketch-al.vercel.app/

## What is a CommunityHub?

A CommunityHub is a web platform where people who share a place or interest meet online. Members create an account, share information, search for what they need and talk to each other. A normal website only shows content from its owner. In a hub, the members create the content.

Typical parts of a CommunityHub:
- **Accounts:** register and log in
- **Profiles:** each member has their own page
- **Posts:** members share information
- **Comments:** members reply to each other
- **Search:** members find what they need quickly

## How is RentSmart a CommunityHub?

RentSmart is our CommunityHub for housing. The community is people who offer and look for rental houses in the same area.

| CommunityHub part | How RentSmart does it |
|---|---|
| Accounts | Renters and landlords register and log in |
| Profiles | Each member has a profile page |
| Posts | Landlords post vacant houses with photo, price, area, bedrooms and contact |
| Comments | Renters ask questions and reply under a listing |
| Search | Renters filter listings by house type, location and price |
| Shared data | Listings are saved in MongoDB, so every member sees the same houses |

Because members both post and browse, the platform grows with its community.

## The Problem
Searching for a house requires physical searching from house to house, looking at adverts and social media postings. It is slow, tiring, and you still may not find what you want.

## The Solution
RentSmart eases the search by showing the types of houses a person wants, in the location they want, with a description and the price. No more moving house to house to ask.

## What RentSmart Does
- **For renters:** search by house type, location and price, and see the description, photos and price before you visit.
- **For landlords:** post and manage houses in one place.

## Features
- Register and login
- User profiles
- Browse rental listings with photo, price, area and bedrooms
- Search and filter listings by area
- Post a new listing from a form
- Comments on listings
- Responsive layout for phones and laptops

## Sample Listings

These are sample listings that show how RentSmart displays houses. The images are placeholders and the prices are examples.

| Photo | Type | Area | Rent |
|---|---|---|---|
| <img src="https://placehold.co/600x400/e8f1ec/13261f?text=Single+Room+%7C+Ksh+5%2C000" alt="Single room" width="220"> | Single room | Kahawa West, Nairobi | Ksh 5,000 / month |
| <img src="https://placehold.co/600x400/e8f1ec/13261f?text=Bedsitter+%7C+Ksh+9%2C000" alt="Bedsitter" width="220"> | Bedsitter | Roysambu, Nairobi | Ksh 9,000 / month |
| <img src="https://placehold.co/600x400/e8f1ec/13261f?text=1+Bedroom+%7C+Ksh+15%2C000" alt="One bedroom" width="220"> | One bedroom | Kahawa West, Nairobi | Ksh 15,000 / month |
| <img src="https://placehold.co/600x400/e8f1ec/13261f?text=Apartment+%7C+Ksh+45%2C000" alt="Apartment" width="220"> | 2-bedroom apartment | Kilimani, Nairobi | Ksh 45,000 / month |

## Tech Stack
- **Frontend:** React with Vite, CSS
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Testing:** Automated tests in `backend/test` and `backend/tests`
- **Deployment:** Vercel (frontend), Render (backend)

## Getting Started
```bash
git clone https://github.com/SketchAlien/iyf-s12-communityhub-team-SketchAlien.git
cd iyf-s12-communityhub-team-SketchAlien
```

**Backend**
```bash
cd backend
npm install
cp .env.example .env   # then fill in your values
npm start
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

### Environment variables
| Variable | Where | Purpose |
|---|---|---|
| `VITE_API_URL` | frontend | Backend base URL, without `/api` |
| `MONGODB_URI` | backend | MongoDB connection string |
| `JWT_SECRET` | backend | Random signing secret of at least 32 characters |
| `JWT_EXPIRES_IN` | backend | Token lifetime (defaults to `7d`) |
| `PORT` | backend | HTTP port (defaults to `3000`) |
| `FRONTEND_URL` | backend | Deployed frontend origin allowed by CORS |

Protected API operations require the bearer token returned by login. Only landlord accounts can create listings; listing owners can update or delete their listings, and comment owners can delete their comments. Public profile responses omit email and phone; authenticated users can request contact details for profiles linked to their account.

## Project Structure

```
iyf-s12-communityhub-team-SketchAlien/
├── backend/
│   ├── models/               Mongoose models (database shapes)
│   ├── routes/               API routes
│   ├── src/                  Backend source code
│   ├── test/                 Backend tests
│   ├── tests/                Backend tests
│   ├── .env.example          Backend variables (names only)
│   ├── DEPLOYMENT.md         How the backend is deployed
│   ├── WIRING.md             How the parts are connected
│   ├── package.json
│   ├── package-lock.json
│   └── server.js             Starts the Express server
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Auth/             Login and register screens
│   │   ├── assets/           Images
│   │   ├── components/
│   │   │   ├── PostsSection/
│   │   │   │   ├── PostsSection.jsx   Listings, post form and search
│   │   │   │   └── Posts.css          Styles for the posts page
│   │   │   ├── Comment.jsx
│   │   │   ├── Comment.css
│   │   │   ├── Navbar.jsx
│   │   │   └── styles.css
│   │   ├── pages/
│   │   ├── App.jsx           Main component that joins all the parts
│   │   ├── App.css
│   │   ├── Profile.jsx
│   │   ├── Profile.css
│   │   ├── ResponsiveUI.jsx
│   │   ├── ResponsiveUI.css
│   │   ├── index.css
│   │   └── main.jsx          Starts the React app
│   ├── .env.example          Frontend variables, such as VITE_API_URL
│   ├── index.html
│   ├── eslint.config.js
│   └── package.json
├── .env.example
├── .gitignore
├── render.yaml               Backend hosting settings
├── CONTRIBUTORS.md           Who built which slice
├── TEAMGUIDE.md
└── README.md
```

For deployment steps see [backend/DEPLOYMENT.md](backend/DEPLOYMENT.md), and for how the parts connect see [backend/WIRING.md](backend/WIRING.md).

**Folder rules we follow:**
- Component folders have no spaces in their names, for example `PostsSection`, because deployed servers treat file names strictly.
- A component and its CSS file sit in the same folder, so `import './Posts.css'` works.
- Secrets live in `.env` files that are never committed. `.env.example` shows only the variable names.

## Team and Slices

| Slice | Feature | Owner | GitHub | What it does |
|---|---|---|---|---|
| 1 | Setup | Benny (Team Lead) | @SketchAlien | Creates the project, repository and folder structure the team builds on |
| 2 | Responsive UI | Philken | @oluochfilken | Landing page, navbar and layout that work on phones and laptops |
| 3 | Register/Login UI | Rahab | @rahabkungu | Registration and login screens where users enter their details |
| 4 | Auth API | Hannah | @Hannah0611 | Backend routes that create accounts and log users in |
| 5 | Profile Page UI | Ivy | @ivyrains12345 | The page where a user sees their profile |
| 6 | Profile API | Eunice | @mwanzoidaya-hue | Backend routes that save and return profile data |
| 7 | Posts UI | Grace | @gracesaigilu | Listing cards, post form and search by area, with photo, bedrooms, price and contact |
| 8 | Listings API | Wycliffe | @wycliffe12 | Backend routes to save and fetch listings, and connecting them to the frontend |
| 9 | Comments UI | Beatrice | @beatrice77 | Comment box and comment list under posts |
| 10 | Comments API | Zubeda | @zubedahassan01-creator | Backend routes that save and return comments |
| 11 | Database/Deployment | Collins | @Collinsmwenda2006 | MongoDB database and putting the app online |
| 12 | Tests | Benny (Team Lead) | @SketchAlien | Automated tests that check the app still works after changes |

See [CONTRIBUTORS.md](CONTRIBUTORS.md) for each member's pull requests.

## My Contribution - Slice 7 (Posts UI)
**Grace Kaisai Saigilu** (@gracesaigilu)
- Built `PostsSection.jsx` and `Posts.css`: listing cards with photo, price, area, bedrooms, description and contact.
- Added the "Post a vacant house" form, using controlled inputs and React state.
- Added search by area and title.
- Opened PR #19 (merged) and reviewed PR #20.

**What I learned:** I fixed a wrong import path, a folder name with a space and a merge conflict in `App.jsx` after code review feedback.
