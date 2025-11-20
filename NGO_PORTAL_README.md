# NGO Disaster Response Portal

## Overview
A comprehensive NGO disaster response portal that provides role-based access control and specialized tools for emergency response organizations.

## Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- 5 role-based access levels:
  - **Organization Admin**: Full system access
  - **Operations Coordinator**: Operations management and coordination
  - **Field Lead**: Field operations and volunteer management
  - **Data Officer**: Analytics and data management
  - **Viewer**: Read-only access

### 📋 Triage System
- Real-time request queue management
- Priority assignment and validation
- Request assignment to volunteers
- Status tracking and updates

### 👥 Volunteer Management
- Volunteer pool overview
- Nearby volunteer search (geolocation-based)
- Skill-based filtering and matching
- Real-time availability tracking

### 🗺️ Interactive Maps
- Google Maps integration
- Real-time request and volunteer markers
- Filtering by status, priority, and type
- Geographic clustering and boundaries

### 📊 Analytics Dashboard
- KPI tracking and monitoring
- Performance metrics and trends
- Export functionality (JSON, CSV, PDF)
- Real-time alerts and insights

### 📱 Assignment Management
- Field volunteer assignment panel
- Check-in system with GPS tracking
- Status updates and progress tracking
- Emergency flagging

## Technical Stack

### Frontend
- React 18 with functional components and hooks
- React Router for navigation
- Context API for state management
- Google Maps JavaScript API
- CSS3 with responsive design

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- Socket.io for real-time updates
- JWT for authentication
- ES6 modules

### Database Schema
- **NGOUser**: User profiles and roles
- **NGO**: Organization details and settings
- **NGORequest**: Emergency requests and triage
- **VolunteerAssignment**: Task assignments and tracking

## Getting Started

### Prerequisites
- Node.js 16+
- MongoDB
- Google Maps API key

### Installation

1. **Backend Setup**
```bash
cd backend
npm install
```

2. **Frontend Setup**
```bash
cd frontend
npm install
```

3. **Environment Variables**
Create `.env` file in backend:
```env
MONGODB_URI=mongodb://localhost:27017/disaster_manager
JWT_SECRET=your_jwt_secret_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here
PORT=5000
```

4. **Start Development**
```bash
# Backend
cd backend && npm start

# Frontend
cd frontend && npm run dev
```

## API Endpoints

### Authentication
- `POST /api/ngo/auth/register` - Register new user
- `POST /api/ngo/auth/login` - User login
- `GET /api/ngo/auth/profile` - Get user profile

### Requests
- `GET /api/ngo/requests/triage` - Get triage queue
- `PUT /api/ngo/requests/:id/priority` - Update request priority
- `POST /api/ngo/requests/:id/assign` - Assign request to volunteer

### Volunteers
- `GET /api/ngo/volunteers/pool` - Get volunteer pool
- `GET /api/ngo/volunteers/nearby` - Get nearby volunteers
- `POST /api/ngo/volunteers/:id/assign` - Assign volunteer to task

### Analytics
- `GET /api/ngo/analytics` - Dashboard analytics
- `GET /api/ngo/analytics/export` - Export data

## Role Permissions

| Feature | Org Admin | Ops Coordinator | Field Lead | Data Officer | Viewer |
|---------|-----------|-----------------|------------|--------------|--------|
| Triage Queue | ✅ | ✅ | ✅ | ✅ | ❌ |
| Volunteer Management | ✅ | ✅ | ✅ | ❌ | ❌ |
| Analytics | ✅ | ✅ | ❌ | ✅ | ❌ |
| Organization Settings | ✅ | ❌ | ❌ | ❌ | ❌ |
| Assignment Panel | ✅ | ✅ | ✅ | ❌ | ❌ |

## Usage Examples

### Accessing NGO Portal
Navigate to `/ngo` in your application to access the NGO portal login.

### Creating Organization
Register as the first user to become Organization Admin, then set up your NGO profile.

### Managing Volunteers
Use the Volunteer Pool to view available volunteers, search by location, and assign to requests.

### Analytics
Access the Analytics Dashboard to monitor performance metrics, response times, and volunteer efficiency.

## Security Features
- JWT token authentication
- Role-based access control
- Protected routes
- Input validation
- Audit logging

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License
MIT License - see LICENSE file for details