# 🚨 Geo-Aware Emergency Incident Reporting System

> A real-time, location-intelligent dispatch platform built on the MERN stack to minimize emergency response times through automated geo-tagging and smart spatial routing.

![Tech Stack: MERN](https://img.shields.io/badge/Tech_Stack-MERN-blue?style=flat-square&logo=react)
![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)
![Status: Active](https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square)

## 📖 Overview

This system modernizes traditional emergency reporting by bridging the gap between citizens and first responders. Instead of relying on manual address entries during high-stress situations, the platform automatically extracts precise GPS coordinates directly from uploaded scene photos (via EXIF metadata) or the browser's live HTML5 Geolocation API. 

The backend utilizes a spatial distance algorithm to instantly identify and assign the nearest active, on-duty officer to the scene, seamlessly generating turn-by-turn Google Maps navigation routes.

## ✨ Key Features

*   **Automated Geo-Tagging (`exif-js`):** Parses hidden Degrees/Minutes/Seconds (DMS) metadata from uploaded images and converts them to standard Decimal Degrees for database processing.
*   **Smart Dispatch Routing:** A custom backend algorithm that queries the database for all on-duty officers and dynamically assigns the incident to the closest responder based on spatial distance calculations.
*   **Dynamic Navigation Links:** Automatically constructs deep-link URLs (`https://www.google.com/maps/dir/?api=1&destination=LAT,LON`) to launch native turn-by-turn navigation on the assigned officer's device.
*   **Stateless JWT Authentication:** Implements highly secure, stateless sessions using JSON Web Tokens (JWT) with robust Role-Based Access Control (RBAC) across Citizens, Officers, and Admins.
*   **Secure Anonymous Reporting:** Features a strict privacy layer that conditionally strips User IDs and identifying metrics from payloads before MongoDB insertion to protect whistleblowers.

## 🛠️ Technical Architecture

### Tech Stack
*   **Frontend:** React.js, Tailwind CSS, `exif-js` (Client-side metadata extraction)
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB, Mongoose ORM (utilizing `ObjectId` referencing for relational data mapping)

### System Workflow
1.  **Report:** Citizen uploads an image and submits a report.
2.  **Extract:** React frontend parses EXIF data for Lat/Lon coordinates to save server bandwidth.
3.  **Process:** Node.js backend receives the payload and queries MongoDB for `status: on_duty` officers.
4.  **Dispatch:** Server calculates the shortest distance and locks the `assigned_officer_id` to the incident.
5.  **Navigate:** System returns a generated Google Maps URL to the frontend for immediate deployment.

## 🚀 Installation & Setup

### Prerequisites
*   Node.js (v14 or higher)
*   MongoDB (Local instance or MongoDB Atlas cluster)

### 1. Clone the Repository
```bash
git clone https://github.com/vikashmain/Emergency-Reporting-System
cd Emergency-Reporting-System

### 2. Backend Setup
First, install the backend dependencies
cd backend
npm install

### 3. Environment Variables
Create a .env file in the backend directory and configure the following variables:
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_super_secret_jwt_key

### 4. Start Backend Server
Start the backend server:
npm run dev

### 5. Frontend Setup
First, install the frontend dependencies
cd frontend
npm install

### 6. Start Frontend Server
Start the React development server:
  npm start
