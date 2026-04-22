INSERT INTO user_profiles (id, email, first_name, last_name, role, is_verified, created_at, updated_at)
VALUES 
  (gen_random_uuid(), 'testphoto@snapzera.com', 'Test', 'Photographer', 'PHOTOGRAPHER', false, NOW(), NOW()),
  (gen_random_uuid(), 'testadmin@snapzera.com', 'Test', 'Admin', 'ADMIN', false, NOW(), NOW())
ON CONFLICT (email) DO NOTHING;
SELECT id, email, role FROM user_profiles ORDER BY created_at DESC LIMIT 5;
