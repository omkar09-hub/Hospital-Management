-- Default admin user (password: admin123)
INSERT IGNORE INTO users (username, email, password, role, active, created_at, updated_at)
VALUES ('admin', 'admin@hospital.com',
        '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        'ADMIN', true, NOW(), NOW());
