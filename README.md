# Roarsy — Store Rating Platform

Full-stack web app where users can rate stores. Built with **Express.js + PostgreSQL + Prisma** and **React + Tailwind CSS**.

<img src="frontend/public/preview.png" alt="Roarsy Preview" width="100%" style="border-radius:12px;box-shadow:0 2px 12px 0 #0002;margin-bottom:24px" />

## Prerequisites

- **Node.js** >= 18
- **PostgreSQL** installed locally (or a free cloud DB like [Neon](https://neon.tech))

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env        # edit DATABASE_URL to match your Postgres
npm install
npx prisma migrate dev      # creates tables
npm run db:seed             # seeds demo accounts
npm run dev                 # http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Seed Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@roarsy.local | Admin@123! |
| Store Owner | owner@roarsy.local | Admin@123! |
| Normal User | user@roarsy.local | Admin@123! |

## Tech Stack

- **Backend**: Express.js, TypeScript, Prisma, JWT, Zod, bcryptjs
- **Frontend**: React, TypeScript, React Router, Axios, Tailwind CSS, Vite
- **Database**: PostgreSQL
