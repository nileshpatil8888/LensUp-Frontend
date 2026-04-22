// SnapzEra Backend API Test Suite
// Run: node test-scripts/api-test.mjs

const BASE = 'http://localhost:8089';
const results = [];

function log(icon, name, status, extra = '') {
  const color = icon === 'PASS' ? '\x1b[32m' : icon === 'FAIL' ? '\x1b[31m' : '\x1b[33m';
  const reset = '\x1b[0m';
  console.log(`${color}[${icon}]${reset} ${name} — HTTP ${status}${extra ? ' ' + extra : ''}`);
}

async function apiCall(url, method = 'GET', body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  try {
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    
    const resp = await fetch(url, opts);
    let respBody;
    try { respBody = await resp.json(); } catch { respBody = {}; }
    return { status: resp.status, ok: resp.ok, body: respBody };
  } catch (e) {
    return { status: 0, ok: false, body: { error: e.message } };
  }
}

function test(name, result, expectedStatus) {
  const pass = result.status === expectedStatus;
  log(pass ? 'PASS' : 'FAIL', name, result.status);
  if (!pass) console.log(`       Expected: ${expectedStatus}, Body:`, JSON.stringify(result.body).substring(0, 200));
  results.push({ name, status: result.status, pass });
  return result;
}

// ─────────────────────────────────────────────────────────────────
console.log('\n\x1b[36m═══════════════════════════════════\x1b[0m');
console.log('\x1b[36m  SnapzEra API Test Suite\x1b[0m');
console.log('\x1b[36m═══════════════════════════════════\x1b[0m\n');

// HEALTH
console.log('\x1b[35m[HEALTH]\x1b[0m');
test('Backend health check', await apiCall(`${BASE}/actuator/health`), 200);

// ─── AUTH SIGNUP ───
console.log('\n\x1b[35m[AUTH - Signup]\x1b[0m');

let r;
r = await apiCall(`${BASE}/api/v1/auth/signup`, 'POST', {
  email: 'testclient@snapzera.com', password: 'Test@1234',
  firstName: 'Test', lastName: 'Client', role: 'CLIENT'
});
if (r.status === 200) log('PASS', 'Signup CLIENT', 200, '(created)');
else if (r.status === 409 || r.status === 400) log('PASS', 'Signup CLIENT', r.status, '(already exists)');
else log('FAIL', 'Signup CLIENT', r.status, JSON.stringify(r.body));
results.push({ name: 'Signup CLIENT', status: r.status, pass: r.status === 200 || r.status === 409 });

r = await apiCall(`${BASE}/api/v1/auth/signup`, 'POST', {
  email: 'testphoto@snapzera.com', password: 'Test@1234',
  firstName: 'Test', lastName: 'Photographer', role: 'PHOTOGRAPHER'
});
if (r.status === 200) log('PASS', 'Signup PHOTOGRAPHER', 200, '(created)');
else if (r.status === 409 || r.status === 400) log('PASS', 'Signup PHOTOGRAPHER', r.status, '(already exists)');
else log('FAIL', 'Signup PHOTOGRAPHER', r.status, JSON.stringify(r.body));
results.push({ name: 'Signup PHOTOGRAPHER', status: r.status, pass: r.status === 200 || r.status === 409 });

// Duplicate signup should fail
r = await apiCall(`${BASE}/api/v1/auth/signup`, 'POST', {
  email: 'testclient@snapzera.com', password: 'Test@1234',
  firstName: 'Test', lastName: 'Client', role: 'CLIENT'
});
if (r.status === 409 || r.status === 400) test('Duplicate signup rejected', r, r.status);
else {
  log('FAIL', 'Duplicate signup rejected', r.status, '(should be 409/400)');
  results.push({ name: 'Duplicate signup rejected', status: r.status, pass: false });
}

// Invalid email format
r = await apiCall(`${BASE}/api/v1/auth/signup`, 'POST', {
  email: 'notanemail', password: 'Test@1234',
  firstName: 'Test', lastName: 'User', role: 'CLIENT'
});
if (r.status >= 400) log('PASS', 'Invalid email format rejected', r.status);
else log('FAIL', 'Invalid email format rejected', r.status, '(should be 400)');
results.push({ name: 'Invalid email rejected', status: r.status, pass: r.status >= 400 });

// ─── AUTH SIGNIN ───
console.log('\n\x1b[35m[AUTH - Sign In]\x1b[0m');

