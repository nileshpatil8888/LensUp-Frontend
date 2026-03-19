/**
 * LensUp Platform - Master Database Seeder
 * ==========================================
 * Generates 1000 realistic users with full content simulation.
 * 
 * SAFETY: Only runs when SEED_ENV=development (default for local dev)
 * 
 * Usage:
 *   node seed/seeder.mjs
 *   node seed/seeder.mjs --reset-only   (just truncate, no seed)
 *   node seed/seeder.mjs --skip-reset    (seed without truncating)
 * 
 * Password for all seeded users: Test@1234
 */

import pg from 'pg';
const { Pool } = pg;

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'Lensup',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'password',
  },
  seed: {
    totalUsers: 1000,
    clientCount: 700,
    photographerCount: 300,
    postsPerPhotographer: { min: 5, max: 15 },
    likesPerPost: { min: 2, max: 25 },
    commentsPerPost: { min: 0, max: 8 },
    bookingsCount: 600,
    reviewsCount: 400,
    reelsPerPhotographer: { min: 2, max: 6 },
    followsCount: 5000,
  },
  // BCrypt hash of "Test@1234" — 60 chars, $2a$ prefix for Spring Security compatibility
  bcryptHash: '$2a$10$aIrS3V7V2P1vYUGAxpX45.J1FjnGagU4V.dn1y8N2mpaQ6DwD4Rk.',
};

const FLAGS = {
  resetOnly: process.argv.includes('--reset-only'),
  skipReset: process.argv.includes('--skip-reset'),
};

// ============================================================================
// REALISTIC DATA POOLS
// ============================================================================

const MALE_FIRST_NAMES = [
  'Aarav','Advait','Aditya','Akash','Amit','Anand','Arjun','Arnav','Ayush','Bhavesh',
  'Chirag','Daksh','Dev','Dhruv','Farhan','Gaurav','Harsh','Ishaan','Jay','Kabir',
  'Karan','Kishan','Krishna','Kunal','Lakshya','Manish','Mohit','Nakul','Nikhil','Om',
  'Parth','Pranav','Rahul','Rajat','Rajesh','Rishi','Rohan','Sahil','Samar','Siddharth',
  'Suresh','Tarun','Uday','Varun','Vihaan','Vikram','Vivek','Yash','Yuvraj','Zain',
];

const FEMALE_FIRST_NAMES = [
  'Aanya','Aditi','Ananya','Anjali','Anushka','Avni','Diya','Divya','Esha','Gauri',
  'Isha','Jiya','Kavya','Khushi','Kiara','Kriti','Meera','Mira','Myra','Neha',
  'Nisha','Pari','Pooja','Priya','Radhika','Ria','Riya','Saanvi','Sakshi','Sanya',
  'Sara','Saumya','Shreya','Simran','Sneha','Swara','Tanvi','Tara','Trisha','Vanya',
  'Vedika','Vidya','Zara','Aisha','Alisha','Bhavna','Charvi','Disha','Hema','Inaya',
];

const LAST_NAMES = [
  'Agarwal','Arora','Bajaj','Bansal','Bhatt','Bose','Chauhan','Chopra','Das','Desai',
  'Dubey','Dutta','Garg','Ghosh','Goyal','Gupta','Iyer','Jain','Jha','Joshi',
  'Kapoor','Khan','Khanna','Kumar','Kulkarni','Mahajan','Malhotra','Mathur','Mehta','Menon',
  'Mishra','Mukherjee','Nair','Nanda','Pandey','Parikh','Patel','Pillai','Rajput','Rao',
  'Reddy','Saxena','Sengupta','Shah','Sharma','Shukla','Singh','Sinha','Soni','Thakur',
  'Tiwari','Trivedi','Varma','Verma','Yadav',
];

const CITIES = [
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Delhi', state: 'Delhi' },
  { city: 'Bangalore', state: 'Karnataka' },
  { city: 'Hyderabad', state: 'Telangana' },
  { city: 'Chennai', state: 'Tamil Nadu' },
  { city: 'Kolkata', state: 'West Bengal' },
  { city: 'Pune', state: 'Maharashtra' },
  { city: 'Ahmedabad', state: 'Gujarat' },
  { city: 'Jaipur', state: 'Rajasthan' },
  { city: 'Lucknow', state: 'Uttar Pradesh' },
  { city: 'Chandigarh', state: 'Chandigarh' },
  { city: 'Goa', state: 'Goa' },
  { city: 'Kochi', state: 'Kerala' },
  { city: 'Indore', state: 'Madhya Pradesh' },
  { city: 'Udaipur', state: 'Rajasthan' },
  { city: 'Mysore', state: 'Karnataka' },
  { city: 'Coimbatore', state: 'Tamil Nadu' },
  { city: 'Vadodara', state: 'Gujarat' },
  { city: 'Nagpur', state: 'Maharashtra' },
  { city: 'Bhopal', state: 'Madhya Pradesh' },
];

const CATEGORIES = [
  'WEDDING','PRE_WEDDING','PORTRAIT','FASHION','CORPORATE',
  'FOOD','PRODUCT','LIFESTYLE','SANGEET','HALDI','MEHENDI',
];

const SPECIALIZATIONS = [
  'Wedding Photography','Pre-Wedding Shoots','Portrait Photography','Fashion Photography',
  'Corporate Events','Food Photography','Product Photography','Lifestyle Photography',
  'Candid Photography','Drone Photography','Baby Photography','Maternity Photography',
  'Travel Photography','Architecture Photography','Wildlife Photography','Street Photography',
  'Documentary Photography','Sports Photography','Editorial Photography','Fine Art Photography',
];

const EQUIPMENT = [
  'Canon EOS R5','Canon EOS R6 Mark II','Nikon Z8','Nikon Z6 III','Sony A7 IV',
  'Sony A7R V','Fujifilm X-T5','Canon RF 70-200mm f/2.8','Nikon Z 24-70mm f/2.8',
  'Sony FE 85mm f/1.4','Godox AD600Pro','Profoto B10 Plus','DJI Mavic 3 Pro',
  'Manfrotto 055','Peak Design Travel Tripod','Canon Speedlite EL-1',
];

const CLIENT_BIOS = [
  'Love capturing moments through my lens. Always on the lookout for talented photographers.',
  'Photography enthusiast based in {city}. Wedding planning mode on!',
  'Passionate about visual storytelling. Looking for creative professionals.',
  'Event planner who appreciates great photography. Always connecting with the best.',
  'Soon-to-be-married and searching for the perfect wedding photographer!',
  'Fashion blogger looking for collaborations with talented photographers.',
  'Small business owner needing product photography services.',
  'Corporate event manager seeking professional photographers.',
  'Expecting parents looking for beautiful maternity and baby photos.',
  'Interior designer who loves architectural photography.',
  'Food blogger in need of appetizing food photography.',
  'Social media manager always on the hunt for great visual content.',
  'Art director with an eye for detail and composition.',
  'Lifestyle content creator based in {city}.',
  'Tech startup founder needing professional headshots and branding photos.',
];

const PHOTOGRAPHER_BIOS = [
  'Award-winning wedding photographer with {years}+ years of experience. Based in {city}.',
  'Capturing emotions, one frame at a time. Specialized in candid wedding photography.',
  '{years} years of telling love stories through my lens. Available for destination weddings.',
  'Fashion & editorial photographer featured in Vogue India and Elle.',
  'Corporate event specialist. Trusted by Fortune 500 companies.',
  'Food photographer creating mouthwatering visuals for restaurants and brands.',
  'Product photography expert helping e-commerce brands stand out.',
  'Documentary photographer with a passion for real stories.',
  'Fine art photographer blending traditional techniques with modern vision.',
  'Pre-wedding and couple portrait specialist in {city}.',
  'Nature and wildlife photographer turned wedding storyteller.',
  'Cinematic wedding filmmaker and photographer based in {city}.',
  'Portrait specialist known for natural light photography.',
  'Commercial photographer with a studio in {city}. Available for all assignments.',
  'Photojournalist turned wedding photographer. Every wedding is a unique story.',
];

