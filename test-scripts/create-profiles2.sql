INSERT INTO user_profiles (id, email, first_name, last_name, role, is_verified, created_at, updated_at)
SELECT gen_random_uuid(), 'testphoto@snapzera.com', 'Test', 'Photographer', 'PHOTOGRAPHER', false, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM user_profiles WHERE email = 'testphoto@snapzera.com');

INSERT INTO user_profiles (id, email, first_name, last_name, role, is_verified, created_at, updated_at)
SELECT gen_random_uuid(), 'testadmin@snapzera.com', 'Test', 'Admin', 'ADMIN', false, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM user_profiles WHERE email = 'testadmin@snapzera.com');

SELECT id, email, role FROM user_profiles WHERE email IN ('testphoto@snapzera.com', 'testadmin@snapzera.com');
