import pg from 'pg';
const { Client } = pg;
const c = new Client({host:'localhost',port:5432,database:'Lensup',user:'postgres',password:'password'});
await c.connect();

// Check table schema
const schema = await c.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name='users' ORDER BY ordinal_position`);
console.log('=== USERS TABLE SCHEMA ===');
schema.rows.forEach(r => console.log(`  ${r.column_name} (${r.data_type})`));

// Check user count
const count = await c.query(`SELECT COUNT(*) as cnt FROM users`);
console.log(`\n=== USER COUNT: ${count.rows[0].cnt} ===`);

// Check sample user
const sample = await c.query(`SELECT id, email, role, first_name, last_name FROM users LIMIT 3`);
console.log('\n=== SAMPLE USERS ===');
sample.rows.forEach(r => console.log(`  id=${r.id}, email=${r.email}, role=${r.role}, name=${r.first_name} ${r.last_name}`));

await c.end();