const POST_CAPTIONS = {
  WEDDING: [
    'Golden hour magic at this beautiful venue ✨ #WeddingPhotography #GoldenHour',
    'The joy on their faces says it all 💕 Blessed to capture such moments',
    'Monsoon wedding magic 🌧️ Rain makes everything more romantic',
    'Dreamy Udaipur wedding at City Palace 🏰 #DestinationWedding',
    'Beach wedding in Goa — sand, sun, and love 🏖️',
    'Heritage property wedding — old world charm meets modern love',
    'First dance as husband and wife 💃🕺 #FirstDance',
    'The bridal entry that left everyone speechless 👰',
    'Groom squad looking sharp! 🤵 #GroomGoals',
    'Intimate garden ceremony captured in natural light 🌿',
    'Morning-after brunch shoot — relaxed and radiant',
    'Every detail of this wedding was magazine-worthy 📖 #WeddingInspiration',
    'Two hearts, one love story — honored to tell it 💍',
    'That "I do" moment still gives me chills every time 🥹',
    'Palace wedding grandeur meets modern elegance ✨',
    'Love looks so beautiful under fairy lights 💫 #WeddingDecor',
    'The pheras that sealed it all — pure devotion 🔥',
    'Candid moments are worth a thousand posed shots 📸',
    'When the bride and her father share that emotional dance 😢💕',
    'South Indian wedding — silk, gold, and traditions 🌺 #SouthIndianWedding',
    'The reception sparkled almost as much as the couple 🌟',
    'Minimalist wedding, maximum emotions #IntimateWedding',
  ],
  PRE_WEDDING: [
    'Another beautiful pre-wedding shoot in the books! #PreWedding #Love',
    'This couple brought so much energy to their shoot! #CoupleGoals',
    'Couple portraits in the misty mountains of Munnar ⛰️',
    'Pre-wedding magic at the Taj Mahal — timeless love 🕌',
    'Café vibes and stolen glances — urban pre-wedding 🏙️',
    'Forest trails and fairy tales — their love story ❤️ #ForestShoot',
    'Old town charm meets new love in Jaipur 🩷 #JaipurPreWedding',
    'Dancing in the rain because love doesn\'t wait for sunshine 🌧️',
    'Vineyard pre-wedding shoot — grapes and grace 🍇',
    'Beach bonfire pre-wedding — casual, fun, beautiful 🔥',
    'Desert love story under a canopy of stars ✨ #Jaisalmer',
    'Royal vibes at Amer Fort for this gorgeous couple 👑',
    'Boat ride love story on the backwaters of Kerala 🚣',
    'City skyline behind them, forever ahead 🌆 #UrbanRomance',
    'Matching outfits, matching smiles — #CoupleGoals',
    'Tea garden romance in Darjeeling 🍃 #DarjeelingDiaries',
    'Their chemistry made my job so easy! 📸 #NaturalChemistry',
    'Proposal re-enactment shoot — the tears were real 😭💍',
    'Sunset silhouettes that belong in a movie 🎬',
    'European-style streets of Pondicherry — perfect backdrop 🇫🇷',
  ],
  PORTRAIT: [
    'Sunset portraits never disappoint 🌅 #PortraitPhotography',
    'Studio session vibes 🎬 Creating magic one frame at a time',
    'Natural light + the right expression = perfection 🌟',
    'Headshots that tell your professional story 💼',
    'Outdoor portraits in the golden hour glow ☀️',
    'Moody portraits for the creatively inclined 🎭',
    'Environmental portraits — your story, your setting 📍',
    'The eyes always tell the real story 👁️ #PortraitMood',
    'Black and white portraits never go out of style 🖤',
    'Confidence captured in a single frame 💪',
    'Senior portraits with a creative twist 🎓',
    'Family portraits that become timeless heirlooms 👨‍👩‍👧‍👦',
    'Creative self-portrait series exploring identity 🪞',
    'Corporate headshots done right — personality meets professionalism 📸',
    'Vintage-style portrait session at the heritage studio 📷',
    'The art of catching genuine laughter on camera 😂',
    'Dramatic lighting for an editorial edge 💡',
    'Personal branding shoot — your face, your brand ✨',
    'Couple portrait session at sunrise — soft and dreamy 🌅',
    'Kids portrait magic — patience pays off every time 👶',
  ],
  FASHION: [
    'Behind the scenes of today\'s fashion editorial 👗',
    'Fashion week backstage — the beautiful chaos 🎭',
    'Runway moments frozen in time 🏃‍♀️ #FashionWeek',
    'Editorial shoot for the latest designer collection 🧵',
    'Street style photography in the heart of Mumbai 🏙️',
    'High fashion meets traditional Indian wear 🇮🇳 #IndianFashion',
    'Fabric, form, and fierce attitude 🔥 #FashionEditorial',
    'Magazine cover shoot — behind the glamour 💫',
    'Minimalist fashion, maximalist impact 🖤',
    'Jewelry lookbook — every sparkle counts ✨ #JewelryPhotography',
    'Bridal fashion editorial — lehengas that took our breath away 👰',
    'Menswear editorial — sharp lines, bold looks 🤵',
    'Sustainable fashion campaign — style with purpose 🌍',
    'Resort wear shoot on the beaches of Goa 🏖️ #ResortWear',
    'Athleisure brand campaign — move and groove 🏃',
    'Vintage meets vogue in this retro-inspired session 🕶️',
    'Accessories lookbook for the festive season 🪔',
    'Fashion photography is storytelling through style 📖',
    'Haute couture deserves haute photography 👑',
    'Neon lights and night fashion — urban edge 💜',
  ],
  CORPORATE: [
    'Corporate headshots done right. Professionalism meets personality.',
    'Product launch event coverage — sleek and sophisticated',
    'Conference photography that captures the energy of innovation 🎤',
    'Annual company gala — suited up and smiling 🥂',
    'Startup team photos with a creative edge 🚀',
    'Office culture captured candidly — the real story 📸',
    'Executive portraits for the new leadership team 👔',
    'Tech conference keynote — the moment of inspiration 💡',
    'Corporate retreat in the mountains — work meets wellness ⛰️',
    'Brand photography for the annual report 📊',
    'Award ceremony documentation — celebrating success 🏆',
    'Tradeshow booth photography — making your brand shine ✨',
    'Team building event coverage — laughter and teamwork 🤝',
    'Professional workspace interiors for your brand story 🏢',
    'Corporate social responsibility event documentation 🌱',
    'Business summit photography — ideas in action 💼',
    'Board meeting portraits with gravitas and warmth 📋',
    'Company anniversary celebration — milestones matter 🎂',
    'Modern co-working space portraits for the gig economy 💻',
    'CEO spotlight — leadership captured with authority 👤',
  ],
  FOOD: [
    'Street food photography tour through Old Delhi 🍛',
    'Fine dining aesthetics — every plate is a canvas 🎨',
    'South Indian thali looking absolutely divine 🍽️ #FoodPhotography',
    'Café brunch spread — flatlays that pop ☕',
    'Sizzling tandoori platter — the aroma should be visible! 🔥',
    'Dessert tower at the wedding reception — sweet dreams 🍰',
    'Farm-to-table restaurant shoot — fresh and vibrant 🌿',
    'Cocktail photography for the new bar menu 🍸',
    'Festival sweets beautifully styled and shot 🪔 #DiwaliSweets',
    'Chef in action — the art of plating 👨‍🍳',
    'Biryani from above — layers of love 🍚 #Biryani',
    'Artisan bakery shoot — the golden crust tells all 🥐',
    'Spice market colors that make you hungry 🌶️',
    'Ice cream parlor brand shoot — summer vibes 🍦',
    'Healthy bowl photography for the wellness brand 🥗',
    'Street chai and samosa — real India flavors ☕',
    'Wedding menu tasting session captured beautifully 🍴',
    'Chocolate truffle close-ups that tempt every scroll 🍫',
    'Restaurant interior and food pairing shots 🏪',
    'Midnight cravings lookbook for the delivery app 🌙',
  ],
  PRODUCT: [
    'E-commerce product shoot — clean, sharp, conversion-ready 🛍️',
    'Luxury watch photography — every detail matters ⌚',
    'Skincare brand flat-lay — glow up your feed ✨',
    'Tech gadget unboxing shoot for social media 📱',
    'Handcrafted jewelry showcase — artisan quality 💎',
    'Shoe brand campaign — every angle covered 👟',
    'Perfume bottle photography — capturing the essence 🌸',
    'Furniture catalog shoot — comfort meets style 🪑',
    'Stationery brand vibes — the details matter ✏️',
    'Sunglasses looking cooler than ever in this shoot 😎',
    'Candle brand photography — warmth you can see 🕯️',
    'Bag collection for the fall season 🍂 #ProductPhotography',
    'Electronics lifestyle shoot — tech in daily life 💻',
    'Ayurvedic products styled with traditional props 🌿',
    'Premium tea packaging shoot — elegance in every sip 🍵',
    'Cosmetics brand campaign — bold and beautiful 💄',
    'Plant-based products in their natural element 🌱',
    'Wedding invitation flat-lay for the stationery brand 💌',
    'Handmade soap collection looking gorgeous 🧼',
    'Sports equipment shoot — action meets precision ⚽',
  ],
  LIFESTYLE: [
    'Lifestyle content that tells a real story 📖 #LifestylePhotography',
    'Morning routine aesthetic — start the day right ☀️',
    'Travel diary frames from the Himalayan trails 🏔️',
    'Bookshelf and chai — cozy evening vibes 📚☕',
    'Yoga at sunrise — inner peace, outer beauty 🧘',
    'Weekend market vibes in the old city 🛒',
    'Festival of lights captured in its full glory 🪔 #Diwali',
    'Home office aesthetic for the remote work era 💻',
    'Beach vacation lifestyle shoot — footprints in the sand 🏖️',
    'Pet parent lifestyle — furry friends steal the show 🐕',
    'Fitness journey documentation — transformation in frames 💪',
    'Sunday brunch aesthetics — live your best life 🥂',
    'Music festival vibes — color, energy, freedom 🎶',
    'Meditation garden series — stillness speaks 🪷',
    'Urban cycling culture — the eco-warrior lifestyle 🚲',
    'Monsoon magic — petrichor and puddles 🌧️ #MonsoonVibes',
    'Pottery class moments — hands creating art 🏺',
    'Book club photoshoot — pages and perspectives 📖',
    'Sustainable living documentation — green is gorgeous 🌍',
    'Night market exploration — lights and bites ✨🍢',
  ],
  SANGEET: [
    'Sangeet night was absolutely electric! 💃🕺 #SangeetNight',
    'Dance floor on fire — the sangeet performances were unreal 🔥',
    'Choreographed perfection by the bride squad 💫',
    'The groom\'s surprise dance had everyone on their feet 🕺',
    'Bollywood night vibes at the sangeet ceremony 🎬',
    'When the families dance-off becomes the highlight 🏆',
    'Neon lights and Bollywood beats — sangeet done right 💜',
    'The couple\'s first dance was movie-worthy 🎥',
    'Musical night under the stars — sangeet magic ⭐',
    'DJ night meets traditional dance — best combo ever 🎵',
    'Matching outfits for the sangeet performance 👯',
    'Flash mob surprise by the groomsmen — priceless reactions 😂',
    'Sangeet rehearsal candids are just as beautiful 📸',
    'Traditional folk dance performance — roots and rhythm 🪘',
    'The stage setup for tonight\'s sangeet was insane 🎭',
    'Emotional mother-daughter dance at the sangeet 😢💕',
    'Couple\'s duet performance stole everyone\'s hearts 🎤',
    'Confetti cannons and killer moves — what a night! 🎊',
    'Behind the scenes at sangeet rehearsals — pure joy 🤗',
    'Sangeet fashion — sequins, shimmer, and style ✨',
  ],
  HALDI: [
    'Haldi ceremony vibes 💛 The colors, the joy, the celebration!',
    'Yellow everywhere — haldi ceremony in full swing 🌻',
    'The most fun pre-wedding ritual — haldi stories 📸',
    'Turmeric-stained smiles are the best smiles 😊💛',
    'Marigold magic at the haldi ceremony 🌼',
    'Traditional haldi setup with brass and flowers 🪔',
    'When the friends attack with haldi — pure chaos! 😂',
    'Bride looking radiant in her haldi outfit 👰💛',
    'Outdoor haldi ceremony by the pool — splash of color 🏊',
    'Groom\'s haldi — the boys went all out! 🤣',
    'Haldi plate setup — attention to every detail 🍛',
    'Dancing with turmeric-stained hands — pure happiness 💃',
    'Grandma applying haldi — generational love 👵💛',
    'Haldi ceremony at the family farmhouse — rustic vibes 🌾',
    'White and yellow theme haldi — clean and gorgeous 🤍💛',
    'Flower shower moment during the haldi ceremony 🌸',
    'The after-haldi glow is real ✨ #HaldiGlow',
    'Swimming pool haldi party — modern traditions 🎉',
    'Haldi shots that made the couple cry-laugh 😂😭',
    'Traditional haldi songs and rituals — culture preserved 🎶',
  ],
  MEHENDI: [
    'Mehendi designs so intricate, they deserve their own photoshoot',
    'The baraat was the most fun I\'ve had shooting in ages! 🐎',
    'Intricate bridal mehendi — art on skin 🎨 #MehendiDesign',
    'Bridal hands telling a love story through henna 💕',
    'When the groom\'s name is hidden in the mehendi 🔍',
    'Rajasthani style mehendi — traditional and gorgeous 🏰',
    'Modern minimalist mehendi designs trending this season ✨',
    'Mehendi artist at work — watch the magic happen 👩‍🎨',
    'Full arm mehendi that took 6 hours — worth every minute ⏰',
    'Arabic mehendi patterns — bold and beautiful 🌙',
    'Feet mehendi designs that complete the bridal look 🦶',
    'Mehendi ceremony setup with cushions and candles 🕯️',
    'Close-up shots of the detailed mehendi work 📸',
    'Mehendi drying while bride shares laughter with friends 😄',
    'Traditional mehendi songs — the celebration begins 🎵',
    'Mehendi favors and mini-ceremony details 🎁',
    'Indo-western mehendi designs for the modern bride 🌺',
    'Groom\'s mehendi — simple but significant 🤵',
    'Mehendi night fairy lights setup — dreamy vibes 💫',
    'The darkest mehendi stain means the deepest love 💛',
  ],
};

