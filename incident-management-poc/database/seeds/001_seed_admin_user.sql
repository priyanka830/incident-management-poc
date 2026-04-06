-- Seed admin user
-- Username: admin
-- Password: admin123
-- BCrypt hash generated with strength 10

INSERT INTO users (username, password, role)
VALUES ('admin', '$2a$10$XPTyMlZ8lF0YK0h7Jx.YgeGQzKWqZ7x8L3J9mQHvK0K7pN8Z9K8K8', 'ADMIN')
ON CONFLICT (username) DO NOTHING;

-- Note: You can add more admin users here if needed
-- The password hash above is for 'admin123'
-- In production, use a stronger password and generate a new BCrypt hash
