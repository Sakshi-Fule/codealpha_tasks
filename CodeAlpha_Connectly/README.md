# 📱 Connectly – Social Media Platform

A full-stack social media web application built using Node.js, Express.js, EJS, MySQL, HTML, CSS and JavaScript.

## 📌 Project Overview

Connectly is a mini social media platform that allows users to create profiles, share posts, interact with other users and manage their social connections.

The application includes user authentication, posts, comments, likes, follow requests, notifications, profile management and search functionality.

## ✨ Features

### 👤 User Features

- User Registration
- User Login and Logout
- Secure Password Hashing
- User Profiles
- Edit Profile
- Profile Bio
- Profile Picture
- Search Users

### 📝 Post Features

- Create Posts
- Image Posts
- Video Posts
- Public Posts
- Followers-only Posts
- Delete Posts
- View Posts in Feed

### 💬 Social Features

- Like and Unlike Posts
- Add Comments
- Follow Users
- Follow Requests
- Accept Follow Requests
- Ignore Follow Requests
- Follow Back
- Followers and Following

### 🔔 Notification Features

- Follow Request Notifications
- Follow Accepted Notifications
- Follow Back Notifications
- Unread Notification Count
- Notification Read Status

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- EJS
- MySQL
- MySQL2
- Express Session
- BcryptJS
- Multer
- Dotenv
- Font Awesome

## 📂 Project Structure

```text
Connectly/
│
├── config/
│   └── db.js
│
├── database/
│   └── social_media_db.sql
│
├── public/
│   ├── css/
│   ├── js/
│   └── uploads/
│
├── routes/
│   ├── auth.js
│   ├── posts.js
│   ├── profile.js
│   └── search.js
│
├── views/
│   ├── partials/
│   ├── feed.ejs
│   ├── profile.ejs
│   ├── notifications.ejs
│   └── ...
│
├── .env
├── .gitignore
├── app.js
├── package.json
├── package-lock.json
└── README.md
```

---

## ⚙️ Requirements

Before running the project, install:

- Node.js
- MySQL
- XAMPP or another MySQL server
- VS Code

## 🚀 Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project

```bash
cd Connectly
```

### 3. Install dependencies

```bash
npm install
```

### 4. Setup the Database

Create a MySQL database named:

```text
social_media_db
```

Import the SQL file located at:

```text
database/social_media_db.sql
```

### 5. Configure Environment Variables

Create a `.env` file in the project root:

```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=social_media_db
DB_PORT=3306

SESSION_SECRET=your_session_secret
```

> Do not upload the `.env` file to GitHub.

### 6. Start the Application

```bash
node app.js
```

The application will run at:

```text
http://localhost:3000
```

## 🗄️ Database

The project uses MySQL for storing:

- Users
- Posts
- Comments
- Likes
- Followers
- Follow Requests
- Notifications

The database setup file is available in:

```text
database/social_media_db.sql
```

## 🔒 Security

Sensitive configuration such as:

- Database credentials
- Session secret

is stored in `.env` and excluded from GitHub using `.gitignore`.

Passwords are securely hashed using bcrypt before being stored in the database.

## 👩‍💻 Project

Developed as part of the CodeAlpha Full Stack Development Internship.

**CodeAlpha Task 2 – Social Media Platform**

---

⭐ Thank you for checking out Connectly!