// Curated Unsplash image IDs organized by category
const CATEGORY_IMAGES = {
  WEDDING: [
    'photo-1519741497674-611481863552','photo-1511285560929-80b456fea0bc','photo-1460978812857-470ed1c77af0',
    'photo-1532712938310-34cb3982ef74','photo-1465495976277-4387d4b0b4c6','photo-1507504031003-b417219a0fde',
    'photo-1519225421980-715cb0215aed','photo-1544078751-58fee2d8a03b','photo-1515934751635-c81c6bc9a2d8',
    'photo-1549416878-c18a66bbc472','photo-1583939003579-730e3918a45a','photo-1591604466107-ec97de577aff',
    'photo-1606216794079-73f85bbd57d5','photo-1520854221256-17451cc331bf','photo-1585652757173-57990d0454e6',
    'photo-1519125323398-675f0ddb6308','photo-1505932794465-147d9ae241b1','photo-1521747116042-5a810fda9664',
    'photo-1546032996-6dfacbacbf3f','photo-1471897488648-5eae4ac6686b',
  ],
  PRE_WEDDING: [
    'photo-1529634597503-139d3726fed5','photo-1522673607200-164d1b6ce486','photo-1516589178581-6cd7833ae3b2',
    'photo-1494774157365-9e04c6720e47','photo-1518199266791-5375a83190b7','photo-1502672260266-1c1ef2d93688',
    'photo-1545232979-8bf68ee9b1af','photo-1474552226712-ac0f0961a954','photo-1518568814500-bf0f8d125f46',
    'photo-1521038199265-bc482db0f923','photo-1519671282429-b44660ead0a7','photo-1522863602710-27c39ae7aabb',
    'photo-1508214751196-bcfd4ca60f91','photo-1504730030853-aeeb603e2065','photo-1533759413974-67b4e838ade2',
    'photo-1515377905703-c4788e51af15','photo-1566737236500-c8ac43014a67','photo-1516733968668-dbdce39c0651',
    'photo-1518611012118-696072aa579a','photo-1490730141103-6cac27aaab94',
  ],
  PORTRAIT: [
    'photo-1531746020798-e6953c6e8e04','photo-1494790108377-be9c29b29330','photo-1507003211169-0a1dd7228f2d',
    'photo-1534528741775-53994a69daeb','photo-1506794778202-cad84cf45f1d','photo-1544005313-94ddf0286df2',
    'photo-1521119989659-a83eee488004','photo-1517841905240-472988babdf9','photo-1502823403499-6ccfcf4fb453',
    'photo-1519085360753-af0119f7cbe7','photo-1504257432389-52343af06ae3','photo-1524504388940-b1c1722653e1',
    'photo-1542596768-5d1d21f1cf98','photo-1500648767791-00dcc994a43e','photo-1499996860823-5214fcc65f8f',
    'photo-1508341591423-4347099e1f19','photo-1518577915332-c2a19f149a75','photo-1504703395950-b89145a5425b',
    'photo-1488426862026-3ee34a7d66df','photo-1529626455594-4ff0802cfb7e',
  ],
  FASHION: [
    'photo-1509631179647-0177331693ae','photo-1515886657613-9f3515b0c78f','photo-1558618666-fcd25c85f82e',
    'photo-1469460340997-2f854421e72f','photo-1529139574466-a303027c1d8b','photo-1558171813-4c088753af8f',
    'photo-1496747611176-843222e1e57c','photo-1495385794356-15371f348c31','photo-1483985988355-763728e1935b',
    'photo-1544957992-20514f595d6f','photo-1490481651871-ab68de25d43d','photo-1485968579580-b6d095142e6e',
    'photo-1504051771394-dd2e66b2e08f','photo-1506152983158-b4a74a01c721','photo-1445205170230-053b83016050',
    'photo-1492707892479-7bc8d5a4ee93','photo-1475180098004-ca77a66827be','photo-1487222477894-8943e31ef7b2',
    'photo-1524532787116-e70228437bbe','photo-1502716119720-b23a1e3f4c02',
  ],
  CORPORATE: [
    'photo-1556761175-5973dc0f32e7','photo-1560472354-b33ff0c44a43','photo-1531482615713-2afd69097998',
    'photo-1517048676732-d65bc937f952','photo-1542744173-8e7e53415bb0','photo-1523580494863-6f3031224c94',
    'photo-1556761175-b413da4baf72','photo-1524178232363-1fb2b075b655','photo-1552664730-d307ca884978',
    'photo-1505373877841-8d25f7d46678','photo-1559136555-9303baea8ebd','photo-1519389950473-47ba0277781c',
    'photo-1553877522-43269d4ea984','photo-1551836022-deb4988cc6c0','photo-1560523159-4a9692d222ef',
    'photo-1542744094-24638eff58bb','photo-1522071820081-009f0129c71c','photo-1520333789090-1afc82db536a',
    'photo-1507679799987-c73779587ccf','photo-1497215842964-222b430dc094',
  ],
  FOOD: [
    'photo-1504674900247-0877df9cc836','photo-1493770348161-369560ae357d','photo-1476224203421-9ac39bcb3327',
    'photo-1498837167922-ddd27525d352','photo-1512621776951-a57141f2eefd','photo-1540189549336-e6e99c3679fe',
    'photo-1565299624946-b28f40a0ae38','photo-1567620905732-2d1ec7ab7445','photo-1565958011703-44f9829ba187',
    'photo-1482049016688-2d3e1b311543','photo-1484723091739-30a097e8f929','photo-1473093295043-cdd812d0e601',
    'photo-1563379926898-05f4575a45d8','photo-1506354666786-959d6d497f1a','photo-1414235077428-338989a2e8c0',
    'photo-1504754524776-8f4f37790ca0','photo-1455619452474-d2be8b1e70cd','photo-1466637574441-749b8f19452f',
    'photo-1517244683847-7456b63c5969','photo-1529042410759-befb1204b468',
  ],
  PRODUCT: [
    'photo-1505740420928-5e560c06d30e','photo-1523275335684-37898b6baf30','photo-1526170375885-4d8ecf77b99f',
    'photo-1560343090-f0409e92791a','photo-1491553895911-0055eca6402d','photo-1585386959984-a4155224a1ad',
    'photo-1542291026-7eec264c27ff','photo-1583394838336-acd977736f90','photo-1572635196237-14b3f281503f',
    'photo-1546868871-af0de0ae72be','photo-1524592094714-0f0654e20314','photo-1511499767150-a48a237f0083',
    'photo-1503602642458-232111445657','photo-1559056199-641a0ac8b55e','photo-1581235720704-06d3acfcb36f',
    'photo-1609042890411-f1a18c290ac2','photo-1608571423902-eed4a5ad8108','photo-1595341888016-a392ef81b7de',
    'photo-1576566588028-4147f3842f27','photo-1611930022073-b7a4ba5fcccd',
  ],
  LIFESTYLE: [
    'photo-1506126613408-eca07ce68773','photo-1544367567-0f2fcb009e0b','photo-1490645935967-10de6ba17061',
    'photo-1545205597-3d9d02c29597','photo-1517457373958-b7bdd4587205','photo-1519389950473-47ba0277781c',
    'photo-1528716321680-815a8cdb8cbe','photo-1475483768296-6163e8f4abea','photo-1502920917128-1aa500764cbd',
    'photo-1499750310107-5fef28a66643','photo-1542831371-29b0f74f9713','photo-1513542789411-b6a5d4f31634',
    'photo-1519834785169-98be25ec3f84','photo-1476610182048-b716b8515aaa','photo-1507525428034-b723cf961d3e',
    'photo-1504280390367-361c6d9f38f4','photo-1501785888041-af3ef285b470','photo-1532274402911-5a369e4c4bb5',
    'photo-1495197359483-d092478c170a','photo-1441974231531-c6227db76b6e',
  ],
  SANGEET: [
    'photo-1533174072545-7a4b6ad7a6c3','photo-1429962714451-bb934ecdc4ec','photo-1514525253161-7a46d19cd819',
    'photo-1504196606672-aef5c9cefc92','photo-1501281668745-f7f57925c3b4','photo-1493225457124-a3eb161ffa5f',
    'photo-1470225620780-dba8ba36b745','photo-1516450360452-9312f5e86fc7','photo-1524368535928-5b5e00ddc76b',
    'photo-1492684223066-81342ee5ff30','photo-1517263904808-5dc91e3e7044','photo-1459749411175-04bf5292ceea',
    'photo-1485579149621-3123dd979885','photo-1506157786151-b8491531f063','photo-1511192336575-5a79af67a629',
    'photo-1478147427282-58a87a120781','photo-1546456073-ea246a7bd25f','photo-1508854710579-5cecc3a9ff17',
    'photo-1547153760-18fc86324498','photo-1571266028243-3716f02d2d4a',
  ],
  HALDI: [
    'photo-1596436889106-be35e843f974','photo-1464699908537-0954e50791ee','photo-1490750967868-88aa4f44baee',
    'photo-1508610048659-a06b669e3321','photo-1531058020387-3be344556be6','photo-1517423440428-a5a00ad493e8',
    'photo-1490750967868-88aa4f44baee','photo-1518709268805-4e9042af9f23','photo-1526047932273-341f2a7631f9',
    'photo-1506905925346-21bda4d32df4','photo-1487530811176-3780de880c2d','photo-1501004318855-e7dea6590e67',
    'photo-1504198453319-5ce911bafcde','photo-1504567961542-e24d9439a724','photo-1510590337019-5ef8d3d32116',
    'photo-1500514966906-fe245eea9344','photo-1508138221679-760a23a2285b','photo-1508739773434-c26b3d09e071',
    'photo-1503149779833-1de50ebe5f8a','photo-1502786129293-79981df4e689',
  ],
  MEHENDI: [
    'photo-1519167758481-83f550bb49b3','photo-1596436889106-be35e843f974','photo-1504198453319-5ce911bafcde',
    'photo-1518709268805-4e9042af9f23','photo-1523580494863-6f3031224c94','photo-1517423440428-a5a00ad493e8',
    'photo-1526047932273-341f2a7631f9','photo-1606800052052-a08af7148866','photo-1508610048659-a06b669e3321',
    'photo-1531058020387-3be344556be6','photo-1507503396255-e41d0db0bec7','photo-1503149779833-1de50ebe5f8a',
    'photo-1502786129293-79981df4e689','photo-1500514966906-fe245eea9344','photo-1508138221679-760a23a2285b',
    'photo-1508739773434-c26b3d09e071','photo-1510590337019-5ef8d3d32116','photo-1504567961542-e24d9439a724',
    'photo-1487530811176-3780de880c2d','photo-1506905925346-21bda4d32df4',
  ],
};

