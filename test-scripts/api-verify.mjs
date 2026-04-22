// Complete API verification script
const BASE = 'http://localhost:8089';

async function run() {
  // Login as CLIENT
  const loginR = await fetch(BASE + '/api/v1/auth/signin', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email:'testclient@snapzera.com', password:'Test@1234'})
  });
  const loginData = await loginR.json();
  const clientToken = loginData.token;
  const clientUserId = loginData.userId;

  // Login as PHOTOGRAPHER  
  const photoLoginR = await fetch(BASE + '/api/v1/auth/signin', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email:'testphoto@snapzera.com', password:'Test@1234'})
  });
  const photoData = await photoLoginR.json();
  const photoToken = photoData.token;

  const clientH = {'Content-Type':'application/json', 'Authorization': 'Bearer ' + clientToken};
  const photoH = {'Content-Type':'application/json', 'Authorization': 'Bearer ' + photoToken};

  const results = [];

  async function test(name, url, method='GET', headers=clientH, body=null) {
    try {
      const opts = { method, headers };
      if (body) opts.body = JSON.stringify(body);
      const r = await fetch(BASE + url, opts);
      const text = await r.text();
      const pass = r.status >= 200 && r.status < 300;
      const icon = pass ? 'PASS' : 'FAIL';
      const color = pass ? '\x1b[32m' : '\x1b[31m';
      console.log(color + '[' + icon + ']\x1b[0m ' + name + ' — HTTP ' + r.status);
      if (!pass) console.log('       ' + text.substring(0, 150));
      results.push({name, status: r.status, pass});
      return {status: r.status, text, pass};
    } catch(e) {
      console.log('\x1b[31m[FAIL]\x1b[0m ' + name + ' — ' + e.message);
      results.push({name, status: 0, pass: false});
      return {status: 0, text: e.message, pass: false};
    }
  }

  console.log('\n\x1b[36m═══ SnapzEra Complete API Test ═══\x1b[0m\n');
  
  // AUTH
  console.log('\x1b[35m[AUTH]\x1b[0m');
  await test('GET profile (client)', '/api/v1/auth/profile');
  await test('Validate token', '/api/v1/auth/validate', 'GET', clientH);
  
  // Validate via header  
  const validateH = {...clientH};
  const valR = await fetch(BASE + '/api/v1/auth/validate', {method: 'GET', headers: validateH});
  console.log('INFO: /api/v1/auth/validate via header: ' + valR.status + ' -> ' + (await valR.text()).substring(0, 100));

  // USER PROFILES
  console.log('\n\x1b[35m[USER PROFILES]\x1b[0m');
  const meR = await test('GET /api/users/me', '/api/users/me');
  let profileId = null;
  if (meR.pass) {
    profileId = JSON.parse(meR.text).id;
    console.log('       Profile UUID: ' + profileId);
  }
  
  await test('GET /api/users/:uuid (other user)', '/api/users/' + (profileId || '5f62fa78-4c73-4529-a839-753883cc625b'));
  await test('GET /api/users/email/:email', '/api/users/email/testclient@snapzera.com');

  // NOTIFICATIONS
  console.log('\n\x1b[35m[NOTIFICATIONS]\x1b[0m');
  await test('GET /api/users/notifications', '/api/users/notifications');
  await test('GET unread count', '/api/users/notifications/unread-count');

  // FEED
  console.log('\n\x1b[35m[FEED]\x1b[0m');
  const feedR = await test('GET /api/v1/feed', '/api/v1/feed?page=0&size=5');
  let postId = null;
  if (feedR.pass) {
    const feedData = JSON.parse(feedR.text);
    const posts = feedData.content || feedData;
    if (Array.isArray(posts) && posts.length > 0) postId = posts[0].postId || posts[0].id;
    console.log('       Posts count: ' + (Array.isArray(posts) ? posts.length : 'paginated'));
  }

  if (postId) {
    await test('Like post', '/api/v1/feed/' + postId + '/like', 'POST');
    await test('GET post comments', '/api/v1/feed/' + postId + '/comments');
    await test('Unlike post', '/api/v1/feed/' + postId + '/like', 'DELETE');
  }

  // REELS
  console.log('\n\x1b[35m[REELS]\x1b[0m');
  const reelsR = await test('GET /api/v1/reels', '/api/v1/reels?page=0&size=5');
  let reelId = null;
  if (reelsR.pass) {
    const reelsData = JSON.parse(reelsR.text);
    const reels = Array.isArray(reelsData) ? reelsData : reelsData.content || [];
    if (reels.length > 0) reelId = reels[0].id;
    console.log('       Reels count: ' + reels.length);
  }
  if (reelId) {
    await test('Like reel', '/api/v1/reels/' + reelId + '/like', 'POST');
    await test('View reel', '/api/v1/reels/' + reelId + '/view', 'POST');
  }

  // PHOTOGRAPHERS
  console.log('\n\x1b[35m[PHOTOGRAPHERS]\x1b[0m');
  const photoListR = await test('GET /api/photographers (list)', '/api/photographers?page=0&size=5');
  let photographerUUID = null;
  if (photoListR.pass) {
    const data = JSON.parse(photoListR.text);
    const list = data.content || data;
    if (Array.isArray(list) && list.length > 0) photographerUUID = list[0].id;
    console.log('       Count: ' + (Array.isArray(list) ? list.length : 'paginated'));
  }

  if (photographerUUID) {
    await test('GET photographer by ID', '/api/photographers/' + photographerUUID);
    await test('GET availability', '/api/photographers/' + photographerUUID + '/availability');
    await test('GET reviews', '/api/reviews/photographer/' + photographerUUID);
    await test('GET review stats', '/api/reviews/photographer/' + photographerUUID + '/stats');
  }

  // /api/photographers/search (the 500 one)
  console.log('  Testing photographer search...');
  const searchR = await fetch(BASE + '/api/photographers/search?page=0&size=5', {method: 'GET', headers: clientH});
  console.log('  /api/photographers/search: HTTP ' + searchR.status + ' -> ' + (await searchR.text()).substring(0, 120));

  // PHOTOGRAPHER - my profile (as photographer)
  console.log('\n\x1b[35m[PHOTOGRAPHER PROFILE]\x1b[0m');
  const myPhotoR = await test('GET /api/v1/photographers/my', '/api/v1/photographers/my', 'GET', photoH);
  let photographerServiceId = null;
  if (myPhotoR.pass) {
    const pd = JSON.parse(myPhotoR.text);
    photographerServiceId = pd.id;
    console.log('       Photographer service ID: ' + photographerServiceId);
  }

  // BOOKINGS
  console.log('\n\x1b[35m[BOOKINGS]\x1b[0m');
  await test('GET /api/bookings/my (client)', '/api/bookings/my');
  await test('GET /api/bookings/my (photographer)', '/api/bookings/my', 'GET', photoH);

  // MESSAGES
  console.log('\n\x1b[35m[MESSAGES]\x1b[0m');
  await test('GET conversations', '/api/messages/conversations');
  
  // ADMIN
  console.log('\n\x1b[35m[ADMIN ROLE]\x1b[0m');
  const adminR = await fetch(BASE + '/api/admin', {headers: clientH});
  console.log('  GET /api/admin as CLIENT: HTTP ' + adminR.status);
  
  // Try admin routes
  for (const p of ['/api/admin/users', '/api/admin/photographers', '/api/admin/stats', '/api/admin/payments']) {
    const r = await fetch(BASE + p, {headers: clientH});
    console.log('  ' + p + ': HTTP ' + r.status);
  }

  // SECURITY
  console.log('\n\x1b[35m[SECURITY]\x1b[0m');
  // SQL injection
  const sqliR = await fetch(BASE + "/api/photographers?q=' OR 1=1 --&page=0", {headers: clientH});
  if (sqliR.status !== 500) console.log('\x1b[32m[PASS]\x1b[0m SQL injection - no 500 (HTTP ' + sqliR.status + ')');
  else console.log('\x1b[31m[FAIL]\x1b[0m SQL injection triggered 500!');
  results.push({name: 'SQL injection', status: sqliR.status, pass: sqliR.status !== 500});

  // BRANDING CHECK - forgot password
  console.log('\n\x1b[35m[FORGOT PASSWORD]\x1b[0m');
  const fpR = await fetch(BASE + '/api/v1/auth/forgot-password', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email: 'testclient@snapzera.com'})
  });
  console.log('  HTTP ' + fpR.status + ': ' + (await fpR.text()).substring(0, 100));

  // SUMMARY
  const passed = results.filter(r => r.pass).length;
  const failed = results.filter(r => !r.pass);
  console.log('\n\x1b[36m═══ SUMMARY ═══\x1b[0m');
  console.log('Passed: \x1b[32m' + passed + '\x1b[0m / ' + results.length);
  if (failed.length > 0) {
    console.log('\x1b[31mFailed:\x1b[0m');
    failed.forEach(f => console.log('  - ' + f.name + ' (HTTP ' + f.status + ')'));
  }
}

run().catch(e => { console.error('Fatal:', e); process.exit(1); });
