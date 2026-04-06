# Quick Start Guide

Get your Incident Management POC running in 5 minutes!

## Prerequisites Checklist

- [ ] Java 17+ installed (`java -version`)
- [ ] Node.js 18+ installed (`node -version`)
- [ ] PostgreSQL 15+ installed (`psql --version`)
- [ ] Maven 3.6+ installed (`mvn -version`)

## Step-by-Step Setup

### 1. Database Setup (2 minutes)

```bash
# Navigate to project
cd incident-management-poc/database/scripts

# Run setup script
chmod +x setup_database.sh
./setup_database.sh
```

**Expected Output:**
```
✓ PostgreSQL is running
✓ Database created successfully
✓ Migrations completed
✓ Data seeded successfully
Database Name: incident_mgmt
Admin Username: admin
Admin Password: admin123
```

### 2. Backend Setup (2 minutes)

```bash
# Navigate to backend
cd ../../backend

# IMPORTANT: Update Jira credentials
# Edit src/main/resources/application.properties
# Replace YOUR_JIRA_PERSONAL_ACCESS_TOKEN_HERE with your actual Jira token

# Build and run
mvn clean install
mvn spring-boot:run
```

**Expected Output:**
```
Started IncidentManagementApplication in X.XXX seconds
```

**Test backend is running:**
```bash
# In a new terminal
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 3. Frontend Setup (1 minute)

```bash
# Navigate to frontend (in a new terminal)
cd ../frontend

# Install and run
npm install
npm run dev
```

**Expected Output:**
```
VITE vX.X.X  ready in XXX ms
➜  Local:   http://localhost:3000/
```

### 4. Access Application

1. Open browser: **http://localhost:3000**
2. Login:
    - Username: `admin`
    - Password: `admin123`

## Verify Everything Works

### Test Dashboard
- [ ] Can see Total Incidents metric
- [ ] Can see Incidents by Severity
- [ ] Can see RCA metrics
- [ ] Can see Recent Incidents list
- [ ] Can see Product Breakdown chart

### Test Filtering
- [ ] Change product filter in "Total Incidents" → number updates
- [ ] Change severity filter → number updates

### Test Search
- [ ] Click "Incident search" in sidebar
- [ ] Select filters (product, severity, date range)
- [ ] Click "Search" button
- [ ] See results in table

## Common Issues

### Backend Won't Start

**Issue**: Port 8080 already in use

**Fix**:
```bash
# Find process using port 8080
lsof -i :8080

# Kill it
kill -9 <PID>

# Or change port in application.properties
server.port=8081
```

### Frontend Won't Start

**Issue**: Port 3000 already in use

**Fix**:
```bash
# The terminal will ask if you want to use another port
# Press 'y' to use port 3001
```

### No Incidents Showing

**Issue**: Jira connection not working

**Check**:
1. Jira token is correct in `application.properties`
2. You have access to `CEGBU Incident Management` project
3. Check backend logs for errors

## Next Steps

Once everything is working:

1. **Customize Jira Query**: Edit `JiraService.java` to match your Jira setup
2. **Add More Admins**: Insert more users into PostgreSQL
3. **Customize UI**: Modify components in `frontend/src/components`

## Need Help?

Check the full README.md for:
- Detailed configuration options
- API documentation
- Troubleshooting guide
- Production deployment tips

---

**You're all set! 🎉**