const COMMENT_TEXTS = [
  'Absolutely stunning! 😍','This is incredible work!','Love the lighting in this shot!',
  'Pure magic! ✨','Can you share more from this shoot?','The colors are unreal!',
  'Wow, this is beautiful!','Amazing composition!','How do you make it look so effortless?',
  'Dream wedding vibes 💕','This photographer is so talented!','Bookmarking this for inspiration!',
  'The couple looks so happy!','Everything about this is perfect','Goals! 🙌',
  'Such a beautiful venue!','The emotion in this photo is palpable','Masterpiece! 🎨',
  'This is why you\'re the best!','Can\'t stop looking at this','Breathtaking! 🌟',
  'So ethereal!','I need a photographer like you for my wedding!','Pure artistry 📷',
  'The way you capture light is unmatched','Simply gorgeous!','Love love love this! ❤️',
  'Incredible talent right here','This deserves an award!','So dreamy!',
  'Absolutely perfect!','You have such a great eye!','Stunning capture!',
  'The details are everything!','Beautiful work as always','This made my day! 😊',
  'Perfection in every pixel','Your style is so unique','Inspiration overload!',
  'Cannot even handle how gorgeous this is','The best I\'ve seen today! 💯',
];

const SERVICE_TYPES = [
  'Wedding Photography','Pre-Wedding Shoot','Portrait Session','Fashion Editorial',
  'Corporate Event','Product Photography','Birthday Party','Engagement Ceremony',
  'Maternity Shoot','Baby Photography','Haldi Ceremony','Sangeet Night',
  'Mehendi Function','Reception Coverage','Anniversary Celebration',
];

const LOCATIONS_FOR_EVENTS = [
  'The Taj Palace, Mumbai','ITC Grand Bharat, Gurugram','The Leela Palace, Bangalore',
  'Oberoi Udaivilas, Udaipur','Rambagh Palace, Jaipur','Taj Falaknuma Palace, Hyderabad',
  'JW Marriott Juhu, Mumbai','The Park, Chennai','Radisson Blu, Kolkata',
  'Fairmont, Jaipur','Le Meridien, Delhi','The Lalit Ashok, Bangalore',
  'Country Inn & Suites, Goa','Grand Hyatt, Mumbai','Trident, Bandra Kurla',
  'Novotel, Pune','Holiday Inn, Chandigarh','Vivanta by Taj, Goa',
  'Crowne Plaza, Ahmedabad','The Westin, Kolkata',
];

const REVIEW_COMMENTS = [
  'Absolutely phenomenal work! Every photo was a masterpiece. {name} captured our wedding beautifully.',
  'Professional, punctual, and incredibly talented. Couldn\'t have asked for a better photographer.',
  'The pre-wedding shoot was so much fun. {name} made us feel completely at ease.',
  'Good work overall, but I felt some key moments were missed during the reception.',
  'Outstanding! The candid shots were our absolute favorites. Highly recommended!',
  'Decent photographer but communication could have been better during the planning phase.',
  'Every single photo exceeded our expectations. {name} truly understands light and emotion.',
  'Creative, professional, and delivered on time. The portfolio album was gorgeous.',
  'Fantastic experience from start to finish. The team was supportive and skilled.',
  'Average experience. Some photos were great, but overall consistency could improve.',
  'Best decision we made for our wedding was hiring {name}. Truly world-class work.',
  'The product photos helped increase our sales by 40%. Excellent commercial photography.',
  'Great corporate event coverage. Clean, professional, and well-organized.',
  'Amazing baby photography session! So patient with our little one. Beautiful results.',
  'The drone shots of our venue were spectacular. Added a whole new dimension to our album.',
];

const REEL_CAPTIONS = [
  'BTS from yesterday\'s wedding shoot 🎬 #WeddingBTS',
  '5 seconds of pure magic ✨ #Cinematic',
  'The bridal entry that gave everyone goosebumps 👰',
  'Editing workflow for this dreamy portrait 📸',
  'Drone footage of this insane venue 🚁',
  'Before vs After — the power of editing 🖥️',
  'Golden hour timelapse at the beach 🌅',
  'How I set up lighting for indoor ceremonies 💡',
  'The groom\'s reaction when he saw the bride 😍',
  'POV: You\'re a wedding photographer and the sunset hits different 🌆',
  'Quick tips for better couple portraits 📷',
  'Monsoon wedding vibes — rain + romance 🌧️❤️',
  'Camera gear I can\'t live without 🎒',
  'Mehendi ceremony color explosion 🎨',
  'First look reveal — pure emotions 💕',
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[rand(0, arr.length - 1)];
}

function pickN(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, arr.length));
}

function pickUnique(arr, min, max) {
  return pickN(arr, rand(min, max));
}

function uuid() {
  // Generate v4 UUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function randomDate(daysBack = 365) {
  const now = new Date();
  const past = new Date(now.getTime() - rand(1, daysBack) * 86400000);
  past.setHours(rand(6, 22), rand(0, 59), rand(0, 59));
  return past.toISOString().replace('T', ' ').replace('Z', '');
}

function randomFutureDate(daysAhead = 90) {
  const now = new Date();
  const future = new Date(now.getTime() + rand(1, daysAhead) * 86400000);
  return future.toISOString().split('T')[0];
}

function randomPastDate(daysBack = 60) {
  const now = new Date();
  const past = new Date(now.getTime() - rand(1, daysBack) * 86400000);
  return past.toISOString().split('T')[0];
}

