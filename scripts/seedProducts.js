/**
 * Seed script for generating 500 unique fashion & lifestyle mock products
 * and safely uploading them to Firebase Firestore (`products` collection).
 *
 * Usage:
 *   node scripts/seedProducts.js --dry-run   (generates 500 products & validates image URLs, no Firestore writes)
 *   node scripts/seedProducts.js             (validates & creates non-existing products in Firestore)
 */

'use strict';

const fs = require('fs');
const path = require('path');

const SERVICE_ACCOUNT_PATH = path.resolve(
  __dirname,
  '../secrets/firebase-service-account.json',
);
const EXPECTED_PROJECT_ID = 'e-commerce-320e1';
const COLLECTION_NAME = 'products';
const BATCH_LIMIT = 400; // Safely under Firestore's 500-write batch limit

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG (Mulberry32)
// ---------------------------------------------------------------------------
function createRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

// ---------------------------------------------------------------------------
// Expanded Category-Matched Curated HD Image Pools (Unsplash)
// ---------------------------------------------------------------------------
const IMAGE_POOLS = {
  mensShirts: [
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1589310243389-96a5483213a8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?auto=format&fit=crop&w=800&q=80',
  ],
  mensTshirts: [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80',
  ],
  mensBottoms: [
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555689502-c4b22d76c56f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=800&q=80',
  ],
  mensOuterwear: [
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=800&q=80',
  ],
  mensEthnic: [
    'https://images.unsplash.com/photo-1610652492500-ded49ceeb378?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1609709295948-17d77cb2a69b?auto=format&fit=crop&w=800&q=80',
  ],
  womensDresses: [
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
  ],
  womensTops: [
    'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1554568218-0f1715e72254?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
  ],
  womensEthnic: [
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=800&q=80',
  ],
  womensBottoms: [
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=800&q=80',
  ],
  womensJackets: [
    'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1549439602-43ebca2327af?auto=format&fit=crop&w=800&q=80',
  ],
  kids: [
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
  ],
  shoesSport: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80',
  ],
  shoesCasualFormal: [
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1562273138-f46be4ebdf33?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?auto=format&fit=crop&w=800&q=80',
  ],
  jewellery: [
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=80',
  ],
  watches: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=80',
  ],
  bags: [
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=80',
  ],
  accessories: [
    'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80',
  ],
};

const EXTRA_IMAGE_POOLS = {
  "mensShirts": [
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/4.webp"
  ],
  "mensSports": [
    "https://cdn.dummyjson.com/product-images/sports-accessories/american-football/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-ball/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-glove/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-glove/2.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-glove/3.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/basketball/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/basketball-rim/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-ball/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-bat/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/2.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/3.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/4.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-wicket/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/feather-shuttlecock/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/football/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/golf-ball/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/iron-golf/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/metal-baseball-bat/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/tennis-ball/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/tennis-racket/1.webp",
    "https://cdn.dummyjson.com/product-images/sports-accessories/volleyball/1.webp"
  ],
  "womensDresses": [
    "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/4.webp"
  ],
  "womensTops": [
    "https://cdn.dummyjson.com/product-images/tops/blue-frock/1.webp",
    "https://cdn.dummyjson.com/product-images/tops/blue-frock/2.webp",
    "https://cdn.dummyjson.com/product-images/tops/blue-frock/3.webp",
    "https://cdn.dummyjson.com/product-images/tops/blue-frock/4.webp",
    "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/1.webp",
    "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/2.webp",
    "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/3.webp",
    "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/4.webp",
    "https://cdn.dummyjson.com/product-images/tops/gray-dress/1.webp",
    "https://cdn.dummyjson.com/product-images/tops/gray-dress/2.webp",
    "https://cdn.dummyjson.com/product-images/tops/gray-dress/3.webp",
    "https://cdn.dummyjson.com/product-images/tops/gray-dress/4.webp",
    "https://cdn.dummyjson.com/product-images/tops/short-frock/1.webp",
    "https://cdn.dummyjson.com/product-images/tops/short-frock/2.webp",
    "https://cdn.dummyjson.com/product-images/tops/short-frock/3.webp",
    "https://cdn.dummyjson.com/product-images/tops/short-frock/4.webp",
    "https://cdn.dummyjson.com/product-images/tops/tartan-dress/1.webp",
    "https://cdn.dummyjson.com/product-images/tops/tartan-dress/2.webp",
    "https://cdn.dummyjson.com/product-images/tops/tartan-dress/3.webp",
    "https://cdn.dummyjson.com/product-images/tops/tartan-dress/4.webp"
  ],
  "shoesMens": [
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-baseball-cleats/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-baseball-cleats/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-baseball-cleats/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/nike-baseball-cleats/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/4.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/4.webp"
  ],
  "shoesWomens": [
    "https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/4.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/4.webp"
  ],
  "jewelleryExtra": [
    "https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/green-oval-earring/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/green-oval-earring/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/green-oval-earring/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/3.webp"
  ],
  "watchesMens": [
    "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/longines-master-collection/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/longines-master-collection/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/longines-master-collection/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-date-black-dial/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-date-black-dial/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-date-black-dial/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-moonphase/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-moonphase/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-moonphase/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-datejust/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-datejust/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-datejust/3.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/1.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/2.webp",
    "https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/3.webp"
  ],
  "watchesWomens": [
    "https://cdn.dummyjson.com/product-images/womens-watches/iwc-ingenieur-automatic-steel/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/iwc-ingenieur-automatic-steel/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/iwc-ingenieur-automatic-steel/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/rolex-cellini-moonphase/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/rolex-cellini-moonphase/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/rolex-cellini-moonphase/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/rolex-datejust-women/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/rolex-datejust-women/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/rolex-datejust-women/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/women's-wrist-watch/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/women's-wrist-watch/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-watches/women's-wrist-watch/3.webp"
  ],
  "bagsExtra": [
    "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/3.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/1.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/2.webp",
    "https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/3.webp"
  ],
  "sunglassesExtra": [
    "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/2.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/3.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/1.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/2.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/3.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/green-and-black-glasses/1.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/green-and-black-glasses/2.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/green-and-black-glasses/3.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/party-glasses/1.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/party-glasses/2.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/party-glasses/3.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/sunglasses/1.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/sunglasses/2.webp",
    "https://cdn.dummyjson.com/product-images/sunglasses/sunglasses/3.webp"
  ]
};

