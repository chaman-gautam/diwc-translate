# DiWebConsultix Document Translation Portal

A web-based document translation platform built with **Django REST Framework** and **Next.js**. The application is designed to provide users with a streamlined experience for accessing document translation services.

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

### Backend

- Python 3.12
- Django 5.2
- Django REST Framework
- django-allauth

### Infrastructure & Services

- PostgreSQL 16
- Redis
- MinIO (object storage)
- Mailpit (email testing)
- Docker Compose

## Project Structure

```text
diwc-translate/
│
├── apps/
│   └── web/                  # Next.js frontend
│       ├── src/
│       │   ├── app/          # Application routes
│       │   ├── components/   # Reusable UI components
│       │   └── lib/          # API and utility functions
│       ├── package.json
│       └── next.config.ts
│
├── backend/
│   ├── src/
│   │   ├── common/           # Shared backend utilities
│   │   ├── config/           # Django configuration
│   │   ├── core/             # Main application
│   │   └── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Application User Types

The application follows three user types:

| User Type | Description                                |
| --------- | ------------------------------------------ |
| Guest     | Unauthenticated visitor                    |
| User      | Registered individual account              |
| Admin     | Administrative access through Django Admin |

## Current Development

The project currently includes:

- User registration and authentication
- Email verification
- Login and logout
- Forgot-password and password-reset flows
- Frontend dashboard foundation
- Reusable UI component system
- Django REST API foundation
- Backend database integration
- Docker-based development infrastructure

Additional document translation workflows and platform capabilities are under development.

## Prerequisites

Install the following before setting up the project:

- Git
- Docker Desktop or Docker Engine with Docker Compose
- Node.js and npm
- Python 3.12
- PostgreSQL-compatible database support

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/chaman-gautam/diwc-translate.git
cd diwc-translate
```

### 2. Configure environment variables

Use the provided backend environment template:

```bash
cp backend/.env.example backend/.env
```

Update the environment variables according to your local configuration.

**Important:** Never commit `.env` files, passwords, API keys, or other secrets.

### 3. Start infrastructure services

```bash
docker compose up -d
```

### 4. Set up the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Run Django migrations and start the development server after configuring the database:

```bash
cd src
python manage.py migrate
python manage.py runserver
```

### 5. Set up the frontend

Open another terminal:

```bash
cd apps/web
npm install
npm run dev
```

The frontend development server runs at:

```text
http://localhost:3000
```

Backend and infrastructure configuration may require environment-specific adjustments before all services can run together.

## Development Guidelines

- Keep frontend components reusable and maintainable.
- Keep API and business logic in the Django backend.
- Use environment variables for sensitive configuration.
- Follow the existing Django models and migration history.
- Do not introduce team-based accounts or additional user roles.
- Use Django Admin for administrative account management.

## Repository

GitHub: https://github.com/chaman-gautam/diwc-translate

## License

This project is proprietary and maintained by DiWebConsultix. All rights reserved.
