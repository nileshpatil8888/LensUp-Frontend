UPDATE users SET password = '$2a$10$UiP./6Jjk6cqxE.G3McsY.3ScfsFzGpFaaJvLeK7BmRsWaJF8MWiy' WHERE email='testadmin@snapzera.com';
SELECT id, email, left(password,15) as pw_preview FROM users WHERE email='testadmin@snapzera.com';
