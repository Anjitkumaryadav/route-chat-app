# Real-time Chat Application

A full-stack real-time chat application with user recommendations, friend management, and WebRTC audio/video calls.

## Features

- **User Authentication**: Signup, Login (JWT-based).
- **Recommendations**: Users are recommended based on matching Source and Destination.
- **Friend Management**: Send, accept, reject friend requests.
- **Real-time Chat**: Instant messaging using Socket.io.
- **WebRTC Calls**: Audio/Video calls between friends.
- **Responsive UI**: Built with React, Tailwind CSS, and Shadcn UI.

## Tech Stack

- **Backend**: NestJS, PostgreSQL, Sequelize, Socket.io, Passport JWT.
- **Frontend**: React, Vite, Tailwind CSS, Shadcn UI, Zustand, Socket.io-client, Simple-peer.
- **Infrastructure**: Docker, Docker Compose.

## Getting Started

### Prerequisites

- Node.js (v18+)
- Docker & Docker Compose

### Installation

1.  **Clone the repository** (if applicable).
2.  **Start Infrastructure**:
    ```bash
    docker-compose up -d postgres
    ```
3.  **Backend Setup**:
    ```bash
    cd backend
    npm install
    npm run start:dev
    ```
    The backend will run on `http://localhost:3000`.
    API Documentation: `http://localhost:3000/api`.

4.  **Frontend Setup**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    The frontend will run on `http://localhost:5173`.

## Usage

1.  Open `http://localhost:5173` in two different browsers or incognito windows.
2.  Signup as User A (Source: A, Destination: B).
3.  Signup as User B (Source: A, Destination: B).
4.  Login both users.
5.  User A should see User B in recommendations.
6.  Send friend request -> Accept.
7.  Start chatting or calling.

## License

MIT
