# Client Lead Management System (Mini CRM)

## Task Information
- Track: Full Stack Web Development
- Track Code: FS
- Task Number: 02
- Repository: FUTURE_FS_02

## Project Overview
A complete CRM system for managing client leads from website contact forms. This tool helps businesses store leads, track their status, add follow-up notes, and convert them into clients.

## Features Implemented

Core Features:
- Admin Authentication - Secure login system
- Lead Management Dashboard - View all leads in one place
- Lead Status Tracking - New to Contacted to Converted
- Follow-up Notes System - Track conversation history
- Analytics Dashboard - Real-time stats
- Public Contact Form - Collect leads from website visitors

Advanced Features:
- Search Leads - Search by name or email
- Filter Leads - Filter by status
- Edit Lead Details - Update name, email, phone
- Delete Leads - Remove leads with notes
- Email Notifications - Instant email alerts
- Responsive Design - Works on desktop and tablet

CRUD Operations:
- CREATE: Add leads via contact form, Add follow-up notes
- READ: View leads, Search, Filter, Analytics stats
- UPDATE: Change lead status, Edit lead details
- DELETE: Remove leads with associated notes

## Tech Stack

Frontend:
- HTML5
- CSS3
- JavaScript
- Email.js

Backend:
- Node.js
- Express.js
- JWT for authentication

Database:
- MySQL
- MySQL2 Driver

## Project Structure

FUTURE_FS_02/
├── public/
│   ├── index.html
│   ├── login.html
│   ├── contact.html
│   ├── style.css
│   └── script.js
├── server.js
├── package.json
└── README.md

## Installation & Setup

Prerequisites:
- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- Git

Step 1: Clone the Repository
git clone https://github.com/YOUR_USERNAME/FUTURE_FS_02.git
cd FUTURE_FS_02

Step 2: Install Dependencies
npm install

Step 3: Set Up Database
Open MySQL and run these commands:

CREATE DATABASE crm_system;
USE crm_system;

CREATE TABLE admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE leads (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    source VARCHAR(50) DEFAULT 'website',
    status ENUM('new', 'contacted', 'converted') DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE notes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    lead_id INT NOT NULL,
    note TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);

INSERT INTO admins (username, password) VALUES ('Vinitha', 'Vinitha123');

Step 4: Configure Database Connection
Open server.js and update your MySQL password:
password: 'your_mysql_password'

Step 5: Start the Server
npm run dev

Step 6: Access the Application
Login Page: http://localhost:5000/login.html
Admin Dashboard: http://localhost:5000/index.html
Contact Form: http://localhost:5000/contact.html

Login Credentials:
Username: Vinitha
Password: Vinitha123

## Email Notifications Setup
1. Create account at https://www.emailjs.com/
2. Add your email service
3. Create email template
4. Update contact.html with your keys:
   SERVICE_ID: 'your_service_id'
   TEMPLATE_ID: 'your_template_id'

## Security Features
- JWT-based authentication
- Protected API routes
- Admin-only dashboard access
- Password-protected login

## API Endpoints
POST /api/login - Admin login
POST /api/leads - Create new lead
GET /api/leads - Get all leads (protected)
PUT /api/leads/:id - Update lead (protected)
DELETE /api/leads/:id - Delete lead (protected)
GET /api/leads/:id/notes - Get notes (protected)
POST /api/leads/:id/notes - Add note (protected)
GET /api/analytics - Get stats (protected)

## How to Use

For Visitors (Public):
1. Go to http://localhost:5000/contact.html
2. Fill name, email, phone, source
3. Submit - lead is saved

For Admin:
1. Login at http://localhost:5000/login.html
2. View all leads on dashboard
3. Use search/filter to find leads
4. Change lead status using dropdown
5. Click Notes button to add follow-up notes
6. Click Edit button to update details
7. Click Delete button to remove leads

## Author
Vinitha
Full Stack Web Development Track
Track Code: FS
Task: 02

## Date
March 2026

## License
ISC