# News Portal Web Application

## Project Overview
**Tech Stack:** Laravel (Backend API) + React (Frontend)
**Database:** MySQL
**Target Users:** Readers, Journalists, Editors, Admins

## Directory Structure
- `backend/`: Laravel API application
- `frontend/`: React frontend application

## Setup Instructions

### Backend (Laravel)
1. Navigate to `backend/` directory.
2. Run `composer install` (if not already done).
3. Copy `.env.example` to `.env` and configure database settings.
4. Run `php artisan key:generate`.
5. Run `php artisan migrate` to setup database tables.
6. Serve the API: `php artisan serve`.

### Frontend (React)
1. Navigate to `frontend/` directory.
2. Run `npm install` (if not already done).
3. Start the dev server: `npm run dev`.

## Core Features
- **Public:** News Feed, Article View, Search, Category/Filter, Comments, User Auth, Profile, Notifications.
- **Editor/Author:** Article Management (Create, Edit, Delete, Draft), Analytics.
- **Admin:** Article Moderation, User Management, Category Management, Comment Moderation, Dashboard, Settings.
