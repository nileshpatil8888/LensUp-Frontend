import pg from 'pg';
const { Client } = pg;
const c = new Client({host:'localhost',port:5432,database:'Lensup',user:'postgres',password:'password'});
await c.connect();

// Get photographer emails
const photographers = await c.query(`SELECT id, email, first_name, last_name FROM users WHERE role = 'PHOTOGRAPHER' LIMIT 3`);
console.log('=== SAMPLE PHOTOGRAPHERS ===');
photographers.rows.forEach(r => console.log(`  id=${r.id}, email=${r.email}, name=${r.first_name} ${r.last_name}`));

// Get client emails
const clients = await c.query(`SELECT id, email, first_name, last_name FROM users WHERE role = 'CLIENT' LIMIT 3`);
console.log('\n=== SAMPLE CLIENTS ===');
clients.rows.forEach(r => console.log(`  id=${r.id}, email=${r.email}, name=${r.first_name} ${r.last_name}`));

// Get data counts
const counts = await c.query(`
  SELECT 
    (SELECT COUNT(*) FROM users) as users,
    (SELECT COUNT(*) FROM posts) as posts,
    (SELECT COUNT(*) FROM likes) as likes,
    (SELECT COUNT(*) FROM comments) as comments,
    (SELECT COUNT(*) FROM bookings) as bookings,
    (SELECT COUNT(*) FROM reviews) as reviews,
    (SELECT COUNT(*) FROM follows) as follows,
    (SELECT COUNT(*) FROM reels) as reels,
    (SELECT COUNT(*) FROM photographers) as photographers,
    (SELECT COUNT(*) FROM user_profiles) as user_profiles
`);
console.log('\n=== DATA COUNTS ===');
const c2 = counts.rows[0];
Object.entries(c2).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

await c.end();
