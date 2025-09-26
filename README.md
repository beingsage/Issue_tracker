# Issue Tracker Application

A full-stack Issue Tracker application with Python Flask backend and React frontend.

## Backend Setup

1. Install Python dependencies:
\`\`\`bash
pip install -r requirements.txt
\`\`\`

2. Run the backend server:
\`\`\`bash
python scripts/backend.py
\`\`\`

The backend will be available at `http://localhost:5000`

## API Endpoints

- `GET /health` - Health check
- `GET /issues` - Get all issues (supports search, filtering, sorting, pagination)
- `GET /issues/:id` - Get single issue
- `POST /issues` - Create new issue
- `PUT /issues/:id` - Update issue

## Frontend Setup

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

The frontend will be available at `http://localhost:3000`

## Features

- View, search, filter, and sort issues
- Create and update issues
- Pagination support
- Responsive design
- Real-time updates

## Sample Data

The backend includes sample issues for testing purposes.