function escapeStr(s) {
  if (s === null || s === undefined) return 'NULL';
  return `'${String(s).replace(/'/g, "''")}'`;
}

function profilePhotoUrl(gender, index) {
  const type = gender === 'male' ? 'men' : 'women';
  return `https://randomuser.me/api/portraits/${type}/${index % 100}.jpg`;
}

function postImageUrl(seed, category) {
  // Use curated Unsplash images by category for realistic feed
  if (category && CATEGORY_IMAGES[category]) {
    const images = CATEGORY_IMAGES[category];
    const imageId = images[Math.abs(hashCode(seed)) % images.length];
    const width = pick([800, 900, 1000, 1200]);
    const height = pick([600, 700, 800, 900, 1000, 1200]);
    return `https://images.unsplash.com/${imageId}?w=${width}&h=${height}&fit=crop&auto=format&q=80`;
  }
  // Fallback to picsum
  const width = pick([800, 900, 1000, 1200]);
  const height = pick([600, 700, 800, 900, 1000, 1200]);
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return hash;
}

function reelVideoUrl(seed) {
  // Placeholder video URLs (in production these would be real)
  return `https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_${(seed % 30) + 1}mb.mp4`;
}

// ============================================================================
// DATA GENERATORS
// ============================================================================

function generateUsers() {
  const users = [];
  const usedEmails = new Set();

  // Generate 700 clients
  for (let i = 0; i < CONFIG.seed.clientCount; i++) {
    const isMale = Math.random() > 0.5;
    const firstName = isMale ? pick(MALE_FIRST_NAMES) : pick(FEMALE_FIRST_NAMES);
    const lastName = pick(LAST_NAMES);
    const city = pick(CITIES);
    let email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${rand(1, 999)}@gmail.com`;
    while (usedEmails.has(email)) {
      email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${rand(1, 9999)}@gmail.com`;
    }
    usedEmails.add(email);

    users.push({
      email,
      firstName,
      lastName,
      role: 'CLIENT',
      gender: isMale ? 'male' : 'female',
      city: city.city,
      state: city.state,
      phone: `+91 ${rand(70000, 99999)} ${rand(10000, 99999)}`,
      bio: pick(CLIENT_BIOS).replace('{city}', city.city),
      photoIndex: i,
      createdAt: randomDate(365),
    });
  }

  // Generate 300 photographers
  for (let i = 0; i < CONFIG.seed.photographerCount; i++) {
    const isMale = Math.random() > 0.45;
    const firstName = isMale ? pick(MALE_FIRST_NAMES) : pick(FEMALE_FIRST_NAMES);
    const lastName = pick(LAST_NAMES);
    const city = pick(CITIES);
    let email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.photo${rand(1, 999)}@lensup.com`;
    while (usedEmails.has(email)) {
      email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.photo${rand(1, 9999)}@lensup.com`;
    }
    usedEmails.add(email);

    const years = rand(2, 15);
    users.push({
      email,
      firstName,
      lastName,
      role: 'PHOTOGRAPHER',
      gender: isMale ? 'male' : 'female',
      city: city.city,
      state: city.state,
      phone: `+91 ${rand(70000, 99999)} ${rand(10000, 99999)}`,
      bio: pick(PHOTOGRAPHER_BIOS).replace('{city}', city.city).replace('{years}', String(years)),
      photoIndex: i,
      yearsExperience: years,
      startingPrice: pick([5000, 8000, 10000, 15000, 20000, 25000, 30000, 50000]),
      categories: pickUnique(CATEGORIES, 2, 5),
      specializations: pickUnique(SPECIALIZATIONS, 2, 4),
      equipment: pickUnique(EQUIPMENT, 2, 5),
      createdAt: randomDate(730),
    });
  }

  return users;
}

// ============================================================================
// SQL GENERATION
// ============================================================================

function buildResetSQL() {
  return `
-- =====================================================
-- PHASE 1: CONTROLLED DATABASE RESET
-- =====================================================
-- Safety check: Only run in development environment
DO $$
BEGIN
  -- This seeder is designed for development/testing only
  RAISE NOTICE 'Starting LensUp database reset...';
END $$;

-- Disable triggers temporarily for clean truncation
SET session_replication_role = 'replica';

-- Truncate all tables in dependency order (CASCADE handles FKs)
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'reel_saves','reel_likes','reel_comments','reels','shares',
    'likes','comments','posts','reviews','bookings',
    'photographer_time_slots','photographer_categories','photographers',
    'follows','portfolio_links','specializations','services_offered',
    'equipment_used','user_profiles','users'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=tbl) THEN
      EXECUTE format('TRUNCATE TABLE %I CASCADE', tbl);
      RAISE NOTICE 'Truncated: %', tbl;
    ELSE
      RAISE NOTICE 'Skipped (not found): %', tbl;
    END IF;
  END LOOP;
END $$;

-- Re-enable triggers
SET session_replication_role = 'origin';

-- Reset sequences
DO $$
DECLARE
  seq RECORD;
BEGIN
  FOR seq IN 
    SELECT sequence_name FROM information_schema.sequences 
    WHERE sequence_schema = 'public'
  LOOP
    EXECUTE format('ALTER SEQUENCE %I RESTART WITH 1', seq.sequence_name);
  END LOOP;
  RAISE NOTICE 'All sequences reset.';
END $$;

-- Verify clean state
DO $$
DECLARE
  cnt BIGINT;
BEGIN
  SELECT COUNT(*) INTO cnt FROM users;
  IF cnt > 0 THEN
    RAISE EXCEPTION 'Reset failed: users table still has % rows', cnt;
  END IF;
  RAISE NOTICE 'Database reset complete. All tables empty.';
END $$;
`;
}

function buildUsersSQL(users) {
  const lines = [];
  lines.push(`
-- =====================================================
-- PHASE 2: SEED ${CONFIG.seed.totalUsers} REALISTIC USERS
-- =====================================================
`);

  // Batch insert into users table (auth service)
  const batchSize = 100;
  for (let b = 0; b < users.length; b += batchSize) {
    const batch = users.slice(b, b + batchSize);
    lines.push(`INSERT INTO users (email, password, first_name, last_name, role, phone, bio, profile_picture, is_active, created_at, updated_at, name, profile_image) VALUES`);
    
    const rows = batch.map((u, idx) => {
      const photoUrl = profilePhotoUrl(u.gender, u.photoIndex);
      const fullName = `${u.firstName} ${u.lastName}`;
      return `(${escapeStr(u.email)}, ${escapeStr(CONFIG.bcryptHash)}, ${escapeStr(u.firstName)}, ${escapeStr(u.lastName)}, ${escapeStr(u.role)}, ${escapeStr(u.phone)}, ${escapeStr(u.bio)}, ${escapeStr(photoUrl)}, true, ${escapeStr(u.createdAt)}, ${escapeStr(u.createdAt)}, ${escapeStr(fullName)}, ${escapeStr(photoUrl)})`;
    });
    
    lines.push(rows.join(',\n') + ';\n');
  }

  return lines.join('\n');
}

function buildUserProfilesSQL(users) {
  const lines = [];
  lines.push(`
-- =====================================================
-- USER PROFILES (user-profile-service)
-- =====================================================
`);

  const batchSize = 50;
  for (let b = 0; b < users.length; b += batchSize) {
    const batch = users.slice(b, b + batchSize);
    lines.push(`INSERT INTO user_profiles (id, email, first_name, last_name, phone, avatar_url, bio, username, location, role, is_verified, created_at, updated_at) VALUES`);
    
    const rows = batch.map((u, idx) => {
      const profileUuid = u.profileUuid;
      const photoUrl = profilePhotoUrl(u.gender, u.photoIndex);
      const username = `${u.firstName.toLowerCase()}_${u.lastName.toLowerCase()}_${rand(100, 999)}`;
      const isVerified = u.role === 'PHOTOGRAPHER' ? Math.random() > 0.3 : Math.random() > 0.8;
      return `(${escapeStr(profileUuid)}, ${escapeStr(u.email)}, ${escapeStr(u.firstName)}, ${escapeStr(u.lastName)}, ${escapeStr(u.phone)}, ${escapeStr(photoUrl)}, ${escapeStr(u.bio)}, ${escapeStr(username)}, ${escapeStr(u.city)}, ${escapeStr(u.role)}, ${isVerified}, ${escapeStr(u.createdAt)}, ${escapeStr(u.createdAt)})`;
    });
    
    lines.push(rows.join(',\n') + ';\n');
  }

  // Add specializations for photographers
  const photographers = users.filter(u => u.role === 'PHOTOGRAPHER');
  lines.push(`-- Specializations for photographers`);
  for (const p of photographers) {
    if (p.specializations && p.specializations.length > 0) {
      const vals = p.specializations.map(s => `(${escapeStr(p.profileUuid)}, ${escapeStr(s)})`).join(',');
      lines.push(`INSERT INTO specializations (user_id, specialization) VALUES ${vals};`);
    }
  }

  // Equipment
  lines.push(`\n-- Equipment used`);
  for (const p of photographers) {
    if (p.equipment && p.equipment.length > 0) {
      const vals = p.equipment.map(e => `(${escapeStr(p.profileUuid)}, ${escapeStr(e)})`).join(',');
      lines.push(`INSERT INTO equipment_used (user_id, equipment) VALUES ${vals};`);
    }
  }

  // Portfolio links for photographers
  lines.push(`\n-- Portfolio links`);
  for (const p of photographers) {
    const numLinks = rand(3, 8);
    const links = [];
    for (let i = 0; i < numLinks; i++) {
      links.push(`(${escapeStr(p.profileUuid)}, ${escapeStr(postImageUrl(`portfolio-${p.email}-${i}`))})`);
    }
    lines.push(`INSERT INTO portfolio_links (user_id, link) VALUES ${links.join(',')};`);
  }

  return lines.join('\n');
}