// ---------------------------------------------------------------------------
// Category Configurations (Realistic Per-Type Brands & Materials)
// ---------------------------------------------------------------------------
const COLORS = [
  'Midnight Black',
  'Navy Blue',
  'Ivory White',
  'Olive Green',
  'Charcoal Grey',
  'Burgundy',
  'Sky Blue',
  'Beige',
  'Maroon',
  'Mustard Yellow',
  'Coral Pink',
  'Emerald Green',
  'Teal',
  'Camel Brown',
  'Lavender',
  'Rust Orange',
];

const STYLES = [
  'Slim Fit',
  'Regular Fit',
  'Relaxed Fit',
  'Classic',
  'Tailored',
  'Modern',
  'Textured',
  'Printed',
  'Striped',
  'Solid',
  'Woven',
  'Essential',
];

const DISCOUNT_TIERS = [10, 15, 20, 25, 30, 35, 40];

const CATEGORY_SPECS = [
  {
    category: "Men's Fashion",
    count: 70,
    gender: 'Men',
    types: [
      {
        label: 'Formal Shirt',
        brands: ['Raymond', 'Louis Philippe', 'Van Heusen', 'Allen Solly', 'Peter England'],
        materials: ['Cotton', 'Oxford Cotton', 'Linen Blend', 'Poplin'],
        minPrice: 899,
        maxPrice: 3999,
        images: IMAGE_POOLS.mensShirts,
        keywords: ['formal shirt', 'office wear', 'button down', 'menswear', 'work shirt'],
      },
      {
        label: 'Casual Shirt',
        brands: ['Allen Solly', 'Zara', 'U.S. Polo Assn.', 'Tommy Hilfiger', "Levi's", 'Basic', 'Peter England'],
        materials: ['Cotton', 'Linen Blend', 'Chambray', 'Flannel'],
        minPrice: 699,
        maxPrice: 3499,
        images: IMAGE_POOLS.mensShirts,
        keywords: ['casual shirt', 'weekend wear', 'cotton shirt', 'mens clothing'],
      },
      {
        label: 'T-Shirt',
        brands: ['Nike', 'Adidas', 'Puma', 'Zara', 'Basic', "Levi's", 'U.S. Polo Assn.', 'Tommy Hilfiger'],
        materials: ['Combed Cotton', 'Cotton Jersey', 'Organic Cotton'],
        minPrice: 399,
        maxPrice: 2199,
        images: IMAGE_POOLS.mensTshirts,
        keywords: ['t-shirt', 'tee', 'crew neck', 'casual top', 'everyday wear'],
      },
      {
        label: 'Polo T-Shirt',
        brands: ['U.S. Polo Assn.', 'Tommy Hilfiger', 'Allen Solly', 'Louis Philippe', 'Puma', 'Nike'],
        materials: ['Pique Cotton', 'Combed Cotton', 'Cotton Blend'],
        minPrice: 599,
        maxPrice: 2499,
        images: IMAGE_POOLS.mensTshirts,
        keywords: ['polo', 'collared tee', 'smart casual', 'golf shirt'],
      },
      {
        label: 'Jeans',
        brands: ["Levi's", 'Zara', 'Tommy Hilfiger', 'U.S. Polo Assn.', 'Basic', 'Allen Solly'],
        materials: ['Stretch Denim', 'Raw Denim', 'Washed Denim', 'Cotton Denim'],
        minPrice: 999,
        maxPrice: 5499,
        images: IMAGE_POOLS.mensBottoms,
        keywords: ['denim', 'jeans', 'trousers', 'bottomwear', 'casual pants'],
      },
      {
        label: 'Formal Trousers',
        brands: ['Raymond', 'Louis Philippe', 'Van Heusen', 'Peter England', 'Allen Solly'],
        materials: ['Poly-Viscose', 'Wool Blend', 'Twill Cotton', 'Stretch Chino'],
        minPrice: 1099,
        maxPrice: 4499,
        images: IMAGE_POOLS.mensBottoms,
        keywords: ['formal pants', 'trousers', 'office trousers', 'chinos'],
      },
      {
        label: 'Blazer',
        brands: ['Raymond', 'Louis Philippe', 'Van Heusen', 'Allen Solly', 'Zara'],
        materials: ['Wool Blend', 'Tweed', 'Linen Blend', 'Poly-Rayon'],
        minPrice: 2499,
        maxPrice: 8999,
        images: IMAGE_POOLS.mensOuterwear,
        keywords: ['blazer', 'coat', 'formal jacket', 'party wear', 'tailored'],
      },
      {
        label: 'Suit',
        brands: ['Raymond', 'Louis Philippe', 'Van Heusen', 'Peter England'],
        materials: ['Wool Blend', 'Worsted Wool', 'Poly-Viscose'],
        minPrice: 4499,
        maxPrice: 12999,
        images: IMAGE_POOLS.mensOuterwear,
        keywords: ['suit', 'two piece suit', 'wedding wear', 'formal attire'],
      },
      {
        label: 'Jacket',
        brands: ['Zara', "Levi's", 'Tommy Hilfiger', 'Nike', 'Adidas', 'Puma', 'U.S. Polo Assn.'],
        materials: ['Denim', 'Fleece', 'Nylon', 'Genuine Leather', 'Quilted Poly'],
        minPrice: 1499,
        maxPrice: 6499,
        images: IMAGE_POOLS.mensOuterwear,
        keywords: ['jacket', 'winter wear', 'outerwear', 'bomber', 'warm clothes'],
      },
      {
        label: 'Shorts',
        brands: ['Nike', 'Adidas', 'Puma', 'U.S. Polo Assn.', 'Basic', "Levi's"],
        materials: ['Cotton Twill', 'French Terry', 'Polyester Mesh'],
        minPrice: 499,
        maxPrice: 2299,
        images: IMAGE_POOLS.mensBottoms,
        keywords: ['shorts', 'summer wear', 'chino shorts', 'gym shorts'],
      },
      {
        label: 'Ethnic Kurta',
        brands: ['Raymond', 'Louis Philippe', 'Peter England', 'Basic'],
        materials: ['Cotton', 'Silk Blend', 'Linen', 'Jacquard'],
        minPrice: 899,
        maxPrice: 4999,
        images: IMAGE_POOLS.mensEthnic,
        keywords: ['ethnic wear', 'kurta', 'festive wear', 'traditional', 'indian wear'],
      },
    ],
  },
  {
    category: "Women's Fashion",
    count: 68,
    gender: 'Women',
    types: [
      {
        label: 'Dress',
        brands: ['Zara', 'H&M', 'Vero Moda', 'ONLY', 'Allen Solly'],
        materials: ['Chiffon', 'Georgette', 'Cotton', 'Crepe', 'Satin'],
        minPrice: 799,
        maxPrice: 6499,
        images: IMAGE_POOLS.womensDresses,
        keywords: ['dress', 'one piece', 'party dress', 'midi dress', 'womenswear'],
      },
      {
        label: 'Top',
        brands: ['Zara', 'H&M', 'Vero Moda', 'ONLY', 'Allen Solly'],
        materials: ['Cotton', 'Viscose', 'Chiffon', 'Crepe'],
        minPrice: 499,
        maxPrice: 2999,
        images: IMAGE_POOLS.womensTops,
        keywords: ['top', 'blouse', 'casual top', 'womens clothing'],
      },
      {
        label: 'Kurti',
        brands: ['Biba', 'W for Woman', 'Aurelia'],
        materials: ['Cotton', 'Rayon', 'Chanderi', 'Georgette'],
        minPrice: 499,
        maxPrice: 3699,
        images: IMAGE_POOLS.womensEthnic,
        keywords: ['kurti', 'kurta', 'ethnic wear', 'daily wear', 'indian wear'],
      },
      {
        label: 'Saree',
        brands: ['Biba', 'W for Woman', 'Aurelia'],
        materials: ['Pure Silk', 'Banarasi Silk', 'Chiffon', 'Georgette', 'Chanderi Cotton'],
        minPrice: 999,
        maxPrice: 9499,
        images: IMAGE_POOLS.womensEthnic,
        keywords: ['saree', 'festive wear', 'silk saree', 'traditional', 'wedding wear'],
      },
      {
        label: 'Jeans',
        brands: ["Levi's", 'Zara', 'H&M', 'Vero Moda', 'ONLY'],
        materials: ['Stretch Denim', 'Cotton Denim', 'Washed Denim'],
        minPrice: 999,
        maxPrice: 5499,
        images: IMAGE_POOLS.womensBottoms,
        keywords: ['jeans', 'denim', 'high waist', 'bottomwear'],
      },
      {
        label: 'Leggings',
        brands: ['Puma', 'Nike', 'Adidas', 'H&M', 'Aurelia', 'W for Woman'],
        materials: ['Cotton Lycra', 'Stretch Jersey', 'Athleisure Knit'],
        minPrice: 399,
        maxPrice: 1999,
        images: IMAGE_POOLS.womensBottoms,
        keywords: ['leggings', 'tights', 'athleisure', 'stretch pants'],
      },
      {
        label: 'T-Shirt',
        brands: ['Puma', 'Nike', 'Adidas', 'H&M', 'Zara', 'ONLY', "Levi's"],
        materials: ['Combed Cotton', 'Cotton Jersey', 'Organic Cotton'],
        minPrice: 399,
        maxPrice: 2199,
        images: IMAGE_POOLS.womensTops,
        keywords: ['t-shirt', 'tee', 'casual wear', 'cotton top'],
      },
      {
        label: 'Shirt',
        brands: ['Zara', 'Allen Solly', 'H&M', 'Vero Moda', 'ONLY'],
        materials: ['Cotton', 'Linen Blend', 'Poplin', 'Satin'],
        minPrice: 699,
        maxPrice: 3999,
        images: IMAGE_POOLS.womensTops,
        keywords: ['shirt', 'office shirt', 'formal blouse', 'button down'],
      },
      {
        label: 'Skirt',
        brands: ['Zara', 'H&M', 'Vero Moda', 'ONLY', 'Allen Solly'],
        materials: ['Crepe', 'Pleated Chiffon', 'Denim', 'Cotton'],
        minPrice: 699,
        maxPrice: 3499,
        images: IMAGE_POOLS.womensBottoms,
        keywords: ['skirt', 'pleated skirt', 'midi skirt', 'casual wear'],
      },
      {
        label: 'Winter Jacket',
        brands: ['Zara', 'H&M', 'Vero Moda', 'ONLY', 'Puma', 'Nike', 'Adidas'],
        materials: ['Fleece', 'Quilted Poly', 'Wool Blend', 'Denim'],
        minPrice: 1499,
        maxPrice: 6999,
        images: IMAGE_POOLS.womensJackets,
        keywords: ['winter wear', 'jacket', 'warm clothes', 'cold weather clothing', 'outerwear'],
      },
      {
        label: 'Ethnic Suit Set',
        brands: ['Biba', 'W for Woman', 'Aurelia'],
        materials: ['Chanderi', 'Silk Blend', 'Cotton', 'Georgette'],
        minPrice: 1299,
        maxPrice: 6499,
        images: IMAGE_POOLS.womensEthnic,
        keywords: ['ethnic wear', 'salwar suit', 'anarkali', 'festive wear'],
      },
    ],
  },
  {
    category: "Kids' Fashion",
    count: 10,
    gender: 'Kids',
    ageGroups: ['0–2 years', '3–5 years', '6–8 years', '9–12 years', '13–16 years'],
    types: [
      {
        label: "Boys' T-Shirt",
        brands: ['H&M Kids', 'Zara Kids', 'Max Kids', 'Puma Kids', 'Adidas Kids', 'United Colors of Benetton Kids'],
        materials: ['Combed Cotton', 'Cotton Jersey', 'Organic Cotton'],
        minPrice: 299,
        maxPrice: 1499,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'boys t-shirt', 'casual tee', 'children clothing'],
      },
      {
        label: "Girls' Dress",
        brands: ['Hopscotch', 'H&M Kids', 'Zara Kids', 'Max Kids', 'Mothercare'],
        materials: ['Cotton', 'Tulle', 'Poplin', 'Chambray'],
        minPrice: 599,
        maxPrice: 3299,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'girls dress', 'party dress', 'children fashion'],
      },
      {
        label: 'Kids Shirt',
        brands: ['United Colors of Benetton Kids', 'H&M Kids', 'Zara Kids', 'Max Kids', 'Hopscotch'],
        materials: ['Cotton', 'Oxford Cotton', 'Linen Blend'],
        minPrice: 499,
        maxPrice: 2199,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'shirt', 'cotton shirt', 'boys wear'],
      },
      {
        label: 'Kids Jeans',
        brands: ['H&M Kids', 'Zara Kids', 'Max Kids', 'United Colors of Benetton Kids'],
        materials: ['Stretch Denim', 'Soft Cotton Denim'],
        minPrice: 799,
        maxPrice: 2999,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'jeans', 'denim', 'pants'],
      },
      {
        label: 'Kids Shorts',
        brands: ['Puma Kids', 'Adidas Kids', 'Max Kids', 'H&M Kids', 'United Colors of Benetton Kids'],
        materials: ['Cotton Twill', 'French Terry', 'Polyester Mesh'],
        minPrice: 349,
        maxPrice: 1499,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'shorts', 'summer wear', 'playwear'],
      },
      {
        label: 'Frock',
        brands: ['Hopscotch', 'FirstCry', 'Mothercare', 'Max Kids'],
        materials: ['Organic Cotton', 'Cotton Poplin', 'Soft Muslin'],
        minPrice: 599,
        maxPrice: 2799,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'frock', 'girls clothing', 'cotton frock'],
      },
      {
        label: 'Baby Romper Set',
        brands: ['Mothercare', 'FirstCry', 'Hopscotch'],
        materials: ['Organic Cotton', 'Interlock Cotton', 'Soft Muslin'],
        minPrice: 399,
        maxPrice: 1999,
        images: IMAGE_POOLS.kids,
        keywords: ['baby clothing', 'romper', 'infant wear', 'newborn'],
        forceInfantAge: true,
      },
      {
        label: 'Kids Jacket',
        brands: ['Puma Kids', 'Adidas Kids', 'Zara Kids', 'H&M Kids', 'United Colors of Benetton Kids'],
        materials: ['Fleece', 'Quilted Poly', 'Denim'],
        minPrice: 899,
        maxPrice: 3499,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'jacket', 'winter wear', 'warm clothes'],
      },
      {
        label: 'Kids Ethnic Wear',
        brands: ['Hopscotch', 'FirstCry', 'Max Kids'],
        materials: ['Cotton', 'Silk Blend', 'Chanderi'],
        minPrice: 799,
        maxPrice: 3999,
        images: IMAGE_POOLS.kids,
        keywords: ['kids', 'ethnic wear', 'festive', 'kurta set', 'lehenga'],
      },
    ],
  },
  {
    category: 'Shoes – Men, Women & Kids',
    count: 54,
    gender: 'Mixed',
    types: [
      {
        label: 'Sneakers',
        brands: ['Nike', 'Adidas', 'Puma', 'Reebok', 'Skechers'],
        materials: ['Canvas', 'Synthetic Leather', 'Breathable Mesh', 'Suede'],
        gender: 'Unisex',
        minPrice: 1299,
        maxPrice: 7999,
        images: IMAGE_POOLS.shoesSport,
        keywords: ['sneakers', 'casual shoes', 'streetwear', 'footwear'],
      },
      {
        label: 'Running Shoes',
        brands: ['Nike', 'Adidas', 'Puma', 'Reebok', 'Skechers'],
        materials: ['Breathable Mesh', 'Flyknit', 'Synthetic Mesh'],
        gender: 'Men',
        minPrice: 1499,
        maxPrice: 8999,
        images: IMAGE_POOLS.shoesSport,
        keywords: ['running', 'sneakers', 'sports shoes', 'jogging shoes', 'gym footwear', 'athletic shoes'],
      },
      {
        label: 'Formal Shoes',
        brands: ['Bata', 'Woodland'],
        materials: ['Genuine Leather', 'Patent Leather', 'Full-Grain Leather'],
        gender: 'Men',
        minPrice: 1499,
        maxPrice: 6999,
        images: IMAGE_POOLS.shoesCasualFormal,
        keywords: ['formal shoes', 'oxford', 'derby', 'office footwear', 'leather shoes'],
      },
      {
        label: 'Casual Shoes',
        brands: ['Woodland', 'Bata', 'Skechers', 'Puma'],
        materials: ['Suede', 'Canvas', 'Nubuck Leather'],
        gender: 'Men',
        minPrice: 999,
        maxPrice: 5499,
        images: IMAGE_POOLS.shoesCasualFormal,
        keywords: ['casual shoes', 'loafers', 'everyday footwear'],
      },
      {
        label: 'Sports Shoes',
        brands: ['Nike', 'Adidas', 'Puma', 'Reebok', 'Skechers'],
        materials: ['Breathable Mesh', 'Knit Upper', 'Synthetic Mesh'],
        gender: 'Women',
        minPrice: 1299,
        maxPrice: 7499,
        images: IMAGE_POOLS.shoesSport,
        keywords: ['sports shoes', 'training shoes', 'gym footwear', 'walking shoes'],
      },
      {
        label: 'Heels',
        brands: ['Bata'],
        materials: ['Faux Leather', 'Suede', 'Patent Leather'],
        gender: 'Women',
        minPrice: 999,
        maxPrice: 5999,
        images: IMAGE_POOLS.shoesCasualFormal,
        keywords: ['heels', 'pumps', 'party footwear', 'womens shoes'],
      },
      {
        label: 'Sandals',
        brands: ['Crocs', 'Bata', 'Woodland', 'Puma', 'Adidas'],
        materials: ['Croslite Foam', 'EVA Foam', 'Genuine Leather'],
        gender: 'Unisex',
        minPrice: 799,
        maxPrice: 3999,
        images: IMAGE_POOLS.shoesCasualFormal,
        keywords: ['sandals', 'clogs', 'summer footwear', 'open toe'],
      },
      {
        label: 'Flats',
        brands: ['Bata', 'Crocs', 'Skechers'],
        materials: ['Faux Leather', 'Suede', 'Memory Foam Knit'],
        gender: 'Women',
        minPrice: 799,
        maxPrice: 3499,
        images: IMAGE_POOLS.shoesCasualFormal,
        keywords: ['flats', 'ballerinas', 'slip-on', 'comfort footwear'],
      },
      {
        label: "Kids' Shoes",
        brands: ['Nike', 'Adidas', 'Puma', 'Skechers', 'Crocs', 'Bata'],
        materials: ['Breathable Mesh', 'Canvas', 'EVA Foam'],
        gender: 'Kids',
        minPrice: 799,
        maxPrice: 3999,
        images: IMAGE_POOLS.shoesSport,
        keywords: ['kids shoes', 'school shoes', 'velcro sneakers', 'children footwear'],
      },
    ],
  },
  {
    category: 'Jewellery & Watches',
    count: 56,
    gender: 'Mixed',
    types: [
      {
        label: 'Necklace',
        brands: ['Tanishq', 'CaratLane', 'Giva', 'Swarovski'],
        materials: ['Sterling Silver', '18K Gold Plated', 'Rose Gold Plated'],
        gender: 'Women',
        minPrice: 599,
        maxPrice: 7999,
        images: IMAGE_POOLS.jewellery,
        keywords: ['necklace', 'pendant', 'jewellery', 'chain', 'gift'],
      },
      {
        label: 'Earrings',
        brands: ['Tanishq', 'CaratLane', 'Giva', 'Swarovski'],
        materials: ['Sterling Silver', '18K Gold Plated', 'Crystal Alloy'],
        gender: 'Women',
        minPrice: 299,
        maxPrice: 4999,
        images: IMAGE_POOLS.jewellery,
        keywords: ['earrings', 'studs', 'jhumka', 'jewellery'],
      },
      {
        label: 'Ring',
        brands: ['Tanishq', 'CaratLane', 'Giva', 'Swarovski'],
        materials: ['Sterling Silver', '18K Gold Plated', 'Platinum Plated'],
        gender: 'Women',
        minPrice: 399,
        maxPrice: 5999,
        images: IMAGE_POOLS.jewellery,
        keywords: ['ring', 'band', 'silver ring', 'jewellery'],
      },
      {
        label: 'Bracelet',
        brands: ['Giva', 'CaratLane', 'Swarovski', 'Tanishq'],
        materials: ['Sterling Silver', 'Rose Gold Plated', 'Brass Alloy'],
        gender: 'Unisex',
        minPrice: 499,
        maxPrice: 4999,
        images: IMAGE_POOLS.jewellery,
        keywords: ['bracelet', 'wristwear', 'charm bracelet', 'jewellery'],
      },
      {
        label: 'Bangles Set',
        brands: ['Tanishq', 'CaratLane', 'Giva'],
        materials: ['22K Gold Plated', 'Brass Alloy', 'Sterling Silver'],
        gender: 'Women',
        minPrice: 399,
        maxPrice: 5499,
        images: IMAGE_POOLS.jewellery,
        keywords: ['bangles', 'ethnic jewellery', 'festive', 'kangan'],
      },
      {
        label: "Men's Watch",
        brands: ['Titan', 'Fossil', 'Casio', 'Timex', 'Fastrack'],
        materials: ['Stainless Steel', 'Genuine Leather Strap', 'Titanium'],
        gender: 'Men',
        minPrice: 1499,
        maxPrice: 14999,
        images: IMAGE_POOLS.watches,
        keywords: ['mens watch', 'analog watch', 'chronograph', 'wrist watch'],
      },
      {
        label: "Women's Watch",
        brands: ['Titan', 'Fossil', 'Timex', 'Fastrack', 'Casio'],
        materials: ['Stainless Steel', 'Mesh Strap', 'Genuine Leather Strap'],
        gender: 'Women',
        minPrice: 1299,
        maxPrice: 12999,
        images: IMAGE_POOLS.watches,
        keywords: ['womens watch', 'analog watch', 'rose gold watch', 'wrist watch'],
      },
      {
        label: 'Kids Watch & Accessory Set',
        brands: ['Hopscotch Kids', 'Fastrack', 'Casio'],
        materials: ['Silicone Strap', 'Resin'],
        gender: 'Kids',
        minPrice: 299,
        maxPrice: 1999,
        images: IMAGE_POOLS.watches,
        keywords: ['kids accessories', 'digital watch', 'children gift'],
      },
    ],
  },
  {
    category: 'Bags & Accessories',
    count: 42,
    gender: 'Mixed',
    types: [
      {
        label: 'Backpack',
        brands: ['Wildcraft', 'American Tourister', 'Skybags', 'Tommy Hilfiger'],
        materials: ['Water-Resistant Polyester', 'Ballistic Nylon', 'Canvas'],
        gender: 'Unisex',
        minPrice: 799,
        maxPrice: 4999,
        images: IMAGE_POOLS.bags,
        keywords: ['backpack', 'laptop bag', 'college bag', 'travel backpack'],
      },
      {
        label: 'Handbag',
        brands: ['Lavie', 'Baggit', 'Caprese', 'Hidesign', 'Da Milano'],
        materials: ['Vegan Leather', 'Genuine Leather', 'Textured PU'],
        gender: 'Women',
        minPrice: 999,
        maxPrice: 5999,
        images: IMAGE_POOLS.bags,
        keywords: ['handbag', 'tote bag', 'shoulder bag', 'womens bag'],
      },
      {
        label: 'Wallet',
        brands: ['Hidesign', 'Da Milano', 'Tommy Hilfiger', 'Woodland'],
        materials: ['Genuine Leather', 'Full-Grain Leather', 'Vegan Leather'],
        gender: 'Men',
        minPrice: 499,
        maxPrice: 3499,
        images: IMAGE_POOLS.accessories,
        keywords: ['wallet', 'leather wallet', 'card holder', 'mens accessories'],
      },
      {
        label: 'Sunglasses',
        brands: ['Ray-Ban', 'Fastrack', 'Tommy Hilfiger'],
        materials: ['Polarized Polycarbonate', 'Acetate Frame', 'Metal Frame'],
        gender: 'Unisex',
        minPrice: 599,
        maxPrice: 6499,
        images: IMAGE_POOLS.accessories,
        keywords: ['sunglasses', 'uv protection', 'eyewear', 'aviator', 'shades'],
      },
      {
        label: 'Belt',
        brands: ['Hidesign', 'Da Milano', 'Tommy Hilfiger', 'Woodland'],
        materials: ['Genuine Leather', 'Reversible Leather'],
        gender: 'Men',
        minPrice: 399,
        maxPrice: 2999,
        images: IMAGE_POOLS.accessories,
        keywords: ['belt', 'leather belt', 'formal belt', 'accessories'],
      },
      {
        label: 'Travel Duffel Bag',
        brands: ['Wildcraft', 'American Tourister', 'Skybags'],
        materials: ['Water-Resistant Polyester', 'Ripstop Nylon', 'Canvas'],
        gender: 'Unisex',
        minPrice: 1299,
        maxPrice: 6999,
        images: IMAGE_POOLS.bags,
        keywords: ['travel bag', 'duffel bag', 'luggage', 'weekender'],
      },
      {
        label: 'Sling Bag',
        brands: ['Lavie', 'Baggit', 'Caprese', 'Hidesign'],
        materials: ['Vegan Leather', 'Genuine Leather', 'Canvas'],
        gender: 'Women',
        minPrice: 699,
        maxPrice: 3999,
        images: IMAGE_POOLS.bags,
        keywords: ['sling bag', 'crossbody bag', 'casual bag'],
      },
      {
        label: 'Clutch',
        brands: ['Lavie', 'Baggit', 'Caprese', 'Da Milano'],
        materials: ['Satin Finish PU', 'Vegan Leather', 'Embellished Silk'],
        gender: 'Women',
        minPrice: 599,
        maxPrice: 3499,
        images: IMAGE_POOLS.bags,
        keywords: ['clutch', 'evening bag', 'party bag', 'ethnic clutch'],
      },
      {
        label: 'Fashion Cap & Scarf Set',
        brands: ['Fastrack', 'Tommy Hilfiger', 'Lavie'],
        materials: ['Cotton Twill', 'Viscose Blend'],
        gender: 'Unisex',
        minPrice: 399,
        maxPrice: 2499,
        images: IMAGE_POOLS.accessories,
        keywords: ['fashion accessories', 'cap', 'scarf', 'lifestyle'],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Product Generator (500 Unique Products)
// ---------------------------------------------------------------------------

const CATEGORY_EXTRA_IMAGES = {
  "Men's Fashion": [
    ...IMAGE_POOLS.mensShirts,
    ...IMAGE_POOLS.mensTshirts,
    ...IMAGE_POOLS.mensBottoms,
    ...IMAGE_POOLS.mensOuterwear,
    ...IMAGE_POOLS.mensEthnic,
    ...EXTRA_IMAGE_POOLS.mensShirts,
    ...EXTRA_IMAGE_POOLS.mensSports,
  ],
  "Women's Fashion": [
    ...IMAGE_POOLS.womensDresses,
    ...IMAGE_POOLS.womensTops,
    ...IMAGE_POOLS.womensEthnic,
    ...IMAGE_POOLS.womensBottoms,
    ...IMAGE_POOLS.womensJackets,
    ...EXTRA_IMAGE_POOLS.womensDresses,
    ...EXTRA_IMAGE_POOLS.womensTops,
  ],
  "Kids' Fashion": [...IMAGE_POOLS.kids],
  'Shoes – Men, Women & Kids': [
    ...IMAGE_POOLS.shoesSport,
    ...IMAGE_POOLS.shoesCasualFormal,
    ...EXTRA_IMAGE_POOLS.shoesMens,
    ...EXTRA_IMAGE_POOLS.shoesWomens,
  ],
  'Jewellery & Watches': [
    ...IMAGE_POOLS.jewellery,
    ...IMAGE_POOLS.watches,
    ...EXTRA_IMAGE_POOLS.jewelleryExtra,
    ...EXTRA_IMAGE_POOLS.watchesMens,
    ...EXTRA_IMAGE_POOLS.watchesWomens,
  ],
  'Bags & Accessories': [
    ...IMAGE_POOLS.bags,
    ...IMAGE_POOLS.accessories,
    ...EXTRA_IMAGE_POOLS.bagsExtra,
    ...EXTRA_IMAGE_POOLS.sunglassesExtra,
  ],
};

function generateProducts() {
  const usedImages = new Set();
  const rng = createRng(20261223);
  const usedNames = new Set();
  const products = [];
  let globalIndex = 1;

  for (const spec of CATEGORY_SPECS) {
    for (let i = 0; i < spec.count; i++) {
      const typeObj = spec.types[i % spec.types.length];
      const brand = typeObj.brands[i % typeObj.brands.length];
      const material = typeObj.materials[i % typeObj.materials.length];

      let name = '';
      let color = '';
      let style = '';
      let attempts = 0;

      do {
        color = pick(rng, COLORS);
        style = pick(rng, STYLES);
        const variantSuffix = attempts > 10 ? ` Edition ${attempts - 9}` : '';
        name = `${brand} ${style} ${color} ${typeObj.label}${variantSuffix}`;
        attempts++;
      } while (usedNames.has(name));

      usedNames.add(name);

      const gender = typeObj.gender || spec.gender;
      let ageGroup = null;
      if (spec.ageGroups) {
        ageGroup = typeObj.forceInfantAge
          ? '0–2 years'
          : spec.ageGroups[i % spec.ageGroups.length];
      }

      // Price & Offer calculation
      const basePrice = randInt(rng, typeObj.minPrice, typeObj.maxPrice);
      const hasOffer = rng() < 0.45;
      let price = basePrice;
      let originalPrice = basePrice;
      let discountPercentage = 0;
      let offerLabel = null;

      if (hasOffer) {
        discountPercentage = pick(rng, DISCOUNT_TIERS);
        originalPrice = Math.max(
          basePrice + 100,
          Math.round(basePrice / (1 - discountPercentage / 100)),
        );
        price = Math.round(originalPrice * (1 - discountPercentage / 100));
        discountPercentage = Math.round(
          ((originalPrice - price) / originalPrice) * 100,
        );
        offerLabel = `${discountPercentage}% OFF`;
      }

      const rating = Number((3.0 + rng() * 2.0).toFixed(1));
      const reviewCount = randInt(rng, 5, 5000);
      let image = typeObj.images.find(u => !usedImages.has(u));
      if (!image) {
        const catPool = CATEGORY_EXTRA_IMAGES[spec.category] || [];
        image = catPool.find(u => !usedImages.has(u));
      }
      if (!image) {
        throw new Error('Ran out of unique images for category: ' + spec.category);
      }
      usedImages.add(image);

      const ageSuffix = ageGroup ? ` Designed for age group ${ageGroup}.` : '';
      const description = `${style} ${color.toLowerCase()} ${typeObj.label.toLowerCase()} by ${brand} crafted with ${material.toLowerCase()} for ${gender.toLowerCase()} fashion.${ageSuffix}`;

      const keywordSet = new Set([
        gender.toLowerCase(),
        spec.category.toLowerCase(),
        brand.toLowerCase(),
        typeObj.label.toLowerCase(),
        color.toLowerCase(),
        style.toLowerCase(),
        material.toLowerCase(),
        ...typeObj.keywords,
      ]);
      if (ageGroup) {
        keywordSet.add(ageGroup.toLowerCase());
      }

      const id = `prod_${String(globalIndex).padStart(3, '0')}`;
      globalIndex++;

      products.push({
        id,
        data: {
          name,
          brand,
          category: spec.category,
          gender,
          ageGroup,
          price,
          originalPrice,
          discountPercentage,
          hasOffer,
          offerLabel,
          rating,
          reviewCount,
          image,
          description,
          nameLower: name.toLowerCase(),
          searchKeywords: Array.from(keywordSet),
        },
      });
    }
  }

  return products;
}

// ---------------------------------------------------------------------------
// Image URL Validator
// ---------------------------------------------------------------------------
async function validateImageUrls(products) {
  const uniqueUrls = Array.from(new Set(products.map(p => p.data.image)));
  const validUrls = [];
  const failedUrls = [];

  await Promise.all(
    uniqueUrls.map(async url => {
      try {
        let res = await fetch(url, { method: 'HEAD' });
        if (res.status === 405) {
          res = await fetch(url, { method: 'GET' });
        }
        if (res.ok) {
          validUrls.push(url);
        } else {
          failedUrls.push({ url, status: res.status });
        }
      } catch (err) {
        failedUrls.push({ url, error: err.message });
      }
    }),
  );

  return { uniqueCount: uniqueUrls.length, validUrls, failedUrls };
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  const isReplace = process.argv.includes('--replace');
  const products = generateProducts();

  // Category counts & uniqueness check
  const categoryCounts = {};
  const nameSet = new Set();
  const duplicateNames = [];

  for (const item of products) {
    const cat = item.data.category;
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    if (nameSet.has(item.data.name)) {
      duplicateNames.push(item.data.name);
    }
    nameSet.add(item.data.name);
  }

  console.log('=== Product Generation Summary ===');
  console.log(`Total generated products: ${products.length}`);
  console.log('Category counts:', categoryCounts);
  console.log(`Duplicate product names: ${duplicateNames.length}`);
  console.log(`Unique image URLs assigned: ${new Set(products.map(p => p.data.image)).size} / ${products.length}`);
  if (duplicateNames.length > 0) {
    console.log('Duplicates:', duplicateNames);
  }

  console.log('\nValidating unique image URLs...');
  const imageReport = await validateImageUrls(products);
  console.log(`Unique image URLs checked: ${imageReport.uniqueCount}`);
  console.log(`Valid image URLs: ${imageReport.validUrls.length}`);
  console.log(`Failed image URLs: ${imageReport.failedUrls.length}`);
  if (imageReport.failedUrls.length > 0) {
    console.log('Failed URL details:', imageReport.failedUrls);
  }

  if (isDryRun) {
    console.log('\n=== Sample Product Documents (Dry Run) ===');
    console.log(
      JSON.stringify(
        [products[0], products[120], products[260], products[340], products[420], products[460]],
        null,
        2,
      ),
    );
    console.log('\nDry run complete. No changes were written to Firestore.');
    return;
  }

  if (imageReport.failedUrls.length > 0) {
    throw new Error(
      `Aborting live upload: ${imageReport.failedUrls.length} image URL(s) failed validation.`,
    );
  }

  if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
    throw new Error(`Service account JSON not found at: ${SERVICE_ACCOUNT_PATH}`);
  }

  const serviceAccount = JSON.parse(fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf8'));
  if (serviceAccount.project_id !== EXPECTED_PROJECT_ID) {
    throw new Error(
      `Project ID mismatch: expected ${EXPECTED_PROJECT_ID}, got ${serviceAccount.project_id}`,
    );
  }

  const { initializeApp, getApps, cert } = require('firebase-admin/app');
  const { getFirestore, Timestamp } = require('firebase-admin/firestore');

  if (!getApps().length) {
    initializeApp({
      credential: cert(serviceAccount),
      projectId: EXPECTED_PROJECT_ID,
    });
  }

  const db = getFirestore();
  const collectionRef = db.collection(COLLECTION_NAME);

  if (isReplace) {
    console.log('Replacing existing prod_001..prod_500 documents in products collection...');
    for (let i = 1; i <= 500; i += BATCH_LIMIT) {
      const delBatch = db.batch();
      const end = Math.min(i + BATCH_LIMIT - 1, 500);
      for (let j = i; j <= end; j++) {
        delBatch.delete(collectionRef.doc(`prod_${String(j).padStart(3, '0')}`));
      }
      await delBatch.commit();
    }
  }

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < products.length; i += BATCH_LIMIT) {
    const chunk = products.slice(i, i + BATCH_LIMIT);
    const docRefs = chunk.map(item => collectionRef.doc(item.id));
    const existingSnapshots = await db.getAll(...docRefs);

    const batch = db.batch();
    let batchWrites = 0;

    chunk.forEach((item, idx) => {
      if (existingSnapshots[idx].exists) {
        skipped++;
      } else {
        batch.create(docRefs[idx], {
          ...item.data,
          createdAt: Timestamp.now(),
        });
        batchWrites++;
      }
    });

    if (batchWrites > 0) {
      try {
        await batch.commit();
        uploaded += batchWrites;
      } catch (err) {
        console.error(`Batch starting at index ${i} failed:`, err.message);
        failed += batchWrites;
      }
    }
  }

  // Verify how many of the 500 intended deterministic IDs exist in Firestore
  let intendedExistingCount = 0;
  for (let i = 0; i < products.length; i += BATCH_LIMIT) {
    const chunkRefs = products.slice(i, i + BATCH_LIMIT).map(item => collectionRef.doc(item.id));
    const verifySnaps = await db.getAll(...chunkRefs);
    intendedExistingCount += verifySnaps.filter(snap => snap.exists).length;
  }

  console.log('\n=== Firestore Upload Summary ===');
  console.log(`Uploaded: ${uploaded}`);
  console.log(`Skipped (already existed): ${skipped}`);
  console.log(`Failed: ${failed}`);
  console.log(
    `Intended seed IDs present in '${COLLECTION_NAME}': ${intendedExistingCount} / ${products.length}`,
  );
}

main().catch(err => {
  console.error('Seed script error:', err.message);
  process.exit(1);
});
