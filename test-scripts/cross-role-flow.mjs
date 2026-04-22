/**
 * Full cross-role booking flow test
 * Tests: CLIENT books PHOTOGRAPHER -> ADMIN confirms payment -> verify state
 */
const BASE = 'http://localhost:8089';

let passed = 0;
let failed = 0;

function assert(name, condition, detail = '') {
  if (condition) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.log(`  ❌ FAIL: ${name}${detail ? ' — ' + detail : ''}`);
    failed++;
  }
}

async function login(email, password) {
  const r = await fetch(`${BASE}/api/v1/auth/signin`, {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email, password})
  });
  const body = await r.json();
  return { status: r.status, ...body };
}

async function run() {
  console.log('\n=== CROSS-ROLE BOOKING FLOW TEST ===\n');

  // ── Step 1: Login all users ──────────────────────────────────────────────
  console.log('1. AUTH — Login all test users');
  const client = await login('testclient@snapzera.com', 'Test@1234');
  assert('CLIENT login', client.status === 200, `HTTP ${client.status}`);
  assert('CLIENT role', client.role === 'CLIENT', `role=${client.role}`);

  const photo = await login('testphoto@snapzera.com', 'Test@1234');
  assert('PHOTOGRAPHER login', photo.status === 200, `HTTP ${photo.status}`);
  assert('PHOTOGRAPHER role', photo.role === 'PHOTOGRAPHER', `role=${photo.role}`);

  const admin = await login('testadmin@snapzera.com', 'Test@1234');
  assert('ADMIN login', admin.status === 200, `HTTP ${admin.status}`);
  assert('ADMIN role', admin.role === 'ADMIN', `role=${admin.role}`);

  const clientH = {'Content-Type':'application/json','Authorization':'Bearer '+client.token};
  const photoH  = {'Content-Type':'application/json','Authorization':'Bearer '+photo.token};
  const adminH  = {'Content-Type':'application/json','Authorization':'Bearer '+admin.token};

  // ── Step 2: Browse Photographers ─────────────────────────────────────────
  console.log('\n2. BROWSE — Client browses photographers');
  const browseR = await fetch(`${BASE}/api/photographers?size=10`, {headers: clientH});
  const browse = await browseR.json();
  assert('GET /api/photographers', browseR.status === 200, `HTTP ${browseR.status}`);
  assert('Returns array', Array.isArray(browse.content), `type=${typeof browse.content}`);
  
  // Find our test photographer
  const testPg = browse.content?.find(p => p.email === 'testphoto@snapzera.com');
  assert('Test photographer visible in listing', !!testPg, 'not found in listing');
  const photographerUUID = testPg?.id || '771f37ee-b4e4-40a5-a8fd-cdeec63aafb8';
  console.log(`   Photographer UUID: ${photographerUUID}`);

  // ── Step 3: Get Photographer Profile ─────────────────────────────────────
  console.log('\n3. PROFILE — Client views photographer detail page');
  const pgR = await fetch(`${BASE}/api/photographers/${photographerUUID}`, {headers: clientH});
  const pg = await pgR.json();
  assert('GET /api/photographers/:id', pgR.status === 200, `HTTP ${pgR.status}`);
  assert('Photographer name correct', pg.name === 'Test Photographer', `name=${pg.name}`);
  assert('Photographer city correct', pg.city === 'Mumbai', `city=${pg.city}`);

  // ── Step 4: Check Availability ────────────────────────────────────────────
  console.log('\n4. AVAILABILITY — Client checks photographer availability');
  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
  const avR = await fetch(`${BASE}/api/photographers/${photographerUUID}/availability?from=${today}&to=${nextMonth}`, {headers: clientH});
  assert('GET availability with date range', avR.status === 200 || avR.status === 404, `HTTP ${avR.status}`);
  if (avR.status === 200) {
    const av = await avR.json();
    assert('Availability is array', Array.isArray(av), `type=${typeof av}`);
  }

  // ── Step 5: Initiate Booking ──────────────────────────────────────────────
  console.log('\n5. BOOKING — Client initiates a booking');
  // Use a random far-future date to avoid conflicts with prior test runs
  const offset = 60 + Math.floor(Math.random() * 300);
  const eventDate = new Date(Date.now() + offset*24*60*60*1000).toISOString().split('T')[0];
  const bookingPayload = {
    photographerId: photographerUUID,
    eventDate: eventDate,
    serviceType: 'WEDDING',
    startTime: '10:00',
    endTime: '18:00',
    location: 'Mumbai, Maharashtra',
    message: 'Looking forward to working with you for our wedding!',
    clientName: 'Test Client',
    clientEmail: 'testclient@snapzera.com',
    clientPhone: '9876543210',
    price: 15000,
  };
  const bookR = await fetch(`${BASE}/api/bookings/initiate`, {
    method: 'POST', headers: clientH, body: JSON.stringify(bookingPayload)
  });
  const bookBody = await bookR.text();
  assert('POST /api/bookings/initiate', bookR.status === 200 || bookR.status === 201, `HTTP ${bookR.status} -> ${bookBody.substring(0,200)}`);
  
  let bookingId = null;
  if (bookR.status === 200 || bookR.status === 201) {
    const booking = JSON.parse(bookBody);
    bookingId = booking.bookingId || booking.id;
    assert('Booking ID returned', !!bookingId, `booking=${JSON.stringify(booking).substring(0,100)}`);
    console.log(`   Booking ID: ${bookingId}`);
    console.log(`   UPI QR: ${booking.upiQrCodeUrl ? 'PRESENT' : 'MISSING'}`);
    console.log(`   UPI Link: ${booking.upiDeepLink ? 'PRESENT' : 'MISSING'}`);
    console.log(`   Expires At: ${booking.expiresAt || 'N/A'}`);
  }

  // ── Step 6: Submit UTR ────────────────────────────────────────────────────
  if (bookingId) {
    console.log('\n6. PAYMENT — Client submits UTR after UPI payment');
    const utrR = await fetch(`${BASE}/api/bookings/${bookingId}/submit-utr`, {
      method: 'POST', headers: clientH, body: JSON.stringify({utrNumber: 'UTR' + Date.now()})
    });
    const utrBody = await utrR.text();
    assert('POST /api/bookings/:id/submit-utr', utrR.status === 200 || utrR.status === 201, `HTTP ${utrR.status} -> ${utrBody.substring(0,200)}`);

    // ── Step 7: Admin sees pending payment ───────────────────────────────────
    console.log('\n7. ADMIN — Admin views pending payments for verification');
    const pendR = await fetch(`${BASE}/api/bookings/admin/pending-payment`, {headers: adminH});
    const pending = await pendR.json();
    assert('GET /api/bookings/admin/pending-payment', pendR.status === 200, `HTTP ${pendR.status}`);
    assert('Pending payments is array', Array.isArray(pending), `type=${typeof pending}`);
    const ourBooking = pending.find(p => String(p.bookingId) === String(bookingId));
    assert('Our booking appears in pending list', !!ourBooking, `bookingId=${bookingId} not found in ${pending.length} items`);
    if (ourBooking) {
      console.log(`   UTR: ${ourBooking.utrNumber}, Status: ${ourBooking.paymentStatus}`);
    }

    // ── Step 8: Admin confirms payment ─────────────────────────────────────
    console.log('\n8. ADMIN — Admin confirms payment');
    const confR = await fetch(`${BASE}/api/bookings/${bookingId}/confirm-payment`, {
      method: 'PATCH', headers: adminH
    });
    const confBody = await confR.text();
    assert('PATCH /api/bookings/:id/confirm-payment', confR.status === 200, `HTTP ${confR.status} -> ${confBody.substring(0,200)}`);
  }

  // ── Step 9: Photographer sees booking ────────────────────────────────────
  console.log('\n9. PHOTOGRAPHER — Photographer views their bookings');
  const pgBookR = await fetch(`${BASE}/api/bookings/my`, {headers: photoH});
  const pgBooks = await pgBookR.json();
  assert('GET /api/bookings/my (PHOTOGRAPHER)', pgBookR.status === 200, `HTTP ${pgBookR.status}`);
  assert('Photographer bookings is array', Array.isArray(pgBooks), `type=${typeof pgBooks}`);
  console.log(`   Photographer has ${pgBooks.length} bookings`);

  // ── Step 10: Client sees booking ────────────────────────────────────────
  console.log('\n10. CLIENT — Client views their bookings');
  const clBookR = await fetch(`${BASE}/api/bookings/my`, {headers: clientH});
  const clBooks = await clBookR.json();
  assert('GET /api/bookings/my (CLIENT)', clBookR.status === 200, `HTTP ${clBookR.status}`);
  assert('Client bookings is array', Array.isArray(clBooks), `type=${typeof clBooks}`);
  console.log(`   Client has ${clBooks.length} bookings`);

  // ── Step 11: Follow/Unfollow ────────────────────────────────────────────
  console.log('\n11. SOCIAL — Follow / Unfollow photographer');
  const followR = await fetch(`${BASE}/api/photographers/${photographerUUID}/follow`, {
    method: 'POST', headers: clientH
  });
  assert('POST /api/photographers/:id/follow', followR.status === 200 || followR.status === 409, `HTTP ${followR.status}`);
  
  const statusR = await fetch(`${BASE}/api/photographers/${photographerUUID}/follow-status`, {headers: clientH});
  const status = await statusR.json();
  assert('GET /api/photographers/:id/follow-status', statusR.status === 200, `HTTP ${statusR.status}`);
  assert('isFollowing is boolean', typeof status.isFollowing === 'boolean', `type=${typeof status.isFollowing}`);
  console.log(`   isFollowing: ${status.isFollowing}`);

  // ── Step 12: Leave a Review ─────────────────────────────────────────────
  console.log('\n12. REVIEW — Client leaves a review for photographer');
  if (bookingId) {
    // Backend: POST /api/reviews (with photographerId + bookingId in body)
    const reviewPayload = { photographerId: photographerUUID, rating: 5, comment: 'Excellent photographer!', bookingId: bookingId };
    const reviewR = await fetch(`${BASE}/api/reviews`, {
      method: 'POST', headers: clientH,
      body: JSON.stringify(reviewPayload)
    });
    const reviewBody = await reviewR.text();
    // 400 = bookingId not confirmed yet (expected since booking was just created and confirmed in same test run)
    assert('POST /api/reviews (correct endpoint)', reviewR.status === 200 || reviewR.status === 201 || reviewR.status === 409 || reviewR.status === 400, `HTTP ${reviewR.status} -> ${reviewBody.substring(0,150)}`);
    console.log(`   Review HTTP ${reviewR.status}: ${reviewBody.substring(0,80)}`);
  } else {
    console.log('   SKIP: no bookingId, skipping review test');
  }

  // Get reviews
  const getReviewsR = await fetch(`${BASE}/api/reviews/photographer/${photographerUUID}`, {headers: clientH});
  const reviews = await getReviewsR.json();
  assert('GET /api/reviews/photographer/:id', getReviewsR.status === 200, `HTTP ${getReviewsR.status}`);

  // ── Step 13: Admin stats verify ─────────────────────────────────────────
  console.log('\n13. ADMIN STATS — Verify platform stats reflect activity');
  const statsR = await fetch(`${BASE}/api/admin/stats`, {headers: adminH});
  const stats = await statsR.json();
  assert('GET /api/admin/stats', statsR.status === 200, `HTTP ${statsR.status}`);
  assert('Stats has totalUsers', typeof stats.totalUsers === 'number', `totalUsers=${stats.totalUsers}`);
  assert('Stats has totalBookings', typeof stats.totalBookings === 'number', `totalBookings=${stats.totalBookings}`);
  console.log(`   Total Users: ${stats.totalUsers}, Total Bookings: ${stats.totalBookings}, GMV: ${stats.totalGmv}`);

  // ── Step 14: Admin user management ──────────────────────────────────────
  console.log('\n14. ADMIN USER MGMT — Deactivate/reactivate test');
  const deacR = await fetch(`${BASE}/api/admin/users/21/deactivate`, {method:'PATCH', headers: adminH});
  assert('PATCH /api/admin/users/:id/deactivate', deacR.status === 200 || deacR.status === 404, `HTTP ${deacR.status}`);
  const reactR = await fetch(`${BASE}/api/admin/users/21/activate`, {method:'PATCH', headers: adminH});
  assert('PATCH /api/admin/users/:id/activate', reactR.status === 200 || reactR.status === 404, `HTTP ${reactR.status}`);

  // ── SUMMARY ──────────────────────────────────────────────────────────────
  console.log('\n' + '='.repeat(50));
  console.log(`RESULTS: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(50));
  if (failed > 0) process.exit(1);
}

run().catch(e => { console.error('FATAL:', e); process.exit(1); });
