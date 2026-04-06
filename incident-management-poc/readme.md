
# Incident Management POC

A full-stack incident management application with Jira integration for Oracle GBU.

## Features

- ✅ **Admin Authentication**: Secure JWT-based login system
- ✅ **Jira Integration**: Real-time incident data from Oracle Jira
- ✅ **Dynamic Dashboard**: View incident counts, severity breakdowns, and product metrics
- ✅ **Advanced Search**: Filter incidents by product, severity, and date range
- ✅ **Dark Theme UI**: Professional dark-themed interface
- ✅ **Responsive Design**: Works on all screen sizes

## Technology Stack

### Backend
- **Java 17** + **Spring Boot 3.2**
- **Spring Security** with JWT authentication
- **PostgreSQL** for user management
- **OkHttp** for Jira REST API integration

### Frontend
- **React 18** with **TypeScript**
- **Vite** for fast development
- **Axios** for HTTP requests
- **React Router** for navigation

### Database
- **PostgreSQL 15**

## Prerequisites

Before you begin, ensure you have the following installed:

- **Java 17** or higher
- **Node.js 18** or higher
- **PostgreSQL 15** or higher
- **Maven 3.6** or higher
- **Git**

## Project Structure

```
incident-management-poc/
├── backend/                # Spring Boot backend
│   ├── src/main/java/
│   │   └── com/oracle/incidentmgmt/
│   │       ├── config/     # Security & Jira config
│   │       ├── controller/ # REST API endpoints
│   │       ├── model/      # Data models
│   │       ├── repository/ # JPA repositories
│   │       ├── security/   # JWT & auth
│   │       └── service/    # Business logic
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
│
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # CSS styles
│   └── package.json
│
└── database/               # Database setup
    ├── migrations/         # SQL migrations
    ├── seeds/              # Seed data
    └── scripts/            # Setup scripts
```

## Setup Instructions

### 1. Database Setup

#### Step 1: Install PostgreSQL
```bash
# macOS (using Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Linux (Ubuntu/Debian)
sudo apt-get install postgresql-15
sudo systemctl start postgresql

# Verify installation
psql --version
```

#### Step 2: Create Database and Run Migrations
```bash
# Navigate to database scripts
cd incident-management-poc/database/scripts

# Make script executable
chmod +x setup_database.sh

# Run setup script
./setup_database.sh
```

**Note**: The default PostgreSQL user is `postgres`. If you have a different username/password, update the script or run manually:

```bash
# Manual setup
createdb -U postgres incident_mgmt
psql -U postgres -d incident_mgmt -f ../migrations/001_create_users_table.sql
psql -U postgres -d incident_mgmt -f ../seeds/001_seed_admin_user.sql
```

### 2. Backend Setup

#### Step 1: Configure Jira Integration

Edit `backend/src/main/resources/application.properties`:

```properties
# Update these values with your Jira credentials
jira.base.url=https://gbujira.oraclecorp.com
jira.personal.access.token=YOUR_JIRA_PERSONAL_ACCESS_TOKEN_HERE
```

**To get a Jira Personal Access Token:**
1. Go to your Jira account settings
2. Navigate to Security → Create and manage API tokens
3. Generate a new token
4. Copy and paste it into `application.properties`

#### Step 2: Update Database Credentials (if needed)

If your PostgreSQL credentials are different from defaults, update:

```properties
spring.datasource.username=your_postgres_username
spring.datasource.password=your_postgres_password
```

#### Step 3: Build and Run Backend

```bash
# Navigate to backend directory
cd incident-management-poc/backend

# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

**Verify backend is running:**
```bash
curl http://localhost:8080/api/auth/login
```

### 3. Frontend Setup

#### Step 1: Install Dependencies

```bash
# Navigate to frontend directory
cd incident-management-poc/frontend

# Install dependencies
npm install
```

#### Step 2: Configure API Endpoint (Optional)

The frontend is pre-configured to connect to `http://localhost:8080/api`.

If you need to change this, edit `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

#### Step 3: Run Frontend

```bash
# Start development server
npm run dev
```

The frontend will start on `http://localhost:3000`

### 4. Access the Application

1. Open your browser and go to: **http://localhost:3000**
2. Login with default credentials:
    - **Username**: `admin`
    - **Password**: `admin123`

## Usage Guide

### Dashboard
- View total incident count with product filtering
- See incidents by severity (Sev-1, Sev-2, etc.)
- Track RCA completion status
- View recent incidents (last 7 days)
- See incident breakdown by product

### Incident Search
- Filter by product (Aconex, P6, Unifier MT, etc.)
- Filter by severity
- Select date ranges (7 days, 30 days, 90 days, 1 year)
- Search by incident key or summary
- Export results to CSV

### Dynamic Jira Queries

The application constructs JQL queries based on user selections:

```jql
project = "CEGBU Incident Management"
AND component = [selected_product]
AND type in (Incident,Event)
AND "Event Start" >= [start_date]
AND "Event Start" <= [end_date]
AND severity in ([selected_severities])
ORDER BY Severity, created DESC
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Dashboard
- `GET /api/dashboard/metrics` - Get dashboard metrics
- `GET /api/dashboard/product-breakdown` - Get product breakdown

### Incidents
- `GET /api/incidents/search` - Search incidents with filters
- `GET /api/incidents/recent` - Get recent incidents

## Development

### Backend Development

```bash
# Run tests
mvn test

# Package application
mvn package

# Run with specific profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

### Frontend Development

```bash
# Run in development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Troubleshooting

### Database Connection Issues

**Error**: `Connection refused`

**Solution**:
```bash
# Check if PostgreSQL is running
brew services list  # macOS
sudo systemctl status postgresql  # Linux

# Restart PostgreSQL
brew services restart postgresql@15  # macOS
sudo systemctl restart postgresql  # Linux
```

### Jira API Issues

**Error**: `401 Unauthorized`

**Solution**: Verify your Jira Personal Access Token is correct in `application.properties`

**Error**: `No incidents found`

**Solution**:
- Check that the JQL query matches your Jira project structure
- Verify the project key is correct: `CEGBU Incident Management`
- Ensure custom fields (like `Event Start`, `severity`) exist in your Jira instance

### Frontend Build Issues

**Error**: `Module not found`

**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### CORS Issues

**Error**: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solution**: The backend is configured to allow `http://localhost:3000`. If you're using a different port, update `cors.allowed.origins` in `application.properties`

## Security Notes

### Production Deployment

Before deploying to production:

1. **Change Default Admin Password**:
   ```sql
   UPDATE users SET password = '$2a$10$NEW_BCRYPT_HASH' WHERE username = 'admin';
   ```

2. **Update JWT Secret**:
   ```properties
   jwt.secret=YOUR_STRONG_SECRET_KEY_HERE
   ```

3. **Store Jira Token Securely**:
    - Use environment variables instead of `application.properties`
   ```bash
   export JIRA_TOKEN=your_token_here
   ```

4. **Enable HTTPS**: Configure SSL/TLS certificates

5. **Update CORS Settings**: Restrict to production domain only

## UI Modifications from Original HTML

- ✅ Removed "Avg resolution time" metric card as requested
- ✅ Changed metrics grid from 5 columns to 4 columns
- ✅ Added login page for admin authentication
- ✅ Connected all filters to backend API
- ✅ Displays real Jira data instead of hardcoded data

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review application logs:
    - Backend: Check console output or `logs/application.log`
    - Frontend: Check browser console (F12)

## License

Internal Oracle GBU Project - Proprietary

---

**Generated for Oracle GBU Incident Management POC**