function buildPhotographersSQL(users) {
  const photographers = users.filter(u => u.role === 'PHOTOGRAPHER');
  const lines = [];
  lines.push(`
-- =====================================================
-- PHOTOGRAPHER PROFILES (photographer-service)
-- =====================================================
`);

  const batchSize = 50;
  for (let b = 0; b < photographers.length; b += batchSize) {
    const batch = photographers.slice(b, b + batchSize);
    lines.push(`INSERT INTO photographers (id, name, bio, city, state, profile_image_url, rating, total_reviews, starting_price, max_price, created_at) VALUES`);
    
    const rows = batch.map(p => {
      const photoUrl = profilePhotoUrl(p.gender, p.photoIndex);
      const maxPrice = p.startingPrice * pick([2, 2.5, 3, 4, 5]);
      const rating = (3.5 + Math.random() * 1.5).toFixed(1);
      return `(${escapeStr(p.photographerUuid)}, ${escapeStr(p.firstName + ' ' + p.lastName)}, ${escapeStr(p.bio)}, ${escapeStr(p.city)}, ${escapeStr(p.state)}, ${escapeStr(photoUrl)}, ${rating}, 0, ${p.startingPrice}, ${maxPrice}, ${escapeStr(p.createdAt)})`;
    });
    
    lines.push(rows.join(',\n') + ';\n');
  }

  // Categories for each photographer
  lines.push(`-- Photographer categories`);
  for (const p of photographers) {
    if (p.categories && p.categories.length > 0) {
      const vals = p.categories.map(c => `(${escapeStr(p.photographerUuid)}, ${escapeStr(c)})`).join(',');
      lines.push(`INSERT INTO photographer_categories (photographer_id, category) VALUES ${vals};`);
    }
  }

  return lines.join('\n');
}

function buildPostsSQL(users) {
  const photographers = users.filter(u => u.role === 'PHOTOGRAPHER');
  const allUserIds = users.map((_, idx) => idx + 1); // 1-indexed DB IDs
  
  const lines = [];
  const posts = [];
  
  lines.push(`
-- =====================================================
-- PHASE 3: CONTENT SIMULATION — POSTS
-- =====================================================
`);

  let postId = 1;
  for (const p of photographers) {
    const numPosts = rand(CONFIG.seed.postsPerPhotographer.min, CONFIG.seed.postsPerPhotographer.max);
    // Photographer has categories from their profile; fallback to random
    const photographerCats = (p.categories && p.categories.length > 0) 
      ? p.categories 
      : pickN(CATEGORIES, rand(2, 4));
    
    for (let i = 0; i < numPosts; i++) {
      // Pick a category from this photographer's specializations
      const category = pick(photographerCats);
      // Pick caption matching the category
      const captionPool = POST_CAPTIONS[category] || POST_CAPTIONS['WEDDING'];
      const caption = pick(captionPool);
      const imageUrl = postImageUrl(`post-${p.userId}-${i}-${rand(1, 99999)}`, category);
      const price = pick([null, 5000, 8000, 10000, 15000, 20000, 25000, 30000, 50000, 75000, 100000]);
      const createdAt = randomDate(300);
      
      posts.push({
        id: postId,
        userId: p.userId,
        imageUrl,
        caption,
        category,
        price,
        createdAt,
      });
      postId++;
    }
  }

  // Batch insert posts
  const batchSize = 200;
  for (let b = 0; b < posts.length; b += batchSize) {
    const batch = posts.slice(b, b + batchSize);
    lines.push(`INSERT INTO posts (image_url, caption, price, category, created_at, user_id) VALUES`);
    const rows = batch.map(p => 
      `(${escapeStr(p.imageUrl)}, ${escapeStr(p.caption)}, ${p.price || 'NULL'}, ${escapeStr(p.category)}, ${escapeStr(p.createdAt)}, ${p.userId})`
    );
    lines.push(rows.join(',\n') + ';\n');
  }

  return { sql: lines.join('\n'), posts };
}

function buildLikesSQL(posts, totalUsers) {
  const lines = [];
  const likeSet = new Set();
  
  lines.push(`
-- =====================================================
-- LIKES (no duplicates, no self-likes)
-- =====================================================
`);

  const allLikes = [];
  
  for (const post of posts) {
    const numLikes = rand(CONFIG.seed.likesPerPost.min, CONFIG.seed.likesPerPost.max);
    const likerIds = new Set();
    
    for (let attempt = 0; attempt < numLikes * 3 && likerIds.size < numLikes; attempt++) {
      const likerId = rand(1, totalUsers);
      // No self-likes
      if (likerId === post.userId) continue;
      // No duplicate likes
      const key = `${post.id}-${likerId}`;
      if (likeSet.has(key)) continue;
      
      likeSet.add(key);
      likerIds.add(likerId);
      allLikes.push({ postId: post.id, userId: likerId });
    }
  }

  // Batch insert likes
  const batchSize = 500;
  for (let b = 0; b < allLikes.length; b += batchSize) {
    const batch = allLikes.slice(b, b + batchSize);
    lines.push(`INSERT INTO likes (post_id, user_id) VALUES`);
    const rows = batch.map(l => `(${l.postId}, ${l.userId})`);
    lines.push(rows.join(',\n') + ';\n');
  }

  lines.push(`\n-- Total likes generated: ${allLikes.length}`);
  return { sql: lines.join('\n'), totalLikes: allLikes.length };
}

function buildCommentsSQL(posts, totalUsers) {
  const lines = [];
  
  lines.push(`
-- =====================================================
-- COMMENTS
-- =====================================================
`);

  const allComments = [];
  
  for (const post of posts) {
    const numComments = rand(CONFIG.seed.commentsPerPost.min, CONFIG.seed.commentsPerPost.max);
    for (let i = 0; i < numComments; i++) {
      const commenterId = rand(1, totalUsers);
      const text = pick(COMMENT_TEXTS);
      const createdAt = randomDate(200);
      allComments.push({ postId: post.id, userId: commenterId, text, createdAt });
    }
  }

  // Batch insert comments
  const batchSize = 500;
  for (let b = 0; b < allComments.length; b += batchSize) {
    const batch = allComments.slice(b, b + batchSize);
    lines.push(`INSERT INTO comments (text, created_at, post_id, user_id) VALUES`);
    const rows = batch.map(c => `(${escapeStr(c.text)}, ${escapeStr(c.createdAt)}, ${c.postId}, ${c.userId})`);
    lines.push(rows.join(',\n') + ';\n');
  }

  lines.push(`\n-- Total comments generated: ${allComments.length}`);
  return { sql: lines.join('\n'), totalComments: allComments.length };
}

function buildBookingsSQL(users) {
  const clients = users.filter(u => u.role === 'CLIENT');
  const photographers = users.filter(u => u.role === 'PHOTOGRAPHER');
  const lines = [];
  
  lines.push(`
-- =====================================================
-- PHASE 4: BOOKING SIMULATION
-- =====================================================
`);

  const bookings = [];
  const statusWeights = [
    { status: 'PENDING', weight: 0.25 },
    { status: 'CONFIRMED', weight: 0.30 },
    { status: 'CANCELLED', weight: 0.10 },
    { status: 'COMPLETED', weight: 0.35 },
  ];

  function pickStatus() {
    const r = Math.random();
    let cumulative = 0;
    for (const sw of statusWeights) {
      cumulative += sw.weight;
      if (r <= cumulative) return sw.status;
    }
    return 'PENDING';
  }

  const bookingPairs = new Set();
  
  for (let i = 0; i < CONFIG.seed.bookingsCount; i++) {
    const client = pick(clients);
    const photographer = pick(photographers);
    const pairKey = `${client.userId}-${photographer.photographerUuid}-${rand(1,10000)}`;
    if (bookingPairs.has(pairKey)) continue;
    bookingPairs.add(pairKey);

    const status = pickStatus();
    const serviceType = pick(SERVICE_TYPES);
    const location = pick(LOCATIONS_FOR_EVENTS);
    const price = pick([10000, 15000, 20000, 25000, 30000, 40000, 50000, 75000, 100000, 150000]);
    
    // Completed/cancelled bookings are in the past, pending/confirmed in the future
    const eventDate = (status === 'COMPLETED' || status === 'CANCELLED') 
      ? randomPastDate(90) 
      : randomFutureDate(90);
    
    const startHour = rand(8, 16);
    const duration = rand(2, 6);

    const bookingUuid = uuid();
    const createdAt = randomDate(120);
    const message = `Hi, I would love to book you for our ${serviceType.toLowerCase()}. Looking forward to working together!`;
    const photographerNotes = status === 'CONFIRMED' || status === 'COMPLETED' 
      ? 'Looking forward to this! Will bring my full kit.' 
      : null;

    bookings.push({
      id: bookingUuid,
      userId: client.userId,
      photographerId: photographer.photographerUuid,
      serviceType,
      eventDate,
      startTime: `${String(startHour).padStart(2, '0')}:00:00`,
      endTime: `${String(startHour + duration).padStart(2, '0')}:00:00`,
      location,
      message,
      photographerNotes,
      price,
      status,
      createdAt,
    });
  }

  // Batch insert bookings
  const batchSize = 100;
  for (let b = 0; b < bookings.length; b += batchSize) {
    const batch = bookings.slice(b, b + batchSize);
    lines.push(`INSERT INTO bookings (id, user_id, photographer_id, service_type, event_date, start_time, end_time, location, message, photographer_notes, price, status, created_at, updated_at) VALUES`);
    const rows = batch.map(bk => 
      `(${escapeStr(bk.id)}, ${bk.userId}, ${escapeStr(bk.photographerId)}, ${escapeStr(bk.serviceType)}, ${escapeStr(bk.eventDate)}, ${escapeStr(bk.startTime)}, ${escapeStr(bk.endTime)}, ${escapeStr(bk.location)}, ${escapeStr(bk.message)}, ${bk.photographerNotes ? escapeStr(bk.photographerNotes) : 'NULL'}, ${bk.price}, ${escapeStr(bk.status)}, ${escapeStr(bk.createdAt)}, ${escapeStr(bk.createdAt)})`
    );
    lines.push(rows.join(',\n') + ';\n');
  }

  lines.push(`\n-- Total bookings generated: ${bookings.length}`);
  return { sql: lines.join('\n'), bookings };
}