r = await apiCall(`${BASE}/api/v1/auth/signin`, 'POST', {
  email: 'testclient@snapzera.com', password: 'Test@1234'
});
let clientToken = null;
let clientUserId = null;
if (r.status === 200 && r.body.token) {
  clientToken = r.body.token;
  clientUserId = r.body.userId;
  log('PASS', 'CLIENT login', 200, `userId=${clientUserId}`);
} else {
  log('FAIL', 'CLIENT login', r.status, JSON.stringify(r.body));
}
results.push({ name: 'CLIENT login', status: r.status, pass: r.status === 200 });

r = await apiCall(`${BASE}/api/v1/auth/signin`, 'POST', {
  email: 'testphoto@snapzera.com', password: 'Test@1234'
});
let photoToken = null;
let photoUserId = null;
if (r.status === 200 && r.body.token) {
  photoToken = r.body.token;
  photoUserId = r.body.userId;
  log('PASS', 'PHOTOGRAPHER login', 200, `userId=${photoUserId}`);
} else {
  log('FAIL', 'PHOTOGRAPHER login', r.status, JSON.stringify(r.body));
}
results.push({ name: 'PHOTOGRAPHER login', status: r.status, pass: r.status === 200 });

// Wrong password
test('Wrong password rejected', await apiCall(`${BASE}/api/v1/auth/signin`, 'POST', {
  email: 'testclient@snapzera.com', password: 'WrongPassword999'
}), 401);

// Nonexistent user  
test('Nonexistent user rejected', await apiCall(`${BASE}/api/v1/auth/signin`, 'POST', {
  email: 'ghost@snapzera.com', password: 'Test@1234'
}), 401);

// Empty body
r = await apiCall(`${BASE}/api/v1/auth/signin`, 'POST', {});
if (r.status >= 400) log('PASS', 'Empty signin body rejected', r.status);
else log('FAIL', 'Empty signin body rejected', r.status);
results.push({ name: 'Empty signin rejected', status: r.status, pass: r.status >= 400 });

// ─── AUTH PROFILE ───
console.log('\n\x1b[35m[AUTH - Profile]\x1b[0m');

if (clientToken) {
  test('GET profile authenticated', await apiCall(`${BASE}/api/v1/auth/profile`, 'GET', null, clientToken), 200);
}
r = await apiCall(`${BASE}/api/v1/auth/profile`);
if (r.status === 401 || r.status === 403) log('PASS', 'Profile without auth blocked', r.status);
else log('FAIL', 'Profile without auth', r.status, '(expected 401/403)');
results.push({ name: 'Profile auth required', status: r.status, pass: r.status === 401 || r.status === 403 });

// Token validation
if (clientToken) {
  test('Validate token', await apiCall(`${BASE}/api/v1/auth/validate?token=${clientToken}`), 200);
}

// ─── PHOTOGRAPHERS ───
console.log('\n\x1b[35m[PHOTOGRAPHERS]\x1b[0m');

r = await apiCall(`${BASE}/api/photographers/search?page=0&size=10`);
if (r.status === 200) {
  log('PASS', 'Search photographers', 200, `total=${r.body.totalElements ?? 'N/A'}`);
} else {
  log('FAIL', 'Search photographers', r.status, JSON.stringify(r.body).substring(0, 100));
}
results.push({ name: 'Search photographers', status: r.status, pass: r.status === 200 });

// Search with query
r = await apiCall(`${BASE}/api/photographers/search?q=wedding&page=0&size=5`);
test('Search photographers with query', r, 200);

// Search by city
r = await apiCall(`${BASE}/api/photographers/search?city=Mumbai&page=0&size=5`);
test('Search photographers by city', r, 200);

if (photoToken) {
  r = await apiCall(`${BASE}/api/photographers/my`, 'GET', null, photoToken);
  test('GET my photographer profile', r, 200);
  
  if (r.status === 200 && r.body.id) {
    const photographerId = r.body.id;
    console.log(`       Photographer ID: ${photographerId}`);
    
    // Get by ID
    test('GET photographer by ID', await apiCall(`${BASE}/api/photographers/${photographerId}`), 200);
    
    // Get by user ID
    if (photoUserId) {
      test('GET photographer by userId', await apiCall(`${BASE}/api/photographers/user/${photoUserId}`), 200);
    }
  }
}

// ─── BOOKINGS ───
console.log('\n\x1b[35m[BOOKINGS]\x1b[0m');

if (clientToken) {
  test('GET client bookings', await apiCall(`${BASE}/api/bookings/my`, 'GET', null, clientToken), 200);
  test('GET booking stats', await apiCall(`${BASE}/api/bookings/stats`, 'GET', null, clientToken), 200);
}

if (photoToken) {
  test('GET photographer bookings', await apiCall(`${BASE}/api/bookings/my`, 'GET', null, photoToken), 200);
}

