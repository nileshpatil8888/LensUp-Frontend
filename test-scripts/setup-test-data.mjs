// Create test photographer profile and admin user
const BASE = 'http://localhost:8089';

async function run() {
  // Login as the test photographer (userId=20)
  const photoLoginR = await fetch(BASE + '/api/v1/auth/signin', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email:'testphoto@snapzera.com', password:'Test@1234'})
  });
  const {token: photoToken, userId: photoUserId} = await photoLoginR.json();
  const photoH = {'Content-Type':'application/json', 'Authorization': 'Bearer ' + photoToken};

  console.log(`Logged in as PHOTOGRAPHER (userId=${photoUserId})`);

  // Create photographer profile
  const createReq = {
    displayName: 'Test Photographer',
    bio: 'Professional wedding and portrait photographer with 5 years of experience. Capturing beautiful moments in Mumbai and surrounding areas.',
    city: 'Mumbai',
    state: 'Maharashtra',
    phone: '9876543210',
    categories: ['WEDDING', 'PORTRAIT'],
    pricePerDay: 15000,
    portfolioLinks: ['https://portfolio.example.com/testphotographer'],
    instagram: '@testphotographer',
  };

  const createR = await fetch(BASE + '/api/photographers', {
    method: 'POST',
    headers: photoH,
    body: JSON.stringify(createReq)
  });
  console.log('Create photographer profile: HTTP ' + createR.status + ' -> ' + (await createR.text()).substring(0, 300));

  // Check if profile now exists
  const checkR = await fetch(BASE + '/api/photographers/user/' + photoUserId, {headers: photoH});
  console.log('Get by userId after create: HTTP ' + checkR.status + ' -> ' + (await checkR.text()).substring(0, 200));

  // Create ADMIN user (via signup - check if admin role is accepted)
  const adminSignupR = await fetch(BASE + '/api/v1/auth/signup', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({
      email: 'testadmin@snapzera.com',
      password: 'Admin@1234',
      firstName: 'Test',
      lastName: 'Admin',
      role: 'ADMIN'
    })
  });
  console.log('\nCreate ADMIN user: HTTP ' + adminSignupR.status + ' -> ' + (await adminSignupR.text()).substring(0, 200));

  // Try admin login
  const adminLoginR = await fetch(BASE + '/api/v1/auth/signin', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email:'testadmin@snapzera.com', password:'Admin@1234'})
  });
  if (adminLoginR.status === 200) {
    const {token: adminToken, role} = await adminLoginR.json();
    console.log('Admin login: HTTP 200, role=' + role);
    const adminH = {'Content-Type':'application/json', 'Authorization': 'Bearer ' + adminToken};
    
    // Test admin endpoints
    const statsR = await fetch(BASE + '/api/admin/stats', {headers: adminH});
    console.log('GET /api/admin/stats with admin token: HTTP ' + statsR.status + ' -> ' + (await statsR.text()).substring(0, 200));
    
    const usersR = await fetch(BASE + '/api/admin/users', {headers: adminH});
    console.log('GET /api/admin/users with admin token: HTTP ' + usersR.status + ' -> ' + (await usersR.text()).substring(0, 200));
  } else {
    console.log('Admin login failed: HTTP ' + adminLoginR.status + ' -> ' + (await adminLoginR.text()).substring(0, 100));
  }
}

run().catch(e => { console.error('Fatal:', e); process.exit(1); });
