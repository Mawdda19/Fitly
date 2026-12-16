# Fitly

Fitly is a fashion shopping web application for women. It brings together a curated clothing and accessories catalog with personalized size guidance, product availability by size, wishlists, shopping carts, and checkout.

## Project Overview

The application is split into two parts:

- Frontend: a responsive, multi-page shopping experience with light and dark themes.
- Backend: a REST API that reads and writes application data in MongoDB.

Product images are stored as files under frontend/assets/images. Product documents store the image path or URL in the image field.

## Team Members

Replace the placeholders below with each team member's full name and student ID. Update the contribution column to match the final work completed by each person.

| No. | Full Name | Student ID | Main Contribution |
| --- | --- | --- | --- |
| 1 | Mawadda Karam Fathy | 2401248555 | Landing page and project setup |
| 2 | Hanaa Sherif Edris | 2401249723 | Sign up, sign in, and user account |
| 3 | Menna Mohamed Mahmoud | 2401246474 | Home, shop, and product listing |
| 4 | Mariam Mohammad Ezzat | 2401242374 | Product details |
| 5 | Mariam Mohamed Mohamed | 2401245455 | Wishlist |
| 6 | Nadia Ibrahim Shaaban | 2401245689 | Cart and checkout |
| 7 | Malak Ahmed Farouk | 2401247931 | Profile, product management, integration, and documentation |

## Features

- Browse and search the product catalog by category.
- View product details, sizes, and stock availability.
- Get size guidance based on profile measurements and fit preference.
- Save products to a personal wishlist.
- Add products and sizes to a persistent cart, update quantities, and check out.
- Manage products through the Manage page.
- Use the interface in light or dark theme.
- Browse a varied Explore feed as a guest and personalized recommendations when signed in.

## Technology Stack

### Frontend

- HTML5
- CSS3 with responsive layouts and light/dark theme variables
- Vanilla JavaScript
- Fetch API for backend requests

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- CORS
- dotenv

## Project Structure

    Fitly/
    ├── backend/
    │   ├── models/          MongoDB schemas
    │   ├── routes/          Profile and order routes
    │   ├── data.js          Initial product catalog
    │   ├── seed.js          Seeds or updates products in MongoDB
    │   ├── server.js        Express API and server startup
    │   ├── package.json
    │   └── .env.example
    ├── frontend/
    │   ├── assets/images/   Product and page images
    │   ├── css/             Page styles and theme variables
    │   ├── js/              Frontend behavior and API integration
    │   ├── pages/           Explore, details, account, cart, and other pages
    │   └── index.html       Landing page
    ├── .gitignore
    └── README.md

## Requirements

Install the following before running the project:

- Node.js and npm
- A MongoDB database, either a MongoDB Atlas cluster or a local MongoDB server
- A local static web server for the frontend, such as the Live Server extension in Visual Studio Code
- Order checkout uses MongoDB transactions. A local MongoDB setup must run as a replica set; MongoDB Atlas supports this deployment mode.

## Setup and Run

### 1. Configure the backend

Open a terminal in the project root, then run:

    cd backend
    npm install
    Copy-Item .env.example .env

Open backend/.env and set the values for your environment:

    PORT=5000
    MONGO_URI=your_mongodb_connection_string

Keep the real .env file private. It is excluded by .gitignore and must not be committed.

### 2. Seed the product catalog

From the backend directory, run:

    npm run seed

The seed script reads backend/data.js and upserts products by productId. It is safe to run again to refresh the seeded catalog.

### 3. Start the API

From the backend directory, run:

    npm run dev

The API starts at http://localhost:5000 after connecting to MongoDB. The terminal should report that MongoDB connected successfully.

For a regular start without nodemon, use:

    npm start

### 4. Serve the frontend

Use a second terminal or Visual Studio Code Live Server to serve the frontend directory. Open frontend/index.html with Live Server.

Do not open the pages directly with a file:// URL. The frontend uses fetch requests to the API and needs to be served over HTTP.

The frontend uses http://localhost:5000 as its default API address. Set window.FITLY_API_BASE before the page scripts load if a different API URL is needed.

## Database Collections

Mongoose creates and uses the following collections:

- products: product details, categories, sizes, stock, and image paths/URLs.
- users: account information, fit measurements, interests, and cart items.
- wishlists: saved product IDs and selected sizes for each user.
- orders: completed order items, totals, delivery information, and status.

## API Routes

The API base URL is http://localhost:5000. Cart, wishlist, and authenticated profile routes use the x-user-id request header with the signed-in user's MongoDB ID.

### General and products

| Method | Route | Description |
| --- | --- | --- |
| GET | / | API health message and product endpoint link |
| GET | /api/products | List products; supports category, search, and landing query filters |
| GET | /api/products/:id | Get one product by MongoDB ID or productId |
| POST | /api/products | Create a product |
| PUT | /api/products/:id | Update a product |
| DELETE | /api/products/:id | Delete a product |

### Accounts and fit profiles

| Method | Route | Description |
| --- | --- | --- |
| POST | /api/users/register | Create a user account |
| POST | /api/users/login | Sign in and return the user profile |
| GET | /api/users | List users without password fields |
| GET | /api/users/:id | Get a user profile |
| PUT | /api/users/:id | Update profile fields such as measurements and interests |
| POST | /api/users/:id/cart | Add an item to the user's cart using the legacy user-scoped route |
| PUT | /api/users/:id/account | Update the signed-in user's name and/or email |
| PUT | /api/users/:id/password | Change the signed-in user's password |

### Wishlist

Wishlist routes require the x-user-id header.

| Method | Route | Description |
| --- | --- | --- |
| GET | /api/wishlist | Get the signed-in user's wishlist |
| POST | /api/wishlist | Add a product and optional size to the wishlist |
| PUT | /api/wishlist/:productId | Update the selected size for a wishlist product |
| DELETE | /api/wishlist/:productId | Remove a product from the wishlist |

### Cart

Cart routes require the x-user-id header.

| Method | Route | Description |
| --- | --- | --- |
| GET | /api/cart | Get the signed-in user's cart |
| POST | /api/cart | Add a product and size; merges quantity for an existing product/size |
| PUT | /api/cart/:productId | Set the quantity for a product and size |
| DELETE | /api/cart/:productId?size=M | Remove one product/size line |
| DELETE | /api/cart | Clear the signed-in user's cart |

### Orders

| Method | Route | Description |
| --- | --- | --- |
| POST | /api/orders | Validate stock, create an order, and reserve inventory |
| GET | /api/orders | List the signed-in user's orders; supports an optional status filter |

## Screenshots

The submission checklist asks for screenshots of the main pages in both light and dark themes. Add the screenshots under docs/screenshots/ and update this table before submission.

| Page | Light Theme Screenshot | Dark Theme Screenshot |
| --- | --- | --- |
| Landing | docs/screenshots/landing-light.png | docs/screenshots/landing-dark.png |
| Explore | docs/screenshots/explore-light.png | docs/screenshots/explore-dark.png |
| Product Details | docs/screenshots/details-light.png | docs/screenshots/details-dark.png |
| Sign Up / Sign In / Fit Profile | docs/screenshots/account-light.png | docs/screenshots/account-dark.png |
| Wishlist | docs/screenshots/wishlist-light.png | docs/screenshots/wishlist-dark.png |
| Cart / Checkout | docs/screenshots/cart-light.png | docs/screenshots/cart-dark.png |
| Profile / Manage | docs/screenshots/profile-manage-light.png | docs/screenshots/profile-manage-dark.png |