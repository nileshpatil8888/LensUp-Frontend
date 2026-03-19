import pg from 'pg';
const { Client } = pg;
const c = new Client({host:'localhost',port:5432,database:'Lensup',user:'postgres',password:'password'});
await c.connect();

const r = await c.query(`SELECT id, email, password, LENGTH(password) as pwd_len FROM users LIMIT 3`);
r.rows.forEach(row => {
  console.log(`id=${row.id}, email=${row.email}`);
  console.log(`  password=${row.password}`);
  console.log(`  pwd_len=${row.pwd_len}`);
});

await c.end();