function buildReviewsSQL(users, bookings) {
  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');
  const photographers = users.filter(u => u.role === 'PHOTOGRAPHER');
  const lines = [];
  
  lines.push(`
-- =====================================================
-- REVIEWS
-- =====================================================
`);

  const reviews = [];
  const reviewedPairs = new Set();

  // Reviews from completed bookings
  for (const booking of completedBookings) {
    if (Math.random() > 0.7) continue; // Not everyone reviews
    const pairKey = `${booking.userId}-${booking.photographerId}`;
    if (reviewedPairs.has(pairKey)) continue;
    reviewedPairs.add(pairKey);

    const photographer = photographers.find(p => p.photographerUuid === booking.photographerId);
    const pName = photographer ? `${photographer.firstName} ${photographer.lastName}` : 'the photographer';
    
    const rating = pick([3, 4, 4, 4, 5, 5, 5, 5]); // Skew positive
    const comment = pick(REVIEW_COMMENTS).replace('{name}', pName);

    reviews.push({
      id: uuid(),
      photographerId: booking.photographerId,
      clientId: booking.userId,
      bookingId: booking.id,
      rating,
      comment,
      createdAt: randomDate(60),
    });
  }

  // Additional reviews (not tied to bookings)
  const remainingCount = CONFIG.seed.reviewsCount - reviews.length;
  const clients = users.filter(u => u.role === 'CLIENT');
  
  for (let i = 0; i < remainingCount; i++) {
    const client = pick(clients);
    const photographer = pick(photographers);
    const pairKey = `${client.userId}-${photographer.photographerUuid}`;
    if (reviewedPairs.has(pairKey)) continue;
    reviewedPairs.add(pairKey);

    const pName = `${photographer.firstName} ${photographer.lastName}`;
    const rating = pick([3, 3, 4, 4, 4, 5, 5, 5, 5]);
    const comment = pick(REVIEW_COMMENTS).replace('{name}', pName);

    reviews.push({
      id: uuid(),
      photographerId: photographer.photographerUuid,
      clientId: client.userId,
      bookingId: null,
      rating,
      comment,
      createdAt: randomDate(180),
    });
  }

  // Batch insert reviews
  const batchSize = 100;
  for (let b = 0; b < reviews.length; b += batchSize) {
    const batch = reviews.slice(b, b + batchSize);
    lines.push(`INSERT INTO reviews (id, photographer_id, client_id, booking_id, rating, comment, created_at, updated_at) VALUES`);
    const rows = batch.map(r => 
      `(${escapeStr(r.id)}, ${escapeStr(r.photographerId)}, ${r.clientId}, ${r.bookingId ? escapeStr(r.bookingId) : 'NULL'}, ${r.rating}, ${escapeStr(r.comment)}, ${escapeStr(r.createdAt)}, ${escapeStr(r.createdAt)})`
    );
    lines.push(rows.join(',\n') + ';\n');
  }

  // Update photographer ratings based on actual reviews
  lines.push(`\n-- Update photographer average ratings from actual reviews`);
  lines.push(`UPDATE photographers p SET 
    rating = sub.avg_rating, 
    total_reviews = sub.review_count 
  FROM (
    SELECT photographer_id, 
           ROUND(AVG(rating)::numeric, 1) as avg_rating, 
           COUNT(*) as review_count 
    FROM reviews 
    GROUP BY photographer_id
  ) sub 
  WHERE p.id = sub.photographer_id;\n`);

  lines.push(`-- Total reviews generated: ${reviews.length}`);
  return lines.join('\n');
}

function buildFollowsSQL(users) {
  const lines = [];
  lines.push(`
-- =====================================================
-- FOLLOW RELATIONSHIPS
-- =====================================================
`);

  const followSet = new Set();
  const follows = [];
  
  for (let i = 0; i < CONFIG.seed.followsCount; i++) {
    const follower = pick(users);
    const following = pick(users);
    if (follower.profileUuid === following.profileUuid) continue;
    const key = `${follower.profileUuid}-${following.profileUuid}`;
    if (followSet.has(key)) continue;
    followSet.add(key);
    
    follows.push({
      id: uuid(),
      followerId: follower.profileUuid,
      followingId: following.profileUuid,
      createdAt: randomDate(180),
    });
  }

  const batchSize = 200;
  for (let b = 0; b < follows.length; b += batchSize) {
    const batch = follows.slice(b, b + batchSize);
    lines.push(`INSERT INTO follows (id, follower_id, following_id, created_at) VALUES`);
    const rows = batch.map(f => 
      `(${escapeStr(f.id)}, ${escapeStr(f.followerId)}, ${escapeStr(f.followingId)}, ${escapeStr(f.createdAt)})`
    );
    lines.push(rows.join(',\n') + ';\n');
  }

  lines.push(`-- Total follows generated: ${follows.length}`);
  return lines.join('\n');
}

function buildReelsSQL(users) {
  const photographers = users.filter(u => u.role === 'PHOTOGRAPHER');
  const lines = [];

  lines.push(`
-- =====================================================
-- REELS
-- =====================================================
`);

  const reels = [];
  
  for (const p of photographers) {
    const numReels = rand(CONFIG.seed.reelsPerPhotographer.min, CONFIG.seed.reelsPerPhotographer.max);
    for (let i = 0; i < numReels; i++) {
      const reelUuid = uuid();
      const caption = pick(REEL_CAPTIONS);
      const createdAt = randomDate(180);
      
      reels.push({
        id: reelUuid,
        mediaUrl: reelVideoUrl(rand(1, 1000)),
        caption,
        audioName: pick(['Trending Audio', 'Original Audio', 'Wedding Vibes', 'Cinematic BGM', 'Acoustic Love', 'Piano Melody', 'Bollywood Remix']),
        photographerId: p.photographerUuid,
        photographerName: `${p.firstName} ${p.lastName}`,
        photographerProfilePic: profilePhotoUrl(p.gender, p.photoIndex),
        likeCount: rand(10, 500),
        commentCount: rand(2, 50),
        shareCount: rand(0, 30),
        saveCount: rand(5, 100),
        viewCount: rand(100, 10000),
        createdAt,
      });
    }
  }

  const batchSize = 100;
  for (let b = 0; b < reels.length; b += batchSize) {
    const batch = reels.slice(b, b + batchSize);
    lines.push(`INSERT INTO reels (id, media_url, caption, audio_name, photographer_id, photographer_name, photographer_profile_pic, like_count, comment_count, share_count, save_count, view_count, created_at) VALUES`);
    const rows = batch.map(r => 
      `(${escapeStr(r.id)}, ${escapeStr(r.mediaUrl)}, ${escapeStr(r.caption)}, ${escapeStr(r.audioName)}, ${escapeStr(r.photographerId)}, ${escapeStr(r.photographerName)}, ${escapeStr(r.photographerProfilePic)}, ${r.likeCount}, ${r.commentCount}, ${r.shareCount}, ${r.saveCount}, ${r.viewCount}, ${escapeStr(r.createdAt)})`
    );
    lines.push(rows.join(',\n') + ';\n');
  }

  lines.push(`-- Total reels generated: ${reels.length}`);
  return lines.join('\n');
}

