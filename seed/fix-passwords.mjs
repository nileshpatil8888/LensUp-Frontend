import bcryptjs from 'bcryptjs';
import pg from 'pg';

const { Client } = pg;

// Generate correct BCrypt hash for Test@1234
const correctHash = bcryptjs.hashSync('Test@1234', 10);
console.log(`Correct BCrypt hash: ${correctHash} (length: ${correctHash.length})`);

// Verify it works
console.log(`Verify: ${bcryptjs.compareSync('Test@1234', correctHash)}`);

// Update all users in the database
const c = new Client({host:'localhost',port:5432,database:'Lensup',user:'postgres',password:'password'});
await c.connect();

const result = await c.query(`UPDATE users SET password = $1`, [correctHash]);
console.log(`Updated ${result.rowCount} user passwords`);

// Verify a sample user
const sample = await c.query(`SELECT email, password, LENGTH(password) as pwd_len FROM users LIMIT 1`);
console.log(`Sample: email=${sample.rows[0].email}, pwd_len=${sample.rows[0].pwd_len}`);
console.log(`Verify from DB: ${bcryptjs.compareSync('Test@1234', sample.rows[0].password)}`);

await c.end();
console.log('Done! All 1000 users now have password: Test@1234');
