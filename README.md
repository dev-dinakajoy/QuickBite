# QuickBite

QuickBite is a responsive food delivery web application where users can explore restaurants, browse menus, add meals to their cart, and place food orders.

This project was built as a practical full-stack development project.

## Features

- Browse and search restaurants.
- View restaurant details and available menu items.
- Add and remove items from the shopping cart.
- Update item quantities.
- Restrict the cart to one restaurant at a time.
- User registration, login, and logout.
- Protected order placement.
- Simulated checkout (no real payment processing).
- View order history.

## Tech Stack

- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT and HTTP-only cookies
- **Icons:** Lucide React

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/dev-dinakajoy/QuickBite.git
cd QuickBite
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
AUTH_SECRET=your_secret_key
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Status

QuickBite is a demo project developed for learning and practicing full-stack web development.

**Note:** Checkout is simulated. No real payments are processed.

## License

This project is available for learning and educational purposes.