// No auth
r = await apiCall(`${BASE}/api/bookings/my`);
if (r.status === 401 || r.status === 403) log('PASS', 'Bookings require auth', r.status);
else log('FAIL', 'Bookings require auth', r.status);
results.push({ name: 'Bookings auth required', status: r.status, pass: r.status === 401 || r.status === 403 });

// ─── FEED / POSTS ───
console.log('\n\x1b[35m[FEED / POSTS]\x1b[0m');

if (clientToken) {
  r = await apiCall(`${BASE}/api/posts/feed?page=0&size=10`, 'GET', null, clientToken);
  test('GET feed posts', r, 200);
  
  if (r.status === 200) {
    const posts = r.body.content || r.body;
    console.log(`       Feed posts count: ${Array.isArray(posts) ? posts.length : 'N/A'}`);
    
    if (Array.isArray(posts) && posts.length > 0) {
      const postId = posts[0].id;
      
      // Like a post
      const likeR = await apiCall(`${BASE}/api/posts/${postId}/like`, 'POST', null, clientToken);
      if (likeR.status === 200 || likeR.status === 201) log('PASS', 'Like a post', likeR.status);
      else log('INFO', 'Like post', likeR.status, '(may already be liked)');
      
      // Get comments
      test('GET post comments', await apiCall(`${BASE}/api/posts/${postId}/comments`, 'GET', null, clientToken), 200);
    }
  }
}

// ─── REELS ───
console.log('\n\x1b[35m[REELS]\x1b[0m');

if (clientToken) {
  r = await apiCall(`${BASE}/api/reels?page=0&size=10`, 'GET', null, clientToken);
  if (r.status === 200) {
    log('PASS', 'GET reels', 200);
  } else {
    // Try different endpoints
    r = await apiCall(`${BASE}/api/reels/feed?page=0&size=10`, 'GET', null, clientToken);
    test('GET reels feed', r, 200);
  }
  results.push({ name: 'GET reels', status: r.status, pass: r.status === 200 });
}

// ─── USER PROFILES ───
console.log('\n\x1b[35m[USER PROFILES]\x1b[0m');

if (clientToken) {
  test('GET my user profile', await apiCall(`${BASE}/api/user-profiles/me`, 'GET', null, clientToken), 200);
}

if (clientToken && photoUserId) {
  r = await apiCall(`${BASE}/api/user-profiles/${photoUserId}`, 'GET', null, clientToken);
  test('GET other user profile by ID', r, 200);
}

// Follow/unfollow
if (clientToken && photoUserId) {
  r = await apiCall(`${BASE}/api/user-profiles/${photoUserId}/follow`, 'POST', null, clientToken);
  if (r.status === 200 || r.status === 201) log('PASS', 'Follow user', r.status);
  else log('INFO', 'Follow user', r.status, JSON.stringify(r.body).substring(0, 100));
  results.push({ name: 'Follow user', status: r.status, pass: r.status === 200 || r.status === 201 });
  
  // Check following status
  r = await apiCall(`${BASE}/api/user-profiles/${photoUserId}/is-following`, 'GET', null, clientToken);
  test('Check is-following status', r, 200);
  
  // Unfollow
  r = await apiCall(`${BASE}/api/user-profiles/${photoUserId}/follow`, 'DELETE', null, clientToken);
  if (r.status === 200 || r.status === 204) log('PASS', 'Unfollow user', r.status);
  else log('INFO', 'Unfollow user', r.status);
  results.push({ name: 'Unfollow user', status: r.status, pass: r.status === 200 || r.status === 204 });
}

// ─── NOTIFICATIONS ───
console.log('\n\x1b[35m[NOTIFICATIONS]\x1b[0m');

if (clientToken) {
  test('GET notifications', await apiCall(`${BASE}/api/notifications`, 'GET', null, clientToken), 200);
}

// ─── MESSAGING ───
console.log('\n\x1b[35m[MESSAGING]\x1b[0m');

if (clientToken) {
  r = await apiCall(`${BASE}/api/messages/conversations`, 'GET', null, clientToken);
  test('GET conversations', r, 200);
}

// ─── AVAILABILITY ───
console.log('\n\x1b[35m[AVAILABILITY]\x1b[0m');

if (photoToken) {
  r = await apiCall(`${BASE}/api/photographers/my`, 'GET', null, photoToken);
  if (r.status === 200 && r.body.id) {
    test('GET availability', await apiCall(`${BASE}/api/availability/${r.body.id}`, 'GET', null, clientToken), 200);
  }
}

// ─── REVIEWS ───
console.log('\n\x1b[35m[REVIEWS]\x1b[0m');

