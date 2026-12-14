# Stayly: Airbnb Clone (MERN Stack)

Capstone project, Module 8. Users can list properties, search and filter places, book stays with an availability check, and manage everything from a dashboard.

## Tech stack
- **Frontend:** React.js, React Router, Axios, Tailwind CSS (via Vite)
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Extras:** JWT auth, Multer image uploads, Dotenv

## Feature checklist (from the project PDF)
| Requirement | Where |
|---|---|
| User authentication (sign up, login, JWT session) | `server/routes/auth.js`, `client/src/context/AuthContext.jsx` |
| Property listings: add, update, delete with image upload | `server/routes/properties.js`, `client/src/pages/PropertyForm.jsx` |
| Search & filters (location, type, price, guests, bedrooms, dates) | `GET /api/properties`, `client/src/pages/Home.jsx` |
| Booking with date selection and availability check | `server/routes/bookings.js`, `client/src/pages/PropertyDetails.jsx` |
| User dashboard (trips, reservations, listings) | `client/src/pages/Dashboard.jsx` |
| Responsive design (mobile, tablet, desktop) | Tailwind responsive classes throughout |

## Run it in VS Code
Prerequisites: Node.js 18+ and MongoDB running locally (or a MongoDB Atlas URI).

1. Open the `airbnb-clone` folder in VS Code and open a terminal.
2. Install everything: `npm run install:all`
3. Edit `server/.env` if needed (`MONGO_URI`, `JWT_SECRET`). Defaults point to local MongoDB.
4. Add sample data (optional): `npm run seed`
5. Start the API in one terminal: `npm run server` (http://localhost:5000)
6. Start the website in a second terminal: `npm run client` (http://localhost:5173)

Demo logins after seeding: `host@stayly.dev` and `guest@stayly.dev`, password `password123`.

## API (test with Postman)
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | no | Create account |
| POST | /api/auth/login | no | Log in, returns JWT |
| GET | /api/auth/me | yes | Current user |
| GET | /api/properties | no | Search. Query: location, type, minPrice, maxPrice, guests, bedrooms, checkIn, checkOut, sort |
| GET | /api/properties/:id | no | Listing details |
| GET | /api/properties/:id/availability | no | Booked date ranges |
| GET | /api/properties/mine | yes | My listings |
| POST | /api/properties | yes | Create (multipart, field `images`) |
| PUT | /api/properties/:id | yes | Update (owner only) |
| DELETE | /api/properties/:id | yes | Delete (owner only) |
| POST | /api/bookings | yes | Book: propertyId, checkIn, checkOut, guests |
| GET | /api/bookings/mine | yes | My trips |
| GET | /api/bookings/hosting | yes | Reservations on my listings |
| PATCH | /api/bookings/:id/cancel | yes | Cancel (guest or host) |

Send the token as `Authorization: Bearer <token>`.

## Notes
- Uploaded images are saved in `server/uploads/` with Multer. To use Cloudinary instead, swap the storage in `server/middleware/upload.js` with `multer-storage-cloudinary`.
- Prices are in INR.


// for running this change the directory first = cd airbnb-clone
dir
// then run npm run server and in second terminal run npm run client
// then open the given link to access or after connecting both command open this link = http://localhost:5173/ 
// and for accenssing the database on  chrome open the mongodb atlas website 
// for stop running press ctrl+c

// Don't run npm run seed again unless you want a reset. It deletes everything in the database and puts the 8 sample listings back, so any bookings, new users and listings you made would be lost.
