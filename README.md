# Real-Time Chat Application 🚀

A scalable and production-ready real-time chat platform built using a Microservices Architecture with the MERN stack. The application enables instant messaging, secure authentication, media sharing, and asynchronous event-driven communication while maintaining high scalability, fault isolation, and modularity.

---

## 📌 Project Overview

This project demonstrates the implementation of modern distributed system principles by decomposing the application into independent microservices. Each service is responsible for a specific business capability and communicates through RabbitMQ, enabling loose coupling and better scalability.

The application supports real-time one-to-one messaging, media sharing, secure authentication, caching, and cloud-based deployment.

---

## ✨ Key Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Secure user registration and login
- Protected routes and role-based authorization
- Password hashing using bcrypt
- API rate limiting to prevent abuse and brute-force attacks

### 💬 Real-Time Messaging
- Instant message delivery using Socket.io
- Live online/offline user status
- Typing indicators
- Message read receipts
- Persistent chat history

### 📁 Media Sharing
- Upload and share images
- Upload videos and documents
- Cloud-based storage using Cloudinary
- Optimized media delivery

### ⚡ Performance Optimization
- Redis caching for frequently accessed data
- Reduced database load
- Faster response times
- Improved application scalability

### 🔄 Event-Driven Communication
- RabbitMQ message broker integration
- Asynchronous processing
- Reliable inter-service communication
- Decoupled service architecture

### ☁ Cloud Deployment
- Dockerized microservices
- AWS EC2 deployment
- AWS CloudFront for frontend content delivery
- Scalable production architecture

---

# 🏗 Microservices Architecture

The application is divided into independent services:

## 1. Authentication Service

Responsibilities:

- User Registration
- User Login
- JWT Token Generation
- Authentication Middleware
- User Authorization
- Password Security

Technologies:

- Node.js
- Express.js
- MongoDB
- JWT
- bcrypt

---

## 2. Chat Service

Responsibilities:

- Message Processing
- Chat History Management
- Conversation Management
- Real-Time Message Storage
- Socket Events Handling

Technologies:

- Node.js
- Express.js
- MongoDB
- Socket.io

---

## 3. Media Service

Responsibilities:

- File Upload Management
- Image Processing
- Video Uploads
- Cloudinary Integration
- Media Metadata Management

Technologies:

- Node.js
- Express.js
- Cloudinary

---

## 4. Notification Service

Responsibilities:

- Event Consumption
- User Notifications
- Queue Processing
- Real-Time Event Broadcasting

Technologies:

- Node.js
- RabbitMQ
- Socket.io

---

# 🔄 Communication Flow

1. User authenticates through Authentication Service.
2. JWT token is generated and returned.
3. User establishes Socket.io connection.
4. Message is sent to Chat Service.
5. Chat Service stores message in MongoDB.
6. Event is published to RabbitMQ.
7. Notification Service consumes the event.
8. Receiver gets real-time notification.
9. Media files are uploaded to Cloudinary and shared through chat.

---

# 🧱 System Architecture

Frontend (React.js)
        │
        ▼
   API Gateway
        │
 ┌──────┼──────┐
 ▼      ▼      ▼
Auth   Chat   Media
Service Service Service
        │
        ▼
 RabbitMQ Broker
        │
        ▼
 Notification Service

Infrastructure:

- MongoDB
- Redis
- Cloudinary
- Docker
- AWS EC2
- AWS CloudFront

---

# 🛠 Technology Stack

## Frontend

- React.js
- Context API / Redux
- Axios
- Socket.io Client
- Tailwind CSS / CSS

## Backend

- Node.js
- Express.js
- Socket.io
- JWT
- bcrypt

## Database

- MongoDB

## Cache Layer

- Redis

## Messaging Queue

- RabbitMQ

## Media Storage

- Cloudinary

## DevOps & Cloud

- Docker
- Docker Compose
- AWS EC2
- AWS CloudFront
- GitHub

---

# 🚀 Deployment Architecture

Frontend:
- React Application
- AWS CloudFront

Backend:
- Docker Containers
- AWS EC2 Instances

Data Layer:
- MongoDB
- Redis

Storage:
- Cloudinary

Communication:
- RabbitMQ

---

# 🔒 Security Features

- JWT Authentication
- Password Hashing
- Protected APIs
- Secure HTTP Headers
- Rate Limiting
- Input Validation
- CORS Protection
- Environment Variable Management

---

# 📊 Scalability Features

- Independent Microservice Deployment
- Horizontal Service Scaling
- Event-Driven Architecture
- Redis-Based Caching
- Stateless Authentication
- Containerized Infrastructure
- Decoupled Service Communication

---

# 📂 Project Structure

```text
chat-app-microservices/
│
├── frontend/
│
├── backend/
│   ├── auth-service/
│   ├── chat-service/
│   ├── media-service/
│   └── notification-service/
│
├── docker-compose.yml
├── .env.example
└── README.md
```

# ⚙️ Local Setup

### Clone Repository

```bash
git clone https://github.com/your-username/chat-app-microservices.git
```

### Install Dependencies

```bash
cd frontend
npm install

cd ../backend/auth-service
npm install

cd ../chat-service
npm install

cd ../media-service
npm install

cd ../notification-service
npm install
```

### Start Services

```bash
docker-compose up --build
```

### Run Application

```bash
Frontend:
http://localhost:3000

Backend:
http://localhost:5000
```

---

# 🎯 Learning Outcomes

Through this project:

- Designed distributed systems using Microservices Architecture
- Implemented event-driven communication using RabbitMQ
- Built real-time applications with Socket.io
- Implemented Redis caching strategies
- Integrated cloud storage with Cloudinary
- Containerized services using Docker
- Deployed production workloads on AWS
- Applied authentication and authorization best practices
- Improved scalability and fault tolerance through service isolation

---

# 👨‍💻 Author

Samarth Patil

Cloud & DevOps Engineer | Full Stack Developer | AWS Enthusiast
