const messageToast = document.getElementById('messageToast');
const galleryEl = document.getElementById('gallery');
const galleryMain = document.getElementById('galleryMain');
const galleryZoom = document.getElementById('galleryZoom');
const mainImage = document.getElementById('mainImage');
const galleryThumbs = document.getElementById('galleryThumbs');
const detailsEl = document.getElementById('productDetails');
const relatedGrid = document.getElementById('relatedGrid');
const breadcrumbName = document.getElementById('breadcrumbName');

const showMessage = (msg) => {
  messageToast.textContent = msg;
  messageToast.classList.remove('hidden');
  setTimeout(() => messageToast.classList.add('hidden'), 2600);
};

const apiRequest = async (endpoint, options = {}) => {
  const url = `/api/${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  if (options.body) options.body = JSON.stringify(options.body);
  const res = await fetch(url, { headers, ...options });
  const ct = res.headers.get('content-type') || '';
  const text = await res.text();
  const data = ct.includes('application/json') ? JSON.parse(text || '{}') : text;
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

const qs = (k) => new URLSearchParams(location.search).get(k);
const pid = qs('id');

const UNSPLASH_BASE = 'https://images.unsplash.com/photo-';
const UNSPLASH_PARAMS = '?w=800&h=600&fit=crop&q=85&auto=format';

const PRODUCT_IMAGE_POOLS = [
  {
    match: /earbud|headphone|headset|audio|airpod/i,
    labels: ['Front Angle', 'Side Profile', 'Close-up Detail', 'Lifestyle Shot', 'Charging Case'],
    photos: [
      '1505740420928-5e560c06d30e', '1583394838336-acd977736f90',
      '1493225457124-a3eb161ffa5f', '1524678606370-a47ad25cb82a',
      '1487215078519-e21cc028cb29', '1556228578-0d85b1a4d571',
      '1606220835541-f3fad9c5e68d', '1590658268037-6bf12f032f55'
    ]
  },
  {
    match: /smartwatch|watch.*band|fitness.*(band|tracker)|smart.*ring|smart.*glasses|posture correct|wrist.*brace|yoga|cycling.*glove/i,
    labels: ['Front Display', 'On Wrist View', 'Side Profile', 'Angle View', 'Detail Close-up'],
    photos: [
      '1546868871-af0de0ae72cf', '1524592094714-0f0654e20314',
      '1579586337273-3e8064be1d0b', '1508685096489-7aacd43bd3b1',
      '1575311373937-040b8e3fd6ce', '1606400026230-45752e5f2010',
      '1575052814086-f385e2e2ad1b', '1542496657-34cf9b1d3e80'
    ]
  },
  {
    match: /laptop|notebook|computer|ultrabook|e.?reader/i,
    labels: ['Front Open View', 'Side Profile', 'Keyboard Angle', 'Workspace Setup', 'Ports & Design'],
    photos: [
      '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643',
      '1515378791036-2f8d3c3d1b5a', '1587829741301-dc798b83add3',
      '1498050108023-c5249f4df085', '1603302573415-e5b82a5b3be2'
    ]
  },
  {
    match: /phone|smartphone|mobile|phone.?case/i,
    labels: ['Front Display', 'Back Panel', 'Side Profile', 'Hand-held View', 'Angle View'],
    photos: [
      '1592750475338-74b7b21085ab', '1511707171634-5f897ff02aa9',
      '1601784551446-20c9e07cdbdb', '1580910051074-3eb694886505',
      '1609922434779-2e6f0b5b8e5f', '1556656794-66b9e1c1e5ad',
      '1549490349-4a5a2e7c6c5b', '1605464315546-6f8e0a7b8c9d'
    ]
  },
  {
    match: /tablet|ipad|kindle|e.?reader|stylus/i,
    labels: ['Front View', 'Side View', 'Stylus Usage', 'Productivity Setup', 'Close-up Image'],
    photos: [
      '1587033142673-f0a8d025a2fe', '1561150212-60b9f8f91a5d',
      '1646861979852-8de9ae7e2981', '1587698223275-38c1b3bc6e1c',
      '1544723798-6aa6a5b5ab16', '1587033142673-f0a8d025a2fe',
      '1561150212-60b9f8f91a5d', '1646861979852-8de9ae7e2981'
    ]
  },
  {
    match: /keyboard/i,
    labels: ['Top View', 'RGB Lighting', 'Keycap Close-up', 'Side Angle', 'Desk Setup View'],
    photos: [
      '1541140532154-b024d1c0a78c', '1618384887929-16ec33fab9ef',
      '1595225476474-87563907a212', '1498050108023-c5249f4df085',
      '1587829741301-dc798b83add3', '1613141411244-0e4ac259d217',
      '1527814050087-3793815479db', '1531746790095-e5cb1574fc2f'
    ]
  },
  {
    match: /mouse/i,
    labels: ['Top View', 'Side View', 'RGB Lighting', 'Hand Usage View', 'Detail Close-up'],
    photos: [
      '1615663245857-ac93bb7c39e7', '1527814050087-3793815479db',
      '1531746790095-e5cb1574fc2f', '1613141411244-0e4ac259d217',
      '1593305841991-05c297ba4575', '1615663245857-ac93bb7c39e7',
      '1527814050087-3793815479db', '1531746790095-e5cb1574fc2f'
    ]
  },
  {
    match: /gaming.*chair|chair|ergonomic.*seat/i,
    labels: ['Front View', 'Side View', 'Back View', 'Reclined Position', 'Setup Environment'],
    photos: [
      '1593642632559-0c6d3fc62b89', '1614621041178-99486b5e9c9b',
      '1629425731653-2e0a893afb11', '1496181133206-80ce9b88a853',
      '1527864550417-7fd91fc51a46', '1593642632559-0c6d3fc62b89',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643'
    ]
  },
  {
    match: /gaming.*desk|desk|standing.*desk|table/i,
    labels: ['Front View', 'Side View', 'RGB Lighting View', 'Setup View', 'Close-up Detail'],
    photos: [
      '1593642632559-0c6d3fc62b89', '1527864550417-7fd91fc51a46',
      '1498050108023-c5249f4df085', '1587829741301-dc798b83add3',
      '1499750310107-5fef28a66643', '1517336714731-489689fd1ca8',
      '1525547719571-a2d4ac8945e2', '1496181133206-80ce9b88a853'
    ]
  },
  {
    match: /monitor|display|screen/i,
    labels: ['Front View', 'Side View', 'Back Ports View', 'Gaming Setup View', 'Angle View'],
    photos: [
      '1593642632559-0c6d3fc62b89', '1614621041178-99486b5e9c9b',
      '1629425731653-2e0a893afb11', '1498050108023-c5249f4df085',
      '1527864550417-7fd91fc51a46', '1517336714731-489689fd1ca8',
      '1496181133206-80ce9b88a853', '1499750310107-5fef28a66643'
    ]
  },
  {
    match: /backpack|bag|luggage|suitcase|carry.?on|duffel|packing|cube|toiletry|crossbody/i,
    labels: ['Front View', 'Side View', 'Back View', 'Interior View', 'Travel Setup'],
    photos: [
      '1553062407-98eeb64c6a62', '1627123424574-724758594e93',
      '1547940400-2b7e7b35073b', '1622560480605-d83c853bc5c3',
      '1607083206968-0f4e81b7d3cf', '1581606789028-ae2cb42f14da',
      '1548133464-29d1a5ef5f5c', '1565026057447-bc90a3dceb87'
    ]
  },
  {
    match: /shoe|boot|sneaker|running.*shoe|hiking.*boot/i,
    labels: ['Front View', 'Side Profile', 'Top Down View', 'Angle View', 'Detail Close-up'],
    photos: [
      '1542291026-7eec264c27ff', '1595950659906-2ff3f7617009',
      '1491553895911-0055f2b4c3a7', '1562183241-bf0a81ddee8c',
      '1608237628427-c2bf2b2e8d3c', '1543508282-603f4a8563e2',
      '1606107557181-6ea13732671e', '1499019542656-0c0f8c4c6b5a'
    ]
  },
  {
    match: /speaker|bluetooth.*speaker|soundbar|sound/i,
    labels: ['Front View', 'Side Angle', 'Top View', 'Portable Setup', 'Detail View'],
    photos: [
      '1608043152269-423dbba4e7e1', '1606220835541-f3fad9c5e68d',
      '1556228578-0d85b1a4d571', '1536511133176-36b57bde7a7f',
      '1514322244652-2dfaf2b06063', '1608043152269-423dbba4e7e1',
      '1606220835541-f3fad9c5e68d', '1556228578-0d85b1a4d571'
    ]
  },
  {
    match: /sunglass|glasses|eyewear/i,
    labels: ['Front View', 'Side Angle', 'Top View', 'Lifestyle Shot', 'Detail Close-up'],
    photos: [
      '1572635196237-14b3f281503f', '1508292002201-2b54d5e1b5d4',
      '1574258666126-1c6b5e5b3e4f', '1521442841620-6c4e1b5d8f9a',
      '1508292002201-2b54d5e1b5d4', '1572635196237-14b3f281503f',
      '1521442841620-6c4e1b5d8f9a', '1574258666126-1c6b5e5b3e4f'
    ]
  },
  {
    match: /wallet|keychain|belt|beanie|hat|watch.?band/i,
    labels: ['Front View', 'Interior View', 'Side View', 'Detail Close-up', 'Lifestyle Shot'],
    photos: [
      '1606503825008-909a67e63c3d', '1532453288672-3a27e9be9eff',
      '1607083206968-0f4e81b7d3cf', '1601784551446-20c9e07cdbdb',
      '1572635196237-14b3f281503f', '1606503825008-909a67e63c3d',
      '1532453288672-3a27e9be9eff', '1607083206968-0f4e81b7d3cf'
    ]
  },
  {
    match: /hub|charger|adapter|cable|power.*bank|ssd|webcam|noise sensor/i,
    labels: ['Front View', 'Side View', 'Ports & Connections', 'Usage Setup', 'Detail Close-up'],
    photos: [
      '1608043152269-423dbba4e7e1', '1623308684976-234d1b1e3a90',
      '1516035069371-29a1b244cc32', '1608043152269-423dbba4e7e1',
      '1591206521749-3f8651d9b167', '1623308684976-234d1b1e3a90',
      '1516035069371-29a1b244cc32', '1591206521749-3f8651d9b167'
    ]
  },
  {
    match: /lamp|light.*strip|rgb.*light|lighting/i,
    labels: ['Front View', 'Side View', 'Lighting Effect', 'Setup View', 'Angle View'],
    photos: [
      '1507473885765-e6ed057ab6fe', '1541140532154-b024d1c0a78c',
      '1498050108023-c5249f4df085', '1527864550417-7fd91fc51a46',
      '1517336714731-489689fd1ca8', '1507473885765-e6ed057ab6fe',
      '1541140532154-b024d1c0a78c', '1498050108023-c5249f4df085'
    ]
  },
  {
    match: /bottle|water.*bottle|drinkware|thermos|flask|mug/i,
    labels: ['Front View', 'Side View', 'Cap Detail', 'Lifestyle Use', 'Angle View'],
    photos: [
      '1602143407157-4f0c0e1b8a8f', '1548834971-7c6b3c8f4f8a',
      '1570832901688-4e3a2e0f3a1d', '1603049898191-5e8b4d7f3c2a',
      '1570832901688-4e3a2e0f3a1d', '1602143407157-4f0c0e1b8a8f',
      '1548834971-7c6b3c8f4f8a', '1603049898191-5e8b4d7f3c2a'
    ]
  },
  {
    match: /clothes|shirt|sweater|chino|short|pant|jacket|hoodie|jean|dress|sock|t.?shirt|fashion|outfit|apparel|wearable.*cloth/i,
    labels: ['Front View', 'Back View', 'Side View', 'Detail Close-up', 'Lifestyle Shot'],
    photos: [
      '1564257631218-0ebdc20c3711', '1523381210434-271fe8c2ff9a',
      '1555041469-a8f2e6f6b5f2', '1596755383794-565a16e35f5b',
      '1564585997738-57d0e71f8cf6', '1564257631218-0ebdc20c3711',
      '1523381210434-271fe8c2ff9a', '1555041469-a8f2e6f6b5f2'
    ]
  },
  {
    match: /whiteboard|file.*organizer|cable.*management|book.*stand/i,
    labels: ['Front View', 'Setup View', 'Angle View', 'Detail View', 'Workspace View'],
    photos: [
      '1587829741301-dc798b83add3', '1544816155-12df9643f363',
      '1498050108023-c5249f4df085', '1499750310107-5fef28a66643',
      '1517336714731-489689fd1ca8', '1587829741301-dc798b83add3',
      '1544816155-12df9643f363', '1498050108023-c5249f4df085'
    ]
  },
  {
    match: /controller|gamepad/i,
    labels: ['Front View', 'Side View', 'Top View', 'Hand-held View', 'Angle View'],
    photos: [
      '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643',
      '1587829741301-dc798b83add3', '1496181133206-80ce9b88a853',
      '1525547719571-a2d4ac8945e2', '1517336714731-489689fd1ca8'
    ]
  },
  {
    match: /passport|travel.*pillow|travel.*adapter/i,
    labels: ['Front View', 'Side View', 'Opened View', 'Travel Setup', 'Detail Close-up'],
    photos: [
      '1532453288672-3a27e9be9eff', '1548133464-29d1a5ef5f5c',
      '1608043152269-423dbba4e7e1', '1553062407-98eeb64c6a62',
      '1627123424574-724758594e93', '1532453288672-3a27e9be9eff',
      '1548133464-29d1a5ef5f5c', '1608043152269-423dbba4e7e1'
    ]
  },
  {
    match: /camera|lens|gopro|dslr|camcorder|photography/i,
    labels: ['Front View', 'Side View', 'Top Controls', 'Lens Close-up', 'Usage Setup'],
    photos: [
      '1516035069371-29a1b244cc32', '1502920911551-f06c6d9c0b8a',
      '1507003211169-0a1dd7228f2d', '1526170375885-6d8b6c9e4f7a',
      '1510127682645-50a42c0f8e9d', '1516035069371-29a1b244cc32',
      '1502920911551-f06c6d9c0b8a', '1507003211169-0a1dd7228f2d'
    ]
  },
  {
    match: /.*/,
    labels: ['Front View', 'Side View', 'Detail View', 'Lifestyle Shot', 'Angle View'],
    photos: [
      '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643',
      '1587829741301-dc798b83add3', '1498050108023-c5249f4df085',
      '1515378791036-2f8d3c3d1b5a', '1527864550417-7fd91fc51a46'
    ]
  }
];

const poolHash = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h) + s.charCodeAt(i); h |= 0; }
  return Math.abs(h);
};

const getProductImages = (product) => {
  const name = product.name || 'ArizonaX Product';
  if (/power.?bank/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNsRyLG0XD9_wVrTYnmhvwr3q9ZoHBMQYp1Z-M_6NNPXDftvo8aJlDIsXy&s=10',
      'https://i5.walmartimages.com/asr/f8ec90c3-c249-4eab-a920-70ae9645d296.d84190ebf6f60e61e76b2ed38b6c6c4a.jpeg?odnHeight=328&odnWidth=328&odnBg=FFFFFF',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNi-_NtMUH5YDo3udIHjTd5kkhKF0JJlKMWZB8BZNpcl8Q8Es41US6gDSK&s=10'
    ];
  }
  if (/toiletry.?bag/i.test(name)) {
    return [
      'https://img.magnific.com/free-psd/brown-canvas-toiletry-bag-with-leather-handle_84443-81445.jpg?semt=ais_hybrid&w=740&q=80',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQY1-n3YGAMlBGcZ1kVDDIwiGzFpBm_DvPVKDeZQOyJNQ&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLvNX4AwzwizWCLjVHBjS7ws3LdOB4I06ynI82VrbIvl8VpsMggYki4kE&s=10'
    ];
  }
  if (/book.?stand/i.test(name)) {
    return [
      'https://t4.ftcdn.net/jpg/18/91/52/61/360_F_1891526162_lTc4RS0DfhWVWAzjWYAQCo9dxrkOjWn8.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8FaznegZxJz-EJ8s_Q-G3ckN0vxa1LOWtu8bOJ-YOFVQ6gIPfaAyweJQm&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjpAfdsQ7jAA6KDoSYpdcnEyNYTmZuJmLJ57FKuKjCBladch3WAQE04Vo&s=10'
    ];
  }
  if (/cycling.?glove/i.test(name)) {
    return [
      'https://cdn11.bigcommerce.com/s-cmcj94sbu5/images/stencil/1280x1280/products/2923/34148/CottonCrochet_DoubleLayerLeather_CyclingGloves_Icon_Gray__22397.1760103398.jpg?c=2',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS09DKfWaX5ca2huCbAIwUIa_HvaqRW1H7irIfk3r4wcP7b162YWbKLRk4&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIrpuKTffcbSMrgeyN3vM8iZ8cBC-gl8-Txf7k0uXcGrB6IzggRnJRxnU&s=10'
    ];
  }
  if (/desk.?lamp|lamp.*desk/i.test(name)) {
    return [
      'https://aspen-creative.com/cdn/shop/products/40041-1_580x.jpg?v=1603845108',
      'https://img.magnific.com/free-photo/vintage-desk-lamp-illuminating-dark_53876-96921.jpg?semt=ais_hybrid&w=740&q=80',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvJQ_b52Kvk4zA_XraynRWEtSz4o2ZQDa1Ylnh3_fS5Q&s'
    ];
  }
  if (/e.?reader/i.test(name)) {
    return [
      'https://vader-prod.s3.amazonaws.com/1730401845-615LL9HTHbL.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpMNpqk8R6Gj0RKOj-XpA7sZUrQL3jV3Jt46eLG0a4oBllGBG52BdNxg0&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRys7mVS54cYnV6YZWZDO5OVJUEIVhwcR-2yy41VQvV9MI9y-Q6k8yepNaw&s=10'
    ];
  }
  if (/keychain/i.test(name)) {
    return [
      'https://cdn11.bigcommerce.com/s-kxrhbiaqh9/images/stencil/1280x1280/products/908/1273/CCP-KT-091-21__05687.1713981491.jpg?c=1',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSw8gKYw7zr2AxBJayuKJXw8ghYAcldnjnNc-b-u1WNXg&s',
      'https://i.etsystatic.com/6126524/c/2153/1709/0/926/il/ab0520/5928927733/il_340x270.5928927733_33b4.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRscLN3ZtJyJBK_UjTB-duBeuWqqyyeJW68rAoI5C3quA&s=10'
    ];
  }
  if (/rgb.?light.?strip/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTr9m-QUPn1wanKkSM7-TB611lPZ-13J4tEiCkSA19YTLcijCuhR2BkDZmX&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIRx6V0fHSWa4bj37rMSf2uUF0rxbjkOPz9cd9ef6yWQ&s',
      'https://basitcomputers.com/wp-content/uploads/2022/09/AA-401-PC-RGB-LED-STRIP.png'
    ];
  }
  if (/packing.?cube/i.test(name)) {
    return [
      'https://www.gonexsport.com/cdn/shop/files/packing-cubes-that-compress.jpg?v=1734317628&width=416',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKxfKE5IBfQyx9vueTUO9Zcpr1ByQ-vFtUwj5evo15RT7lxLL2FXlOrh0&s=10'
    ];
  }
  if (/cable.?management/i.test(name)) {
    return [
      'https://arozzi.se/cdn/shop/files/AZ-CK-BK-01.jpg?v=1747809048&width=2048',
      'https://m.media-amazon.com/images/I/51Udp3Kz1fL.jpg'
    ];
  }
  if (/posture.?correct/i.test(name)) {
    return [
      'https://exoposture.com/cdn/shop/files/Beige1.jpg?v=1760724174',
      'https://m.media-amazon.com/images/I/814-QB-iSXL._AC_UF1000,1000_QL80_.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9VcIb8iHde3Zwak37rgD9DRJFZVp_EmRrhlwTR3S6LSIFEP4yxGGg9gQ&s=10'
    ];
  }
  if (/noise.?sensor/i.test(name)) {
    return [
      'https://www.crysound.com/wp-content/uploads/2026/02/CRY2110-Noise-Sensor.webp',
      'https://www.ato.com/Content/Images/uploaded/product/noise-sensor-size.jpg',
      'https://www.ato.com/content/images/thumbs/0021834_noise-sensor-stainless-steel-rs485_415.jpeg'
    ];
  }
  if (/backpack|bag.*arizona/i.test(name)) {
    return [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=600&fit=crop&q=85&auto=format',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSB3eOMHn401UxHmajA3-yraFgnGOSIAdfNDdvusQfLH3Vs-3XBNZZnmHw&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4918uOr-f2p7dGNDBlcScPOxiqmNhXVKJ9kLl8L-6Ug&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsF_aAI6wuj3XH42tdN53R5412ei1ZKNdUnXBfmYwM2w&s'
    ];
  }
  if (/beanie/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlLTic_KNFONk6JSc8SVtvO2EWmNiOaiq0UMBtnHEpZ0bnhbgB0Tsi7y18&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5MtgrDrOYKMoIep0l_AC8YZlEunkwo39K3OhBG66Azw&s',
      'https://aztroopers.org/wp-content/uploads/mockup-52887e5b-510x510.jpg'
    ];
  }
  if (/bluetooth.?speaker/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfbA7_hK_mPGOfbGuWjVxwz_61OOH5GFV9ykoLNNwqjaPIYUPI663CJ-r7&s=10',
      'https://fanatics.frgimages.com/arizona-state-sun-devils/keyscaper-arizona-state-sun-devils-bluetooth-ipx7-linen-print-waterproof-speaker_ss5_p-203360335+pv-1+u-jcxbns3zqis1fvvm0rby+v-sg2ggwmlhi0abqmfh5gx.jpg?_hv=2&w=1018',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRp_jQk7M_x7RCJ2J-vxEr5sRr3vlPGrbmZ6KIBMobe3I6wq95Wo20eVLM6&s=10'
    ];
  }
  if (/gaming.?chair/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0FK557H7ASXShiE_g3s-J2eznk20bH2fmCh-LLaO3Q6ri8Lr90d2-04Y&s=10',
      'https://m.media-amazon.com/images/I/61ZzL8th0RL._AC_UF894,1000_QL80_.jpg',
      'https://saabpakistan.com/cdn/shop/files/blue_2_11zon.png?v=1770792372'
    ];
  }
  if (/gaming.?controller|controller.*gaming/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYSULTBbjs7kUgVD2wg0e_l4uX6kKt6MJY93apBV26fVy700dcPvXw85cR&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvaVg9DUd9A1ljOf7zbS72-4W9NE2Z9soEPn3n3sULag&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTC-B9iRgQyolgpMT1ADUA0rwFATIzDGo6PueJglCAdrkTo4yN2J0mLOCEP&s=10'
    ];
  }
  if (/travel.?pillow|pillow.*travel/i.test(name)) {
    return [
      'https://www.trajectoryindia.com/cdn/shop/files/1A_98195e12-92bf-4c0f-b71a-bed4826756ec.png?v=1773496161&width=713',
      'https://www.trajectoryindia.com/cdn/shop/files/MAIN_5_0908bb9a-0690-40bf-b272-c7efaa0b4562.png?v=1774458239&width=533',
      'https://m.media-amazon.com/images/I/71knGbE9GrL._AC_UF350,350_QL80_.jpg'
    ];
  }
  if (/smart.?glass/i.test(name)) {
    return [
      'https://cdn.wccftech.com/wp-content/uploads/2025/09/VUZIX-Z1OO-INTERNAL-728x728.png',
      'https://m.media-amazon.com/images/I/61HMQcl9SHL._AC_UF894,1000_QL80_.jpg',
      'https://www.zdnet.com/a/img/resize/be4409741bd354797381b68b81d1b058ab3ab7e1/2025/05/21/5e697e38-e894-4a3a-92ba-68391463068e/dsc00263.jpg?auto=webp&fit=crop&height=675&width=1200'
    ];
  }
  if (/webcam|4k.?webcam|webcam.?4k/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFnGFa7XQNyeAqY_IN_bupYoAHG1DYVNCU3NcPhkhajkpOR40LFB22G4Fj&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQg0BvP8g5s8-bk1H5hal9opKZusj0P8cwEfCYO5VjWUA&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTs1Te6dbd3Scm84ND1vWYeUiApn2aZoh2ya7WQhBxlRE9ocvm2dzc_IkWF&s=10'
    ];
  }
  if (/watch.?band/i.test(name)) {
    return [
      'https://cdn.shopify.com/s/files/1/2031/9599/files/There_sNothingYouCan_tDoBackFrender.webp?v=1717460181&width=400&height=400&crop=center',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm6W16-QbsTQ7RtIoGsxjILEpU4TSIebwPUqf05vzaOwpJT8MnlIIE7eY&s=10',
      'https://i.etsystatic.com/24344467/r/il/19e57f/5897691940/il_fullxfull.5897691940_oczj.jpg',
      'https://solacebands.com/cdn/shop/files/SOLACE_BANDS_1.png?v=1773261386&width=1200'
    ];
  }
  if (/whiteboard/i.test(name)) {
    return [
      'https://otcer.ph/wp-content/uploads/2019/11/Whiteboard-4x5-ft.jpg',
      'https://www.bigstationery.com.my/wp-content/uploads/SM-2-501x400.jpg',
      'https://media.defense.gov/2018/Jan/19/2001867618/2000/2000/0/170119-F-TM293-001.JPG'
    ];
  }
  if (/laptop.?sleeve/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8pkX2e3MPbMYRMHjBob0MkFcxcITElxp-I_oQfgDVQ7NuAvbxOOD8VtMc&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSEWDhNbd8XbpKcAQ0w_W_zfGRuw3-u_Xd_ikV0KncLYcEX7QIWKPkpc7v&s=10',
      'https://cdn11.bigcommerce.com/s-3in6htfj4d/images/stencil/1280x1280/products/12746/141493/129111-0-20260320092605__61681.1774425759.jpg?c=1',
      'https://m.media-amazon.com/images/I/81ZofHEZU2L._AC_UF350,350_QL80_.jpg'
    ];
  }
  if (/laptop.?stand/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRB0FIXj5uZ9sarYKemSFItC7ss5DtO1-Fe0WtdVSarcDVGEWLlDBQG5mr7&s=10',
      'https://static.webx.pk/files/19643/Images/ugreen-vertical-laptop-stand-price-in-pakistan-junaidtech-1-19643-2568685-310326095710556.webp',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPl3_QCbqoCXxjpWc_lpAEZpLdzRIZdwF-Z1O47uaVx9uYJov1ovWXGXWh&s=10'
    ];
  }
  if (/leather.?wallet/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlaavfAQtuHfMk__RsI9cH5Dq8Sn9S1FlQT9CR-S6d2w&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuBDs1y9d4mHIm6zz_gJxHnJ3EvU7RAH_jjbkLyeOJo3SNZbeVqI7L3Ro&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAUvF7ZfocU2GcTYT88hkhY_vZB_CVeU_NosYDwPmS73QgGgyTibjTDBUs&s=10'
    ];
  }
  if (/wrist.?brace/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNEIV3qNQTrJ5PvK8Yz3MDljadY6RYgrchB33VtwCrvV542qLrdezV4sw&s=10',
      'https://www.ezywrap.com/cdn/shop/products/1122-Ultimate-Wrist-Lacing-Orthosis-Image-3.jpg?v=1678211792',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaE_zJVTwdogddgE_ZZTdutULQh_d8r7fYG2s13_AvCxAxzJitL0l02Tw&s=10',
      'https://m.media-amazon.com/images/I/611gDz7bfpL._AC_SL1500_.jpg',
      'https://www.neo-g.com/cdn/shop/products/996-3_720x.jpg?v=1662381622'
    ];
  }
  if (/yoga.?mat/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCUBchrhOyxL8Q6zg21S3J5nBU-8bLAxdVeyXaSx_AQXbtaYaRfcuEAgms&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLKZ5lnktE-TTPdNKMnqtxgaWvvDKgRuw6qwJUfSE0APi2-_CPOIG4n8s&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT52AHWwwLeI5as7J4E5H3WEuQiY5ej6DhOfb8pqZoBZXWYnkILq6aMQVM&s=10'
    ];
  }
  if (/running.?shoe/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFJRtucBcJiSzzQl7Y94_KjLUfEYINfFbub7kb0kyl_Q&s=10',
      'https://www.running-point.co.uk/cdn/shop/files/0041701792900000_1.jpg?v=1774927031&width=1946',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTw_tCM5oaVEF81ZvOpJsnLK0oAWw0bW9JrRUzzxxI6zQ&s'
    ];
  }
  if (/wireless.?charger/i.test(name)) {
    return [
      'https://img.drz.lazcdn.com/static/pk/p/a62dbf96ed665e43400874e30f23f191.jpg_720x720q80.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZEZzbgdqhczjaN0GyKOf64-4WQg9W-UGxuZoyVUKxSg&s',
      'https://allmytech.pk/wp-content/uploads/2025/05/infinix-magpower-power-bank-pakistan-priceoye-f7pog-500x500-1-300x300.webp'
    ];
  }
  if (/wireless.?earbud/i.test(name)) {
    return [
      'https://www.airox.pk/cdn/shop/files/Artboard1copy5.png?v=1776506121',
      'https://www.airox.pk/cdn/shop/files/rn-image_picker_lib_temp_0f0f3eb2-11ee-44f9-90fb-e1a57d7839e2.jpg?v=1776509093&width=892',
      'https://www.airox.pk/cdn/shop/files/WhatsAppImage2026-04-16at5.36.59PM.jpg?v=1776509093&width=1600'
    ];
  }
  if (/sunglass/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzNLOfo_tqou1QcX80t-bDY49YDp41RvsypW5oM0ih1Q&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQL4hOHwFdqkGrSRY9ylNx848HxIOV30yQJJbVSelArDYyq1h7Vz6ZG1HP0&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQv4pvB-QnknFhk2q2V59o_H18cRelgVo-FbzK9odjSiA&s=10'
    ];
  }
  if (/gaming.?headset/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdIoQU-UWkSpcX_LlZ7pI2uZSGGbY5kunzl0xpOrE9AVQz0hD_lDFTIngU&s=10',
      'https://fanletic.com/cdn/shop/products/6f621060-ae6f-4c0c-9586-7ff9d86d31fc_1200x1200.jpg?v=1705131668',
      'https://hassantech.pk/storage/2024/01/hyperx-cloud-alpha-wireless-headset-copy.jpg'
    ];
  }
  if (/gaming.?mouse/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvN1FP_UsyZgfXxQ0FLlTgmAQckcXXaBI0H4j8h9WTcA&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFpp0EcZr_ONkqxI3TVV0VfJjLwACbcfxw-7N2EYYXE2XlJFUBCPBJDIbj&s=10',
      'https://urx.co.in/cdn/shop/files/Black-2.jpg?v=1758221314&width=1200'
    ];
  }
  if (/monitor.?stand/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlF7Yz6na2Z76_l66gNj9sSoskKahszhIZeokts6RfrPWDlm6VbiK090w&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPRli4MpZFBP8G4GgbquM-MofJJCZSFYJYTM1a7P1TIBUHKJBNXMqdPqoj&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGp6j70WDCF62jgzIf0MCjM2uUKqT3790aLOysFWE_WuGI_2qRuBd0ovSI&s=10'
    ];
  }
  if (/smart.?ring/i.test(name)) {
    return [
      'https://shop.actxa.com/cdn/shop/files/8_b2b0a23a-0734-4a07-9f9c-d0afdf878800.png?v=1756455677',
      'https://online.challenger.sg/cdn/shop/files/actxa_csr_slv_1.jpg?v=1779681999',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9tKlFXb0JVaRM7ZNvn2urldj5KViZ98ezEtmypDpe8GAEeopYQC3f6Cg&s=10'
    ];
  }
  if (/smart.?watch/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVlRy63MyL-oxdmVBKjqUzq0FoPVhwkBi2QaCk2OOccrc3pUyc4ucXp5E&s=10',
      'https://i0.wp.com/static-01.daraz.pk/p/9df0b6f609ab79b426a746d03f4c2d26.jpg?fit=1200%2C1200&ssl=1',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSumFXq39lVi-D58prxIM-fGODV7ksRmVyX5WNzq3ntFGxnNmQa7RlswW4&s=10'
    ];
  }
  if (/phone.?case/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2HSNNvLfrVXqqckkkTCzVjat1fzDIq__ou-VNlR0VSncTMTPmkCxgFG17&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGD_T0TjMhStqLwcTMdsOnp9D2_xLzXZZlzBXV4O_NcNUaItxRlj5tLlE&s=10',
      'https://target.scene7.com/is/image/Target/GUEST_5ac136bc-f40d-4f50-84cc-59c770fc76e8'
    ];
  }
  if (/carry.?on.*luggage|cabin.*suitcase|arizona.*luggage/i.test(name)) {
    return [
      'https://baggagefactory.co.uk/cdn/shop/files/Untitled_design_96.jpg?v=1779352178',
      'https://baggagefactory.co.uk/cdn/shop/files/PC278SA4126.jpg?v=1755179285',
      'https://baggagefactory.co.uk/cdn/shop/files/PC278SA4125.jpg?v=1755179285'
    ];
  }
  if (/fitness.?band/i.test(name)) {
    return [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=600&fit=crop&q=85&auto=format',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSPHyB-m-FVPXDkthQHiUi92w0TknXgR00m1AjkSO76dcQ_jJN7PATpIVOb&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSn42VVcF0Nv7PL5ET94BCkh1kfj7ruvGMXJLxBzCwrrEOREodpS_SuIcY&s=10'
    ];
  }
  if (/mechanical.?keyboard/i.test(name)) {
    return [
      'https://arizone.com/cdn/shop/files/MK_20_Mechanical_Gaming_Keyboard.jpg?v=1725088513',
      'https://static.webx.pk/files/87161/Images/czone.com.pk-16-1540-18414-050625094801-87161-2461534-021025122535.webp',
      'https://static.webx.pk/files/82060/Images/ertretgrtd-82060-0-240526045539271.webp'
    ];
  }
  const cat = product.category || '';
  const search = name + ' ' + cat;
  const pool = PRODUCT_IMAGE_POOLS.find(p => p.match.test(search)) || PRODUCT_IMAGE_POOLS[PRODUCT_IMAGE_POOLS.length - 1];
  const seed = poolHash(name);
  const count = pool.photos.length;
  const urls = [];
  for (let i = 0; i < 5; i++) {
    urls.push(`${UNSPLASH_BASE}${pool.photos[(seed + i * 7) % count]}${UNSPLASH_PARAMS}`);
  }
  return urls;
};

const getProductMainImage = (product) => getProductImages(product)[0];

const getPoolLabels = (product) => {
  const name = product.name || '';
  const cat = product.category || '';
  const search = name + ' ' + cat;
  const pool = PRODUCT_IMAGE_POOLS.find(p => p.match.test(search)) || PRODUCT_IMAGE_POOLS[PRODUCT_IMAGE_POOLS.length - 1];
  return pool.labels;
};

let currentImages = [];
let currentLabels = ['Front View', 'Side View', 'Detail View', 'Lifestyle', 'Angle View'];
let currentIndex = 0;

const isSvgSrc = (s) => typeof s === 'string' && s.startsWith('data:image/svg');

const getValidImages = (product) => {
  const poolImages = getProductImages(product);
  if (product.images && Array.isArray(product.images) && product.images.length > 0) {
    const first = product.images[0];
    if (typeof first === 'string' && !isSvgSrc(first)) {
      const valid = product.images.filter(Boolean);
      if (valid.length > 0) return valid;
    }
  }
  if (product.image && typeof product.image === 'string' && !isSvgSrc(product.image)) {
    return [product.image, ...poolImages.slice(1)];
  }
  return poolImages;
};

const preloadImage = (src) => {
  const img = new Image();
  img.src = src;
};

const preloadAdjacent = (index) => {
  const next = (index + 1) % currentImages.length;
  const prev = (index - 1 + currentImages.length) % currentImages.length;
  preloadImage(currentImages[next]);
  preloadImage(currentImages[prev]);
};

const onImageTransitionEnd = () => {
  mainImage.style.transform = '';
  mainImage.style.transition = 'opacity 0.3s ease';
  mainImage.removeEventListener('transitionend', onImageTransitionEnd);
};

const switchImage = (index) => {
  if (index < 0 || index >= currentImages.length) return;
  currentIndex = index;
  preloadAdjacent(index);
  mainImage.addEventListener('transitionend', onImageTransitionEnd);
  mainImage.style.opacity = '0';
  mainImage.style.transform = 'scale(1.05)';
  mainImage.style.transition = 'opacity 0.25s ease, transform 0.3s ease';
  setTimeout(() => {
    mainImage.src = currentImages[index];
    mainImage.alt = currentLabels[index] || `Product view ${index + 1}`;
    requestAnimationFrame(() => {
      mainImage.style.opacity = '1';
      mainImage.style.transform = 'scale(1)';
    });
  }, 180);
  document.querySelectorAll('.gallery-thumb').forEach((t, i) => {
    t.classList.toggle('active', i === index);
  });
  const counter = document.getElementById('imageCounter');
  if (counter) counter.textContent = `${index + 1} / ${currentImages.length}`;
};

const onThumbError = (thumbEl, index) => {
  const remaining = currentImages.filter((_, i) => i !== index);
  if (remaining.length === 0) {
    const fallback = getProductImages({ name: breadcrumbName.textContent || 'Product', category: '' });
    currentImages = fallback.length ? fallback : ['data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22%231a1a1a%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22300%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%22%20font-size%3D%2220%22%20text-anchor%3D%22middle%22%3EProduct%20Image%3C%2Ftext%3E%3C%2Fsvg%3E'];
    switchImage(0);
    return;
  }
  currentImages = remaining;
  if (index < currentIndex) currentIndex--;
  else if (index === currentIndex) currentIndex = Math.min(currentIndex, currentImages.length - 1);
  renderThumbnails();
  switchImage(currentIndex);
};

const renderThumbnails = () => {
  galleryThumbs.innerHTML = currentImages
    .map((src, i) => `
      <div class="gallery-thumb ${i === currentIndex ? 'active' : ''}" data-index="${i}" style="transition-delay:${i * 40}ms" title="${currentLabels[i] || `View ${i + 1}`}">
        <img src="${src}" alt="${currentLabels[i] || `Thumbnail ${i + 1}`}" loading="lazy"
          onerror="this.onerror=null;this.parentElement.dispatchEvent(new CustomEvent('thumberror',{detail:${i}}));this.src='https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200&h=200&fit=crop&q=60'" />
        <span class="gallery-thumb-label">${currentLabels[i] || `View ${i + 1}`}</span>
      </div>
    `).join('');
};

const renderGallery = (images, labels) => {
  currentImages = [...images];
  if (labels) currentLabels = labels;
  currentIndex = 0;
  mainImage.src = currentImages[0];
  mainImage.alt = currentLabels[0] || 'Product view 1';
  mainImage.style.opacity = '1';
  mainImage.style.transform = '';
  mainImage.style.transition = 'opacity 0.3s ease';
  preloadAdjacent(0);
  renderThumbnails();
  const counter = document.getElementById('imageCounter');
  if (counter) counter.textContent = `1 / ${currentImages.length}`;
};

const renderDetails = (p) => {
  const inStock = (p.stock || 0) > 0;
  const rating = p.rating || 0;
  const fullStars = '★'.repeat(rating);
  const emptyStars = '☆'.repeat(5 - rating);

  detailsEl.innerHTML = `
    <div class="product-brand">${p.category || ''}</div>
    <h1>${p.name}</h1>
    ${p.badge ? `<div class="badge">${p.badge}</div>` : ''}
    <div class="rating-row">
      <span class="rating-stars">${fullStars}${emptyStars}</span>
      <span class="rating-count">${p.reviews || 0} reviews</span>
    </div>
    <div class="price-large">$${(p.price || 0).toFixed(2)}</div>
    <hr class="divider" />
    <p class="description">${p.description || ''}</p>
    <hr class="divider" />
    <div>
      <label style="font-size:0.85rem;color:var(--muted);display:block;margin-bottom:0.5rem;">Quantity</label>
      <div class="quantity">
        <button id="qtyDec" type="button">−</button>
        <input id="qtyInput" type="number" value="1" min="1" max="${p.stock || 1}" />
        <button id="qtyInc" type="button">+</button>
      </div>
    </div>
    <div class="stock-indicator">
      <span class="stock-dot ${inStock ? 'in-stock' : 'out-of-stock'}"></span>
      <span class="stock-text">${inStock ? `${p.stock} in stock` : 'Out of stock'}</span>
    </div>
    <button id="addCartBtn" class="add-to-cart-btn" ${inStock ? '' : 'disabled'}>
      ${inStock ? 'Add to Cart' : 'Sold Out'}
    </button>
  `;

  document.getElementById('qtyDec').addEventListener('click', () => {
    const el = document.getElementById('qtyInput');
    el.value = Math.max(1, Number(el.value) - 1);
  });

  document.getElementById('qtyInc').addEventListener('click', () => {
    const el = document.getElementById('qtyInput');
    el.value = Math.min(p.stock || 1, Number(el.value) + 1);
  });

  document.getElementById('addCartBtn').addEventListener('click', async function (e) {
    const btn = e.currentTarget;
    try {
      const qty = Number(document.getElementById('qtyInput').value) || 1;
      const product = { id: Number(pid), name: breadcrumbName.textContent, price: parseFloat(document.querySelector('.price-large')?.textContent?.replace('$','') || '0'), image: mainImage.src };
      for (let i = 0; i < qty; i++) CartManager.addItem(product);
      btn.classList.add('loading');
      try {
        await apiRequest('cart/add', { method: 'POST', body: { productId: pid, quantity: qty } });
      } catch {}
      btn.classList.remove('loading');
      btn.classList.add('success');
      setTimeout(() => btn.classList.remove('success'), 420);
      showMessage('Added to cart');
    } catch (err) {
      btn.classList.remove('loading');
      showMessage(err.message);
    }
  });
};

const renderRelated = (list) => {
  relatedGrid.innerHTML = list
    .map((p) => {
      const fallback = getProductMainImage(p);
      const img = (p.images && Array.isArray(p.images) && p.images.length > 0 && !p.images[0].startsWith('data:image/svg'))
        ? p.images[0] : (p.image && !p.image.startsWith('data:image/svg') ? p.image : fallback);
      return `
      <article class="product-card" data-id="${p.id}">
        <div class="card-media">
          <img src="${img}" alt="${p.name}" loading="lazy"
            onerror="this.onerror=null;this.src='${fallback}'" />
        </div>
        <div>
          <h4>${p.name}</h4>
          <div class="product-meta-row" style="margin-top:6px;">
            <span class="price">$${(p.price || 0).toFixed(2)}</span>
            <span class="product-badge">${p.category || ''}</span>
          </div>
        </div>
      </article>`;
    })
    .join('');

  relatedGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.product-card');
    if (!card) return;
    const id = card.dataset.id;
    if (id) window.location.assign(`product.html?id=${id}`);
  });
};

const initZoom = () => {
  const container = galleryMain;
  let isHovering = false;

  container.addEventListener('mousemove', (e) => {
    if (!isHovering) return;
    const rect = container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    mainImage.style.transformOrigin = `${x}% ${y}%`;
  });

  container.addEventListener('mouseenter', () => {
    isHovering = true;
  });

  container.addEventListener('mouseleave', () => {
    isHovering = false;
    mainImage.style.transformOrigin = 'center center';
  });

  container.addEventListener('touchstart', () => {
    mainImage.style.transform = 'scale(1)';
    mainImage.style.transformOrigin = 'center center';
  });
};

const init = async () => {
  if (!pid) { showMessage('No product specified'); return; }
  try {
    const product = await apiRequest(`products/${pid}`);
    breadcrumbName.textContent = product.name;

    const images = getValidImages(product);
    const labels = getPoolLabels(product);
    renderGallery(images, labels);
    renderDetails(product);
    initZoom();
    loadReviews(product.id);

    galleryThumbs.addEventListener('click', (e) => {
      const thumb = e.target.closest('.gallery-thumb');
      if (!thumb) return;
      const index = parseInt(thumb.dataset.index, 10);
      switchImage(index);
    });

    galleryThumbs.addEventListener('thumberror', (e) => {
      const failedIndex = e.detail;
      onThumbError(galleryThumbs.children[failedIndex], failedIndex);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') switchImage(currentIndex - 1);
      if (e.key === 'ArrowRight') switchImage(currentIndex + 1);
    });

    let all = [];
    try {
      all = await apiRequest('products');
    } catch {
      return;
    }
    const related = all.filter((p) => p.id != pid && (p.category || '').toLowerCase() === (product.category || '').toLowerCase()).slice(0, 4);
    renderRelated(related.length ? related : all.filter((p) => p.id != pid).slice(0, 4));
  } catch (err) {
    showMessage(err.message);
  }
};

/* ===== Reviews ===== */

const authApiRequest = async (endpoint, options = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('arizonaxToken');
  if (token && !token.startsWith('local-')) headers.Authorization = `Bearer ${token}`;
  if (options.body) options.body = JSON.stringify(options.body);
  const res = await fetch(`/api/${endpoint}`, { headers, ...options });
  const ct = res.headers.get('content-type') || '';
  const text = await res.text();
  const data = ct.includes('application/json') ? JSON.parse(text || '{}') : text;
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

const formatReviewDate = (value) => new Date(value).toLocaleDateString('en-US', {
  year: 'numeric', month: 'short', day: 'numeric'
});

const loadReviews = async (productId) => {
  const list = document.getElementById('reviewsList');
  const writeBtn = document.getElementById('writeReviewBtn');
  try {
    const reviews = await authApiRequest(`reviews/product/${productId}`);
    if (!Array.isArray(reviews) || reviews.length === 0) {
      list.innerHTML = '<div class="review-card-empty">No reviews yet. Be the first to share your experience!</div>';
    } else {
      list.innerHTML = reviews.map(r => `
        <div class="review-card">
          <div class="review-card-header">
            <span class="review-card-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
            <span class="review-card-user">${r.user_name || 'Anonymous'}</span>
            ${r.verified_purchase ? '<span class="review-card-verified">✓ Verified Purchase</span>' : ''}
            <span class="review-card-date">${formatReviewDate(r.created_at)}</span>
          </div>
          ${r.comment ? `<div class="review-card-comment">${r.comment}</div>` : ''}
        </div>
      `).join('');
    }
    try {
      const canReviewData = await authApiRequest(`reviews/can-review/${productId}`);
      if (canReviewData.canReview) {
        writeBtn.classList.remove('hidden');
        writeBtn.dataset.orderId = canReviewData.orderId;
      } else {
        writeBtn.classList.add('hidden');
      }
    } catch {
      writeBtn.classList.add('hidden');
    }
  } catch {
    list.innerHTML = '<div class="review-card-empty">Unable to load reviews.</div>';
    writeBtn.classList.add('hidden');
  }
};

/* Review Modal */
let currentReviewData = null;

const setStarFilled = (container, value) => {
  container.querySelectorAll('label').forEach(label => {
    label.classList.toggle('filled', parseInt(label.dataset.value) <= value);
  });
};

const clearStarFilled = (container) => {
  container.querySelectorAll('label').forEach(label => {
    label.classList.remove('filled');
  });
};

const openReviewModal = (product, orderId) => {
  currentReviewData = { product, orderId };
  document.getElementById('reviewProductInfo').innerHTML = `
    <img src="${product.image}" alt="${product.name}" onerror="this.onerror=null;this.src='data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><rect width="56" height="56" fill="#1a1a1a" rx="8"/><text x="28" y="32" fill="#888" font-size="9" text-anchor="middle" font-family="Inter,sans-serif">Item</text></svg>')}'" />
    <span>${product.name}</span>
  `;
  document.querySelectorAll('#reviewStars input').forEach(el => el.checked = false);
  clearStarFilled(document.getElementById('reviewStars'));
  document.getElementById('reviewComment').value = '';
  document.getElementById('reviewFeedback').classList.add('hidden');
  document.querySelector('.review-rating-wrap').classList.remove('hidden');
  document.getElementById('reviewComment').classList.remove('hidden');
  document.querySelector('.review-modal-actions').classList.remove('hidden');
  document.getElementById('reviewModal').classList.remove('hidden');
};

const closeReviewModal = () => {
  document.getElementById('reviewModal').classList.add('hidden');
  currentReviewData = null;
};

const hasUnsavedContent = () => {
  const hasRating = document.querySelector('#reviewStars input:checked') !== null;
  const hasComment = document.getElementById('reviewComment').value.trim() !== '';
  return hasRating || hasComment;
};

const attemptCloseReviewModal = () => {
  if (hasUnsavedContent()) {
    document.getElementById('confirmDialog').classList.remove('hidden');
  } else {
    closeReviewModal();
    window.history.back();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('reviewModal');
  if (!modal) return;

  document.getElementById('reviewCloseBtn').addEventListener('click', attemptCloseReviewModal);
  document.getElementById('reviewCancelBtn').addEventListener('click', attemptCloseReviewModal);
  document.getElementById('reviewFeedbackCloseBtn').addEventListener('click', closeReviewModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) attemptCloseReviewModal();
  });

  document.getElementById('confirmContinueBtn').addEventListener('click', () => {
    document.getElementById('confirmDialog').classList.add('hidden');
  });

  document.getElementById('confirmDiscardBtn').addEventListener('click', () => {
    document.getElementById('confirmDialog').classList.add('hidden');
    closeReviewModal();
    window.history.back();
  });

  document.getElementById('writeReviewBtn').addEventListener('click', () => {
    const product = { id: Number(pid), name: breadcrumbName.textContent, image: mainImage.src };
    const orderId = parseInt(document.getElementById('writeReviewBtn').dataset.orderId);
    openReviewModal(product, orderId);
  });

  const reviewStars = document.getElementById('reviewStars');
  if (reviewStars) {
    reviewStars.querySelectorAll('label').forEach(label => {
      label.addEventListener('mouseenter', () => {
        setStarFilled(reviewStars, parseInt(label.dataset.value));
      });
      label.addEventListener('mouseleave', () => {
        const checked = reviewStars.querySelector('input:checked');
        if (checked) {
          setStarFilled(reviewStars, parseInt(checked.value));
        } else {
          clearStarFilled(reviewStars);
        }
      });
    });
    reviewStars.querySelectorAll('input').forEach(input => {
      input.addEventListener('change', () => {
        if (input.checked) {
          setStarFilled(reviewStars, parseInt(input.value));
        }
      });
    });
  }

  document.getElementById('reviewSubmitBtn').addEventListener('click', async () => {
    const rating = document.querySelector('#reviewStars input:checked');
    if (!rating) {
      alert('Please select a star rating');
      return;
    }
    if (!currentReviewData) return;

    const btn = document.getElementById('reviewSubmitBtn');
    btn.textContent = 'Submitting...';
    btn.disabled = true;

    try {
      const comment = document.getElementById('reviewComment').value.trim();
      await authApiRequest('reviews', {
        method: 'POST',
        body: {
          productId: currentReviewData.product.id,
          orderId: currentReviewData.orderId,
          rating: parseInt(rating.value),
          comment
        }
      });
      closeReviewModal();
      showMessage('Thank you for your feedback!');
      if (pid) loadReviews(Number(pid));
      setTimeout(() => window.history.back(), 800);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.textContent = 'Submit Review';
      btn.disabled = false;
    }
  });
});

init();
