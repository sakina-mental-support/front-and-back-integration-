# Sakina Backend Architecture

This document explains the architecture and folder structure of the Sakina backend application. The project follows a modular, layered architecture common in Node.js/Express applications, which helps separate concerns and makes the codebase easier to maintain and scale.

## Core Concepts

The architecture is primarily divided into three main layers:
1.  **Routes (Controllers):** Handle incoming HTTP requests and responses.
2.  **Services:** Contain the core business logic.
3.  **Models (Data Access Layer):** Define the data structure and interact with the MongoDB database.

## Folder Structure Breakdown

### `server.js` (Root Level)
This is the entry point of the application. Its main responsibilities are:
*   Configuring the Express server.
*   Setting up global middleware (like CORS and JSON parsing).
*   Connecting to the MongoDB database using Mongoose.
*   Registering the main application routes (e.g., mapping `/api/users` to the user routes file).
*   Starting the server to listen on a specific port.

### `models/`
This folder contains the Mongoose schemas and models.
*   **Purpose:** Defines the structure of the data stored in the database.
*   **What it does:** Each file here (e.g., `User.js`, `Mood.js`) dictates what fields an object has (like `name`, `email`, `password`), the data types of those fields, and any validation rules (e.g., required fields, unique constraints). It acts as the bridge between your Node.js code and the MongoDB collections.

### `routes/`
This folder acts as the routing layer or the "API Endpoints" definition.
*   **Purpose:** Maps specific HTTP requests (GET, POST, PUT, DELETE) and URLs to the corresponding service logic.
*   **What it does:** Files here (e.g., `userRoutes.js`, `exerciseRoutes.js`) define exactly what happens when a client hits a specific URL. For example, `router.post("/login", ...)` will extract the email and password from the request body and pass them to the `userService` to handle the actual login process. It handles the Request (`req`) and Response (`res`) objects.

### `services/`
This folder contains the core business logic of the application.
*   **Purpose:** Keeps the business rules separate from the routing logic and database models.
*   **What it does:** Files here (e.g., `userService.js`, `surveyService.js`) contain functions that perform the complex operations. For instance, the `userService.registerUser` function handles hashing the password, creating the user in the database, and generating a JWT token. By keeping this logic here, the `routes` files remain clean and focused only on accepting requests and returning responses.

### `middleware/`
This folder contains custom middleware functions.
*   **Purpose:** Functions that run *between* receiving a request and executing the final route handler.
*   **What it does:**
    *   **`authMiddleware.js`:** Checks if a user has a valid JWT token before allowing them to access protected routes (like viewing a profile).
    *   **`errorHandler.js`:** A central place to catch and format any errors that occur anywhere in the application, ensuring the client always receives a consistent error response instead of the server crashing.

## Request Lifecycle

1.  **Client Request:** The frontend (React/Vue app) sends an HTTP request (e.g., `POST /api/users/login`).
2.  **`server.js`:** Receives the request and routes it to `/routes/userRoutes.js`.
3.  **Route Match:** `userRoutes.js` matches the `/login` endpoint. It extracts data from the request.
4.  **Service Call:** The route calls `userService.loginUser(email, password)`.
5.  **Database Interaction:** `userService.js` uses the `User` model (from `models/User.js`) to find the user in the database.
6.  **Business Logic:** `userService.js` compares the passwords, generates a token if successful, and returns the result back to the route.
7.  **Response:** The route sends an HTTP response (success with token, or error) back to the client.
