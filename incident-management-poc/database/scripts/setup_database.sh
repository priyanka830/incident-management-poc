#!/bin/bash

# Database setup script for Incident Management POC

echo "=========================================="
echo "Incident Management Database Setup"
echo "=========================================="

# Configuration
DB_NAME="incident_mgmt"
DB_USER="postgres"
DB_HOST="localhost"
DB_PORT="5432"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if PostgreSQL is running
echo "Checking PostgreSQL status..."
if ! pg_isready -h $DB_HOST -p $DB_PORT > /dev/null 2>&1; then
    echo -e "${RED}Error: PostgreSQL is not running${NC}"
    echo "Please start PostgreSQL and try again"
    exit 1
fi
echo -e "${GREEN}✓ PostgreSQL is running${NC}"

# Create database if it doesn't exist
echo "Creating database '$DB_NAME'..."
createdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME 2>/dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database created successfully${NC}"
else
    echo -e "${GREEN}✓ Database already exists${NC}"
fi

# Run migrations
echo "Running migrations..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f ../migrations/001_create_users_table.sql
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Migrations completed${NC}"
else
    echo -e "${RED}Error: Migration failed${NC}"
    exit 1
fi

# Seed data
echo "Seeding data..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f ../seeds/001_seed_admin_user.sql
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Data seeded successfully${NC}"
else
    echo -e "${RED}Error: Seeding failed${NC}"
    exit 1
fi

echo "=========================================="
echo -e "${GREEN}Database setup complete!${NC}"
echo "=========================================="
echo "Database Name: $DB_NAME"
echo "Admin Username: admin"
echo "Admin Password: admin123"
echo "=========================================="