function buildValidationSQL() {
  return `
-- =====================================================
-- VALIDATION & INTEGRITY CHECKS
-- =====================================================
DO $$
DECLARE
  user_count BIGINT;
  profile_count BIGINT;
  photographer_count BIGINT;
  post_count BIGINT;
  like_count BIGINT;
  comment_count BIGINT;
  booking_count BIGINT;
  review_count BIGINT;
  follow_count BIGINT;
  reel_count BIGINT;
  orphan_likes BIGINT;
  orphan_comments BIGINT;
  duplicate_likes BIGINT;
  self_likes BIGINT;
BEGIN
  SELECT COUNT(*) INTO user_count FROM users;
  SELECT COUNT(*) INTO profile_count FROM user_profiles;
  SELECT COUNT(*) INTO photographer_count FROM photographers;
  SELECT COUNT(*) INTO post_count FROM posts;
  SELECT COUNT(*) INTO like_count FROM likes;
  SELECT COUNT(*) INTO comment_count FROM comments;
  SELECT COUNT(*) INTO booking_count FROM bookings;
  SELECT COUNT(*) INTO review_count FROM reviews;
  SELECT COUNT(*) INTO follow_count FROM follows;
  SELECT COUNT(*) INTO reel_count FROM reels;

  RAISE NOTICE '========================================';
  RAISE NOTICE 'SEED VALIDATION REPORT';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Users:         %', user_count;
  RAISE NOTICE 'Profiles:      %', profile_count;
  RAISE NOTICE 'Photographers: %', photographer_count;
  RAISE NOTICE 'Posts:         %', post_count;
  RAISE NOTICE 'Likes:         %', like_count;
  RAISE NOTICE 'Comments:      %', comment_count;
  RAISE NOTICE 'Bookings:      %', booking_count;
  RAISE NOTICE 'Reviews:       %', review_count;
  RAISE NOTICE 'Follows:       %', follow_count;
  RAISE NOTICE 'Reels:         %', reel_count;
  RAISE NOTICE '========================================';

  -- Check for orphan likes (likes referencing non-existent posts)
  SELECT COUNT(*) INTO orphan_likes FROM likes l 
    LEFT JOIN posts p ON l.post_id = p.id WHERE p.id IS NULL;
  IF orphan_likes > 0 THEN
    RAISE WARNING 'INTEGRITY ISSUE: % orphan likes found', orphan_likes;
  ELSE
    RAISE NOTICE 'OK: No orphan likes';
  END IF;

  -- Check for orphan comments
  SELECT COUNT(*) INTO orphan_comments FROM comments c 
    LEFT JOIN posts p ON c.post_id = p.id WHERE p.id IS NULL;
  IF orphan_comments > 0 THEN
    RAISE WARNING 'INTEGRITY ISSUE: % orphan comments found', orphan_comments;
  ELSE
    RAISE NOTICE 'OK: No orphan comments';
  END IF;

  -- Check for duplicate likes (same user, same post)
  SELECT COUNT(*) INTO duplicate_likes FROM (
    SELECT post_id, user_id, COUNT(*) as cnt 
    FROM likes GROUP BY post_id, user_id HAVING COUNT(*) > 1
  ) dupes;
  IF duplicate_likes > 0 THEN
    RAISE WARNING 'INTEGRITY ISSUE: % duplicate like pairs found', duplicate_likes;
  ELSE
    RAISE NOTICE 'OK: No duplicate likes';
  END IF;

  -- Check for self-likes
  SELECT COUNT(*) INTO self_likes FROM likes l 
    JOIN posts p ON l.post_id = p.id WHERE l.user_id = p.user_id;
  IF self_likes > 0 THEN
    RAISE WARNING 'INTEGRITY ISSUE: % self-likes found', self_likes;
  ELSE
    RAISE NOTICE 'OK: No self-likes';
  END IF;

  RAISE NOTICE '========================================';
  RAISE NOTICE 'SEED COMPLETE — Platform is ALIVE!';
  RAISE NOTICE '========================================';
END $$;
`;
}

function buildIndexesSQL() {
  return `
-- =====================================================
-- PERFORMANCE INDEXES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_category_created ON posts(category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_likes_post_id ON likes(post_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_post_user ON likes(post_id, user_id);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_photographer_id ON bookings(photographer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_reviews_photographer_id ON reviews(photographer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_client_id ON reviews(client_id);
CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following_id ON follows(following_id);
CREATE INDEX IF NOT EXISTS idx_photographers_city ON photographers(city);
CREATE INDEX IF NOT EXISTS idx_photographers_rating ON photographers(rating DESC);
CREATE INDEX IF NOT EXISTS idx_photographers_name_lower ON photographers(LOWER(name));
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_reels_photographer_id ON reels(photographer_id);
CREATE INDEX IF NOT EXISTS idx_reels_created_at ON reels(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
`;
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('🚀 LensUp Platform Seeder');
  console.log('='.repeat(60));
  console.log(`Environment: DEVELOPMENT (controlled seed)`);
  console.log(`Target: ${CONFIG.seed.totalUsers} users (${CONFIG.seed.clientCount} clients + ${CONFIG.seed.photographerCount} photographers)`);
  console.log('='.repeat(60));

  const pool = new Pool(CONFIG.db);
  
  try {
    // Test connection
    const client = await pool.connect();
    const { rows } = await client.query('SELECT current_database(), version()');
    console.log(`\n✅ Connected to: ${rows[0].current_database}`);
    console.log(`   PostgreSQL: ${rows[0].version.split(',')[0]}`);
    client.release();

    // Generate user data
    console.log('\n📊 Generating user data...');
    const users = generateUsers();
    
    // Assign DB user IDs (1-indexed, sequential)
    users.forEach((u, idx) => {
      u.userId = idx + 1;
      u.profileUuid = uuid();
      if (u.role === 'PHOTOGRAPHER') {
        u.photographerUuid = uuid();
      }
    });

    console.log(`   Generated ${users.length} user profiles`);

    // Build SQL sections
    const sections = [];

    const namedSections = [];

    if (!FLAGS.skipReset) {
      console.log('\n🗑️  Phase 1: Resetting database...');
      namedSections.push({ name: 'Reset', sql: buildResetSQL() });
    }

    if (!FLAGS.resetOnly) {
      console.log('👥 Phase 2: Building user SQL...');
      namedSections.push({ name: 'Users (auth)', sql: buildUsersSQL(users) });
      namedSections.push({ name: 'User Profiles', sql: buildUserProfilesSQL(users) });
      namedSections.push({ name: 'Photographers', sql: buildPhotographersSQL(users) });

      console.log('📸 Phase 3: Building content SQL...');
      const { sql: postsSql, posts } = buildPostsSQL(users);
      namedSections.push({ name: 'Posts', sql: postsSql });

      const { sql: likesSql, totalLikes } = buildLikesSQL(posts, CONFIG.seed.totalUsers);
      namedSections.push({ name: 'Likes', sql: likesSql });
      console.log(`   ${posts.length} posts, ${totalLikes} likes`);

      const { sql: commentsSql, totalComments } = buildCommentsSQL(posts, CONFIG.seed.totalUsers);
      namedSections.push({ name: 'Comments', sql: commentsSql });
      console.log(`   ${totalComments} comments`);

      console.log('🤝 Phase 4: Building booking SQL...');
      const { sql: bookingsSql, bookings } = buildBookingsSQL(users);
      namedSections.push({ name: 'Bookings', sql: bookingsSql });
      console.log(`   ${bookings.length} bookings`);

      namedSections.push({ name: 'Reviews', sql: buildReviewsSQL(users, bookings) });
      namedSections.push({ name: 'Follows', sql: buildFollowsSQL(users) });
      namedSections.push({ name: 'Reels', sql: buildReelsSQL(users) });
      namedSections.push({ name: 'Indexes', sql: buildIndexesSQL() });
      namedSections.push({ name: 'Validation', sql: buildValidationSQL() });
    }

    // Write combined SQL to file for reference
    const fullSQL = namedSections.map(s => s.sql).join('\n');
    const fs = await import('fs');
    const sqlPath = new URL('./generated-seed.sql', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
    fs.writeFileSync(sqlPath, fullSQL, 'utf-8');
    console.log(`\n📄 SQL written to: ${sqlPath}`);
    console.log(`   SQL size: ${(fullSQL.length / 1024 / 1024).toFixed(2)} MB`);

    // Execute each section in a transaction
    console.log('\n⚡ Executing SQL against database...');
    const startTime = Date.now();
    
    const execClient = await pool.connect();
    try {
      await execClient.query('BEGIN');
      
      for (const section of namedSections) {
        const sectionStart = Date.now();
        process.stdout.write(`   Executing: ${section.name}...`);
        try {
          await execClient.query(section.sql);
          const sectionElapsed = ((Date.now() - sectionStart) / 1000).toFixed(1);
          console.log(` done (${sectionElapsed}s)`);
        } catch (err) {
          console.log(` FAILED`);
          console.error(`\n❌ Failed in section "${section.name}":`);
          console.error(`   Error: ${err.message}`);
          if (err.position) {
            const pos = parseInt(err.position);
            const failedStmt = section.sql;
            const before = failedStmt.substring(Math.max(0, pos - 150), pos);
            const after = failedStmt.substring(pos, pos + 150);
            console.error(`   Context: ...${before}<<<HERE>>>${after}...`);
          }
          throw err;
        }
      }
      
      await execClient.query('COMMIT');
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`\n✅ Seed completed successfully in ${elapsed}s`);
    } catch (err) {
      await execClient.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      execClient.release();
    }

    // Print summary
    console.log('\n📊 Final Verification...');
    const summary = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM users WHERE role = 'CLIENT') as clients,
        (SELECT COUNT(*) FROM users WHERE role = 'PHOTOGRAPHER') as photographers_auth,
        (SELECT COUNT(*) FROM user_profiles) as profiles,
        (SELECT COUNT(*) FROM photographers) as photographers,
        (SELECT COUNT(*) FROM posts) as posts,
        (SELECT COUNT(*) FROM likes) as likes,
        (SELECT COUNT(*) FROM comments) as comments,
        (SELECT COUNT(*) FROM bookings) as bookings,
        (SELECT COUNT(*) FROM reviews) as reviews,
        (SELECT COUNT(*) FROM follows) as follows,
        (SELECT COUNT(*) FROM reels) as reels
    `);
    
    const s = summary.rows[0];
    console.log('='.repeat(60));
    console.log('📈 PLATFORM DATA SUMMARY');
    console.log('='.repeat(60));
    console.log(`  Users (auth):      ${s.users}`);
    console.log(`  ├── Clients:       ${s.clients}`);
    console.log(`  └── Photographers: ${s.photographers_auth}`);
    console.log(`  User Profiles:     ${s.profiles}`);
    console.log(`  Photographer Profiles: ${s.photographers}`);
    console.log(`  Posts:             ${s.posts}`);
    console.log(`  Likes:             ${s.likes}`);
    console.log(`  Comments:          ${s.comments}`);
    console.log(`  Bookings:          ${s.bookings}`);
    console.log(`  Reviews:           ${s.reviews}`);
    console.log(`  Follows:           ${s.follows}`);
    console.log(`  Reels:             ${s.reels}`);
    console.log('='.repeat(60));
    console.log('🎉 Platform is ALIVE and ready for action!');
    console.log(`   Login with any seeded email + password: Test@1234`);
    console.log('='.repeat(60));

  } catch (err) {
    console.error('\n💥 Seeder failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