if (photoToken) {
  r = await apiCall(`${BASE}/api/photographers/my`, 'GET', null, photoToken);
  if (r.status === 200 && r.body.id) {
    const pid = r.body.id;
    test('GET photographer reviews', await apiCall(`${BASE}/api/reviews/photographer/${pid}`), 200);
    test('GET review stats', await apiCall(`${BASE}/api/reviews/photographer/${pid}/stats`), 200);
  }
}

// ─── ADMIN ROLE CHECK ───
console.log('\n\x1b[35m[SECURITY - Role Enforcement]\x1b[0m');

if (clientToken) {
  r = await apiCall(`${BASE}/api/admin/stats`, 'GET', null, clientToken);
  if (r.status === 403) log('PASS', 'Admin stats blocked for CLIENT (403)', 403);
  else log('FAIL', 'Admin stats should return 403 for CLIENT, got ' + r.status, r.status);
  results.push({ name: 'Admin blocked for CLIENT', status: r.status, pass: r.status === 403 });
  
  r = await apiCall(`${BASE}/api/admin/users`, 'GET', null, clientToken);
  if (r.status === 403) log('PASS', 'Admin users blocked for CLIENT (403)', 403);
  else log('FAIL', 'Admin users should return 403 for CLIENT, got ' + r.status, r.status);
  results.push({ name: 'Admin users blocked for CLIENT', status: r.status, pass: r.status === 403 });
}

if (photoToken) {
  r = await apiCall(`${BASE}/api/admin/stats`, 'GET', null, photoToken);
  if (r.status === 403) log('PASS', 'Admin stats blocked for PHOTOGRAPHER (403)', 403);
  else log('FAIL', 'Admin stats should return 403 for PHOTOGRAPHER, got ' + r.status, r.status);
  results.push({ name: 'Admin blocked for PHOTOGRAPHER', status: r.status, pass: r.status === 403 });
}

// No token
r = await apiCall(`${BASE}/api/admin/stats`);
if (r.status === 401 || r.status === 403) log('PASS', 'Admin stats blocked without auth', r.status);
else log('FAIL', 'Admin stats without auth', r.status);
results.push({ name: 'Admin stats no auth', status: r.status, pass: r.status === 401 || r.status === 403 });

// ─── SQL INJECTION ───
console.log('\n\x1b[35m[SECURITY - Injection]\x1b[0m');

r = await apiCall(`${BASE}/api/photographers/search?q=' OR 1=1 --`);
if (r.status !== 500) log('PASS', 'SQL injection in search - no 500', r.status);
else log('FAIL', 'SQL injection triggered 500 - possible vulnerability!', r.status);
results.push({ name: 'SQL injection search', status: r.status, pass: r.status !== 500 });

r = await apiCall(`${BASE}/api/v1/auth/signup`, 'POST', {
  email: 'xss@test.com', password: 'Test@1234',
  firstName: '<script>alert(1)</script>', lastName: 'XSS', role: 'CLIENT'
});
log('INFO', 'XSS in name field', r.status, '(should store escaped or reject)');

// ─── FORGOT PASSWORD ───
console.log('\n\x1b[35m[AUTH - Forgot Password]\x1b[0m');
r = await apiCall(`${BASE}/api/v1/auth/forgot-password`, 'POST', { email: 'testclient@snapzera.com' });
if (r.status === 200) log('PASS', 'Forgot password returns 200 (email-enum safe)', 200);
else log('INFO', 'Forgot password', r.status, JSON.stringify(r.body).substring(0, 100));
results.push({ name: 'Forgot password', status: r.status, pass: r.status === 200 });

r = await apiCall(`${BASE}/api/v1/auth/forgot-password`, 'POST', { email: 'ghost@snapzera.com' });
if (r.status === 200) log('PASS', 'Forgot password ghost email returns 200 (no enumeration)', 200);
else log('INFO', 'Forgot password ghost email', r.status);
results.push({ name: 'Forgot password no enumeration', status: r.status, pass: r.status === 200 });

// ─────────────────────────────────────────────────────────────────
console.log('\n\x1b[36m═══════════════════════════════════\x1b[0m');
console.log('\x1b[36m  FINAL RESULTS\x1b[0m');
console.log('\x1b[36m═══════════════════════════════════\x1b[0m');

const passed = results.filter(r => r.pass).length;
const total = results.length;
const failed = results.filter(r => !r.pass);

console.log(`\nTotal: ${total} | Passed: \x1b[32m${passed}\x1b[0m | Failed: \x1b[31m${failed.length}\x1b[0m`);

if (failed.length > 0) {
  console.log('\n\x1b[31mFailed Tests:\x1b[0m');
  failed.forEach(f => console.log(`  - ${f.name} (HTTP ${f.status})`));
}

console.log('\n\x1b[36mTest run complete.\x1b[0m\n');
