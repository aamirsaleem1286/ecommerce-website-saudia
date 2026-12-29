// Starting data, used the first time the database is set up and by "Reset demo data".
export const SEED_PRODUCTS = [
  { id: 'p1', name: 'Breeze Inverter Split 1 Ton', type: 'split', ton: 1, price: 145000, oldPrice: 159000, stock: 14, inverter: true, rating: 4.6, desc: 'Quiet inverter split for bedrooms up to about 12 m². Low power use, sleep mode and auto clean.' },
  { id: 'p2', name: 'Breeze Inverter Split 1.5 Ton', type: 'split', ton: 1.5, price: 178000, oldPrice: 195000, stock: 22, inverter: true, rating: 4.8, desc: 'Best seller for lounges and large bedrooms. Fast cooling with turbo mode and Wi-Fi control.' },
  { id: 'p3', name: 'Breeze Inverter Split 2 Ton', type: 'split', ton: 2, price: 226000, oldPrice: 0, stock: 9, inverter: true, rating: 4.5, desc: 'Strong cooling for rooms of 20 to 28 m², with a wide air throw.' },
  { id: 'p4', name: 'Polar Fixed-Speed Split 1.5 Ton', type: 'split', ton: 1.5, price: 132000, oldPrice: 0, stock: 6, inverter: false, rating: 4.1, desc: 'Budget split with a simple remote. Good for rooms used a few hours a day.' },
  { id: 'p5', name: 'Tower Floor Standing 3 Ton', type: 'floor', ton: 3, price: 365000, oldPrice: 389000, stock: 4, inverter: true, rating: 4.7, desc: 'Floor standing unit for halls and open plan spaces. Powerful vertical swing.' },
  { id: 'p6', name: 'Tower Floor Standing 4 Ton', type: 'floor', ton: 4, price: 449000, oldPrice: 0, stock: 3, inverter: true, rating: 4.4, desc: 'High capacity for large halls, shops and event rooms.' },
  { id: 'p7', name: 'Frame Window AC 1 Ton', type: 'window', ton: 1, price: 89000, oldPrice: 96000, stock: 18, inverter: false, rating: 4.0, desc: 'One-box window unit with mechanical controls. Easy to fit and service.' },
  { id: 'p8', name: 'Frame Window AC 1.5 Ton', type: 'window', ton: 1.5, price: 104000, oldPrice: 0, stock: 11, inverter: false, rating: 4.2, desc: 'Bigger window unit for medium rooms and shops.' },
  { id: 'p9', name: 'Halo Ceiling Cassette 2.5 Ton', type: 'cassette', ton: 2.5, price: 318000, oldPrice: 0, stock: 5, inverter: true, rating: 4.6, desc: 'Flush ceiling cassette with 4-way air for offices and shops.' },
  { id: 'p10', name: 'Roam Portable AC 1 Ton', type: 'portable', ton: 1, price: 98000, oldPrice: 109000, stock: 0, inverter: false, rating: 3.9, desc: 'Roll it between rooms. Window kit included, no drilling needed.' },
];

// Seed version 2: departments beyond ACs. Sample products with made-up brand names.
const P = (id, name, type, price, oldPrice, stock, rating, desc, features) => ({ id, name, type, ton: 0, price, oldPrice, stock, inverter: false, rating, desc, features });
export const SEED_V2 = [
  P('e1', 'Nova X12 Smartphone 256 GB', 'phone', 189999, 209999, 25, 4.7, 'Bright 6.7 inch OLED screen, a 50 MP triple camera and a battery that lasts all day.', ['6.7" OLED 120 Hz', '50 MP triple camera', '5000 mAh battery', '45 W fast charge']),
  P('e2', 'Nova A5 Smartphone 128 GB', 'phone', 64999, 0, 40, 4.4, 'Everyday phone with a big screen, dual SIM and a long lasting battery.', ['6.5" HD+ screen', '48 MP camera', 'Dual SIM', '5000 mAh battery']),
  P('e3', 'Volt Book 14 Laptop, Core i5, 16 GB', 'laptop', 239999, 259999, 12, 4.6, 'Thin and light 14 inch laptop for study and office work, with a fast SSD and backlit keyboard.', ['14" full HD IPS', '16 GB RAM', '512 GB SSD', 'Backlit keyboard']),
  P('e4', 'Volt Pro 16 Gaming Laptop', 'laptop', 449999, 0, 5, 4.8, 'Powerful 16 inch gaming laptop with a dedicated graphics card and a 165 Hz screen.', ['16" 165 Hz screen', 'RTX class graphics', '1 TB SSD', 'RGB keyboard']),
  P('e5', 'Lumi 55" 4K Smart TV', 'tv', 159999, 184999, 9, 4.5, '55 inch 4K HDR smart TV with built-in apps, voice remote and slim bezels.', ['55" 4K HDR', 'Smart apps built in', 'Voice remote', 'Dolby audio']),
  P('e6', 'Lumi 32" HD LED TV', 'tv', 42999, 0, 20, 4.2, 'Compact 32 inch TV for bedrooms and kitchens, with HDMI and USB playback.', ['32" HD LED', '2 × HDMI', 'USB media', 'Wall mount ready']),
  P('e7', 'Aria Noise Cancelling Headphones', 'headphones', 34999, 42999, 30, 4.6, 'Over-ear wireless headphones with active noise cancelling and 40 hours of play.', ['Active noise cancel', '40 h battery', 'Bluetooth 5.3', 'Fold flat']),
  P('e8', 'Pulse Fit Smartwatch', 'smartwatch', 18999, 22999, 45, 4.3, 'Tracks steps, heart rate and sleep, and shows calls and messages on your wrist.', ['1.9" AMOLED', 'Heart rate + SpO2', '7 day battery', 'Water resistant']),
  P('e9', 'Nova Tab 11 Tablet', 'tablet', 89999, 0, 14, 4.5, '11 inch tablet for movies, classes and drawing, with a pen included.', ['11" 2K screen', 'Pen included', '8000 mAh', 'Quad speakers']),
  P('e10', 'PlayCore Game Console + 2 Pads', 'console', 129999, 144999, 7, 4.8, 'Home game console with 1 TB storage and two wireless controllers in the box.', ['4K gaming', '1 TB storage', '2 wireless pads', 'Online play']),
  P('m1', 'Edge Pro Beard Trimmer', 'trimmer', 7499, 8999, 35, 4.4, 'Cordless trimmer with 20 length settings and a washable head.', ['20 length settings', 'Cordless, 90 min', 'Washable head', 'USB-C charge']),
  P('m2', 'Oud Noir Eau de Parfum 100 ml', 'cologne', 12999, 0, 22, 4.7, 'Warm woody scent with oud and amber that lasts through the day.', ['100 ml', 'Oud + amber', 'Long lasting', 'Gift box']),
  P('m3', 'Atlas Classic Steel Watch', 'menwatch', 24999, 29999, 10, 4.6, 'Analog watch with a steel case, sapphire style glass and a brown leather strap.', ['42 mm steel case', 'Leather strap', '50 m water resist', '2 year warranty']),
  P('m4', 'Atlas Leather Wallet', 'wallet', 3999, 0, 60, 4.3, 'Slim bifold wallet in genuine leather with RFID blocking.', ['Genuine leather', 'RFID blocking', '8 card slots', 'Slim bifold']),
  P('w1', 'Velvet Matte Lipstick, Ruby', 'lipstick', 2499, 2999, 80, 4.5, 'Rich matte colour that stays put for hours without drying your lips.', ['Matte finish', '12 h wear', 'With vitamin E', 'Cruelty free']),
  P('w2', 'Glow Vitamin C Serum 30 ml', 'skincare', 3999, 0, 55, 4.6, 'Light serum with vitamin C and hyaluronic acid for brighter, smoother skin.', ['Vitamin C 15%', 'Hyaluronic acid', 'For all skin types', '30 ml']),
  P('w3', 'Bloom Eau de Parfum 50 ml', 'perfume', 9999, 11999, 18, 4.7, 'Fresh floral perfume with rose, jasmine and a soft musk base.', ['50 ml', 'Rose + jasmine', 'Long lasting', 'Gift ready']),
  P('w4', 'Silk Air Ionic Hair Dryer', 'hairdryer', 11999, 13999, 16, 4.4, '2200 W hair dryer with ionic care, 3 heat settings and a cool shot button.', ['2200 W', 'Ionic care', '3 heat settings', 'Cool shot']),
  P('k1', 'Turbo RC Racing Car', 'rccar', 6999, 7999, 28, 4.5, 'Fast remote control car with rechargeable battery and rubber tyres for indoor and outdoor play. Ages 6+.', ['2.4 GHz remote', 'Rechargeable', 'Up to 20 km/h', 'Ages 6+']),
  P('k2', 'BrickWorld Building Set, 500 pcs', 'blocks', 5499, 0, 34, 4.8, 'Colourful building bricks to make houses, cars and more. Ages 4+.', ['500 pieces', 'Idea booklet', 'Safe plastic', 'Ages 4+']),
  P('k3', 'Cuddles Teddy Bear, 40 cm', 'teddy', 2999, 3499, 50, 4.9, 'Super soft teddy bear, machine washable and safe for all ages.', ['40 cm tall', 'Super soft', 'Machine washable', 'All ages']),
  P('k4', 'Explorer Kids School Bag', 'schoolbag', 4499, 0, 42, 4.4, 'Light school bag with padded straps, a lunch pocket and a water bottle holder.', ['Padded straps', 'Lunch pocket', 'Bottle holder', 'Water resistant']),
];

// showAC: air conditioners stay in the database but are hidden from shoppers while this is false
// Seed version 3: real products from Jarir (jarir.com) and eXtra (extra.com), at the SAR prices
// their sites showed on 22 Dec 2026. Names and prices are theirs; descriptions, stock and pictures are ours.
export const SEED_V3 = [
  // Electronics (Jarir)
  P('e1', 'Apple iPhone 17 Pro 256 GB, Deep Blue', 'phone', 4499, 5199, 12, 5.0, 'Apple A19 Pro chip, 5G and a pro camera system in a 256 GB model. Price from Jarir.', ['256 GB', 'Apple A19 Pro', '5G', 'Source: Jarir']),
  P('e2', 'Apple iPhone 17 256 GB, Black', 'phone', 4299, 0, 20, 4.8, 'The standard iPhone 17 with the A19 chip, 5G and 256 GB of storage. Price from Jarir.', ['256 GB', 'Apple A19', '5G', 'Source: Jarir']),
  P('e3', 'Samsung Galaxy S26 Ultra 256 GB, Sky Blue', 'phone', 4449, 5899, 10, 4.8, 'Samsung flagship with 12 GB RAM, a big screen and the S Pen. Price from Jarir.', ['256 GB', '12 GB RAM', 'S Pen', 'Source: Jarir']),
  P('e4', 'Samsung Galaxy S25 FE 256 GB', 'phone', 2299, 2849, 25, 4.6, 'Fan Edition Galaxy with flagship features at a lower price. Price from Jarir.', ['256 GB', '5G', 'Triple camera', 'Source: Jarir']),
  P('e5', 'Apple MacBook Pro 14.2" M6, 16 GB, 1 TB', 'laptop', 9499, 0, 4, 4.9, '14 inch MacBook Pro with the M6 chip, 16 GB memory and a 1 TB SSD. Price from Jarir.', ['Apple M6', '16 GB RAM', '1 TB SSD', 'Source: Jarir']),
  P('e6', 'HP Laptop 15.6", Intel Core 5, 16 GB, 512 GB', 'laptop', 2699, 4299, 9, 4.5, 'Everyday 15.6 inch laptop for study and office work. Price from Jarir.', ['Intel Core 5', '16 GB RAM', '512 GB SSD', 'Source: Jarir']),
  P('e7', 'TCL 75" 4K QLED TV P7L', 'tv', 2699, 5599, 6, 4.6, 'Big 75 inch 4K QLED smart TV for the living room. Price from Jarir.', ['75" 4K QLED', 'Smart TV', 'HDR', 'Source: Jarir']),
  P('e8', 'Xiaomi 65" 4K QLED TV A Pro 2026', 'tv', 1899, 3999, 8, 4.5, '65 inch 4K QLED smart TV, 2026 model. Price from Jarir.', ['65" 4K QLED', 'Smart TV', '2026 model', 'Source: Jarir']),
  P('e9', 'Itel 32" HD QLED TV L3260N', 'tv', 499, 899, 18, 4.2, 'Compact 32 inch HD QLED TV for bedrooms and kitchens. Price from Jarir.', ['32" HD QLED', 'HDMI + USB', 'Source: Jarir']),
  P('e10', 'Apple AirPods Pro 3', 'headphones', 949, 1049, 30, 4.6, 'Earbuds with active noise cancelling and a MagSafe charging case. Price from Jarir.', ['Noise cancelling', 'MagSafe case', 'USB-C', 'Source: Jarir']),
  P('e11', 'Apple AirPods Max 2, Orange', 'headphones', 2299, 0, 7, 5.0, 'Over-ear headphones with active noise cancelling and USB-C charging. Price from Jarir.', ['Over-ear', 'Noise cancelling', 'USB-C', 'Source: Jarir']),
  P('e12', 'Apple Watch Series 11 46 mm GPS + Cellular', 'smartwatch', 1899, 2199, 10, 4.8, 'Apple Watch with GPS and cellular, 46 mm case. Price from Jarir.', ['46 mm', 'GPS + Cellular', 'Source: Jarir']),
  P('e13', 'HUAWEI WATCH FIT 4', 'smartwatch', 399, 579, 35, 4.5, 'Slim fitness smartwatch with health and workout tracking. Price from Jarir.', ['Fitness tracking', 'Long battery', 'Source: Jarir']),
  P('e14', 'Apple iPad Air 11" M4 128 GB', 'tablet', 3099, 3499, 11, 4.8, '11 inch iPad Air with the M4 chip and 128 GB storage. Price from Jarir.', ['11"', 'Apple M4', '128 GB', 'Source: Jarir']),
  P('e15', 'Lenovo Tab Plus 256 GB', 'tablet', 999, 1299, 14, 4.4, 'Tablet with 256 GB storage and big speakers for movies. Price from Jarir.', ['256 GB', 'Source: Jarir']),
  P('e16', 'Sony PlayStation 5 Slim 1 TB + DualSense', 'console', 3049, 0, 6, 5.0, 'PS5 Slim Blu-ray edition, 1 TB, with an extra DualSense controller. Price from Jarir.', ['1 TB', 'Blu-ray', '2 controllers', 'Source: Jarir']),
  P('e17', 'Sony PlayStation 5 Slim Digital 825 GB', 'console', 2529, 0, 9, 5.0, 'PS5 Slim digital edition with an 825 GB SSD. Price from Jarir.', ['825 GB SSD', 'Digital edition', 'Source: Jarir']),
  // Men (eXtra, Galaxy Watch from Jarir)
  P('m1', 'Philips Series 1000 Multigroom Beard Trimmer', 'trimmer', 95, 109, 40, 4.3, 'All-in-one trimmer for beard, hair and face. Price from eXtra.', ['Multigroom', 'Source: eXtra']),
  P('m2', 'Philips 3000 Beard Trimmer, Self-Sharpening', 'trimmer', 145, 165, 30, 4.4, 'Beard trimmer with self-sharpening, skin-friendly blades. Price from eXtra.', ['Self-sharpening blades', 'Source: eXtra']),
  P('m3', 'Philips OneBlade Shaver, Wet & Dry', 'trimmer', 170, 199, 35, 4.2, 'Rechargeable OneBlade to trim, edge and shave, wet or dry. Price from eXtra.', ['Wet & dry', 'Rechargeable', 'Source: eXtra']),
  P('m4', 'Philips Shaver 3000 Series, Wet & Dry', 'trimmer', 369, 429, 15, 4.2, 'Electric shaver with the Power Cut blade system. Price from eXtra.', ['Wet & dry', 'Power Cut blades', 'Source: eXtra']),
  P('m5', 'Wahl Aqua Blade 9899L Beard Trimmer, 12 pcs', 'trimmer', 399, 479, 12, 4.5, 'Rechargeable wet and dry trimmer kit with 12 pieces. Price from eXtra.', ['12 pieces', 'Wet & dry', 'Source: eXtra']),
  P('m6', 'Samsung Galaxy Watch8 Classic 46 mm', 'menwatch', 999, 1949, 10, 4.7, 'Classic-style smartwatch with a rotating bezel. Price from Jarir.', ['46 mm', 'Rotating bezel', 'Source: Jarir']),
  // Women & Beauty (eXtra)
  P('w1', 'Philips Pro Hair Dryer 2200 W, Ionic', 'hairdryer', 269, 299, 20, 4.7, '2200 W dryer with 2x ionic care and 2 attachments. Price from eXtra.', ['2200 W', 'Ionic care', '2 attachments', 'Source: eXtra']),
  P('w2', 'Braun HD4.2 Super Ionic Hair Dryer', 'hairdryer', 359, 0, 14, 4.5, '2100 W ionic dryer with diffuser and nozzle. Price from eXtra.', ['2100 W', 'Diffuser + nozzle', 'Source: eXtra']),
  P('w3', 'Philips Hair Straightener, 2 Temp Settings', 'hairdryer', 125, 135, 25, 4.6, 'Ceramic plates, 28 x 100 mm, with 2 heat settings. Price from eXtra.', ['2 temperatures', 'Ceramic plates', 'Source: eXtra']),
  P('w4', 'Panasonic 2-in-1 Straightener & Curler, Pink', 'hairdryer', 149, 209, 18, 4.4, 'One tool to straighten or curl. Price from eXtra.', ['2-in-1', 'Straighten + curl', 'Source: eXtra']),
  P('w5', 'Braun Silk-Epil 3 with Bikini Trimmer', 'skincare', 199, 299, 16, 4.4, 'Epilator with a bikini trimmer for smooth skin. Price from eXtra.', ['Epilator', 'Bikini trimmer', 'Source: eXtra']),
  P('w6', 'Braun Silk-Epil 5 Epilator, 4 Accessories', 'skincare', 649, 0, 8, 4.6, 'Epilator with 4 accessories for legs and body. Price from eXtra.', ['Epilator', '4 accessories', 'Source: eXtra']),
  // Kids (Jarir)
  P('k1', 'LEGO Technic Ford Bronco SUV', 'blocks', 269, 0, 10, 4.8, 'Build a detailed Ford Bronco off-roader. Ages 9+. Price from Jarir.', ['Ages 9+', 'LEGO Technic', 'Source: Jarir']),
  P('k2', 'LEGO Speed Champions Mercedes-AMG F1 W15', 'blocks', 109, 0, 22, 4.8, 'Build the Mercedes F1 race car. Ages 10+. Price from Jarir.', ['Ages 10+', 'Speed Champions', 'Source: Jarir']),
  P('k3', 'LEGO Minecraft The Skeleton', 'blocks', 199, 0, 14, 4.7, 'Buildable Minecraft skeleton figure. Ages 10+. Price from Jarir.', ['Ages 10+', 'LEGO Minecraft', 'Source: Jarir']),
  P('k4', 'LEGO Creator Space Shuttle', 'blocks', 39, 0, 40, 5.0, 'Small space shuttle set, a great first LEGO. Ages 6+. Price from Jarir.', ['Ages 6+', 'LEGO Creator', 'Source: Jarir']),
  P('k5', 'Marvel Spider-Man 5-in-1 Trolley School Bag Set', 'schoolbag', 79, 0, 30, 5.0, 'Spider-Man trolley bag with matching accessories. Price from Jarir.', ['5-in-1 set', 'Trolley', 'Source: Jarir']),
  P('k6', 'American Tourister School Backpack 18"', 'schoolbag', 85, 111, 24, 4.5, 'Unisex school backpack that fits a 16 inch laptop. Price from Jarir.', ['18"', 'Fits 16" laptop', 'Source: Jarir']),
  P('k7', 'Adidas Classic Backpack, Pink', 'schoolbag', 79, 99, 26, 5.0, 'Classic Adidas backpack in lucid pink. Price from Jarir.', ['Classic backpack', 'Source: Jarir']),
];

// Seed versions 4 and 5: official product photos from each brand's own website (not from Jarir or eXtra).
// [photo link, page it came from]. Check the brand's usage terms before the store goes live.
export const PHOTOS = {
  e2: ['https://www.apple.com/v/iphone-17/k/images/meta/iphone-17_overview__cg0rlzmbhl7m_og.png', 'https://www.apple.com/iphone-17/'],
  e3: ['https://images.samsung.com/sa_en/smartphones/galaxy-s26-ultra/images/galaxy-s26-ultra-share-image.jpg', 'https://www.samsung.com/sa_en/smartphones/galaxy-s26-ultra/'],
  e5: ['https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/mac-macbook-pro-size-select-202610-14inch?wid=1200&hei=630&fmt=jpeg&qlt=95&.v=1791280435434', 'https://www.apple.com/shop/buy-mac/macbook-pro/14-inch-m6'],
  e10: ['https://www.apple.com/v/airpods-pro/t/images/meta/og__c0ceegchesom_overview.png', 'https://www.apple.com/airpods-pro/'],
  e11: ['https://www.apple.com/v/airpods-max/l/images/meta/airpods-max_overview__c2mz40a3bugm_og.png', 'https://www.apple.com/airpods-max/'],
  e14: ['https://www.apple.com/v/ipad-air/ah/images/meta/ipad-air_overview__bc2fd15uec0y_og.png', 'https://www.apple.com/ipad-air/'],
  k1: ['https://www.lego.com/cdn/cs/set/assets/bltbb52bac713429615/42213_Prod.png?fit=bounds&format=jpg&quality=80&width=1500&height=1500&dpr=1', 'https://www.lego.com/en-sa/product/ford-bronco-suv-42213'],
  e1: ['https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/iphone-17-pro-17-pro-max-hero.png', 'https://support.apple.com/en-us/125090'],
  e4: ['https://images.samsung.com/is/image/samsung/p6pim/sa_en/sm-s731bzkumea/gallery/sa-en-galaxy-s25-fe-sm-s731-sm-s731bzkumea-thumb-550416559?scl=1&fmt=png-alpha', 'https://www.samsung.com/sa_en/smartphones/galaxy-s/galaxy-s25-fe-jetblack-128gb-sm-s731bzkumea/'],
  e6: ['https://hp.widen.net/content/te19tiu74a/png/te19tiu74a.png?w=1000&h=800', 'https://www.hp.com/bd-en/products/laptops/product-details/2104494559'],
  e7: ['https://aws-obg-image-lb-1.tcl.com/content/dam/brandsite/product/tv/p/p7l/id/1.png', 'https://www.tcl.com/sa/en/tvs/p7l'],
  e8: ['https://i02.appmifile.com/103_operatorx_operatorx_opx/30/06/2025/bb3edbafbce72917285477b14de25b0d.png', 'https://www.mi.com/global/product/xiaomi-tv-a-pro-65-2026/'],
  e9: ['https://www.itel-life.com/fileadmin/assets/img/plp/L4360N/En-PC-Image/1%401x.png', 'https://www.itel-life.com/products/home-appliances/tv/l4360n-l3260n'],
  e12: ['https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/apple-watch-series-11-hero.png', 'https://support.apple.com/en-us/125093'],
  e13: ['https://consumer.huawei.com/dam/content/dam/huawei-cbg-site/common/mkt/pdp/wearables/watch-fit4/list-black.png', 'https://consumer.huawei.com/sa-en/wearables/watch-fit4/'],
  e15: ['https://p1-ofp.static.pub//fes/cms/2024/11/26/mv6ezwdxogozljfcwaa4wwj6d7u1u4616323.png?width=1000&height=1000', 'https://www.lenovo.com/gb/en/p/tablets/android-tablets/lenovo-tab-series/lenovo-tab-plus/len103l0024'],
  e16: ['https://gmedia.playstation.com/is/image/SIEPDC/PS5Console-CFI2100-06-1x1-01-09apr26$en?$1200px$', 'https://www.playstation.com/en-gb/consoles/ps5/shop-all/'],
  e17: ['https://gmedia.playstation.com/is/image/SIEPDC/PlayStation5-Digital-CFI2100-06-1x1-01-09apr26$en?$1200px$', 'https://www.playstation.com/en-gb/ps5/playstation-digital-edition-console-model-group-slim/'],
  m1: ['https://images.philips.com/is/image/philipsconsumer/73bc7450f3f747839a72ae78009aeaaf?wid=1000&hei=1000&fmt=jpg', 'https://www.philips.sa/en/c-p/MG1100_16'],
  m2: ['https://images.philips.com/is/image/philipsconsumer/c83d94e57f8a44f58ad2b2970121ca79?wid=1000&hei=1000&fmt=jpg', 'https://www.philips.sa/en/c-p/BT3617_15'],
  m3: ['https://images.philips.com/is/image/philipsconsumer/abdf0bf78eae43fc9a80af3200bde3e1?wid=1000&hei=1000&fmt=jpg', 'https://www.philips.sa/en/c-p/QP2724_20'],
  m4: ['https://images.philips.com/is/image/philipsconsumer/5c5e220924c7455682bab02200e91c87?wid=1000&hei=1000&fmt=jpg', 'https://www.philips.sa/en/c-p/S3144_00'],
  m5: ['https://www.wahl.co.uk/app/uploads/2018/08/9899-800-Annotated-Product-JPG-Low.jpg', 'https://www.wahl.co.uk/product/aqua-blade-wet-dry-stubble-beard-trimmer/'],
  m6: ['https://images.samsung.com/is/image/samsung/p6pim/sa_en/f2507/gallery/sa-en-galaxy-watch8-classic-l500-sm-l500nzkamea-thumb-547651864?scl=1&fmt=png-alpha', 'https://www.samsung.com/sa_en/watches/galaxy-watch/galaxy-watch8-classic-46mm-black-bluetooth-sm-l500nzkamea/'],
  w1: ['https://images.philips.com/is/image/philipsconsumer/0b7a6dc73c764098bbe2ae7d014c12b9?wid=1000&hei=1000&fmt=jpg', 'https://www.philips.sa/en/c-p/BHD274_03'],
  w2: ['https://a.storyblok.com/f/288783742311910/1280x1706/f35fee123c/braun_dryer_hd4-2_witb_dryer.png', 'https://www.braunhaircare.com/hairdryers/hd-4-2'],
  w3: ['https://images.philips.com/is/image/philipsconsumer/5007d187181845e19369ae78009a81d0?wid=1000&hei=1000&fmt=jpg', 'https://www.philips.sa/en/c-p/BHS375_03'],
  w4: ['https://www.panasonic.com/content/dam/panasonic/ae/en/pim/dam/EH/EH-HV3/EH-HV31-P422/ast-2579612.png', 'https://www.panasonic.com/ae/consumer/beauty-personal-health-care/womens-beauty/hair-straighteners/eh-hv31-p.html'],
  w5: ['https://images.ctfassets.net/gcgzki6tw7kd/3zxJVGf2zn7LZFXBJxSp4Y/a479d9949b133bf789ccc32fefef54d4/pdp-fehr-silk-epil-3-3-202-hero-image-ch3.jpg?w=1000', 'https://ae.braun.com/en-ae/female-hair-removal/epilators/silk-epil-3'],
  w6: ['https://images.ctfassets.net/gcgzki6tw7kd/2otMICvaMc7UPpi6alm74R/32ff78caceefecd1c87ca7057f9e9a0f/pdp-fehr-silk-epil-5-5-230-hero-image-ch3.jpg?w=1000', 'https://ae.braun.com/en-ae/female-hair-removal/epilators/silk-epil-5/silk-epil-5-5-230'],
  k2: ['https://www.lego.com/cdn/cs/set/assets/blt495e05f3e8b60dbf/77244_Prod_en-gb.png?fit=bounds&format=jpg&quality=80&width=1500&height=1500&dpr=1', 'https://www.lego.com/en-us/product/mercedes-amg-f1-w15-race-car-77244'],
  k3: ['https://www.lego.com/cdn/cs/set/assets/blt54fad9947756906f/blt7056ccc1d0e380db-21594_Prod.png?fit=bounds&format=jpg&quality=80&width=1500&height=1500&dpr=1', 'https://www.lego.com/en-sa/product/the-skeleton-21594'],
  k4: ['https://www.lego.com/cdn/cs/set/assets/blt35eb893e7b4c6280/31134.png?fit=bounds&format=jpg&quality=80&width=1500&height=1500&dpr=1', 'https://www.lego.com/en-us/product/space-shuttle-31134'],
  k6: ['https://cdn.shopify.com/s/files/1/0707/5571/3272/files/0A5A2163.jpg?v=1751791110&width=1000', 'https://americantourister.com.sa/products/new-bounce-backpack-01-black-copy'],
  k7: ['https://assets.adidas.com/images/w_1000,f_auto,q_auto/f63bd1ccc4f849cabab65a11a0b1afc4_9366/Classic_3_Bar_Logo_Backpack_Pink_KQ6743_01_00_standard.jpg', 'https://www.adidas.co.uk/classic-3-bar-logo-backpack/KQ6743.html'],
};
for (const p of SEED_V3) if (PHOTOS[p.id]) p.image = PHOTOS[p.id][0];

export const DEFAULT_SETTINGS = { name: 'CoolNest', currency: 'SAR', phone: '+00 000 000 000', freeShipOver: 500, shipping: 25, showAC: false, bank: '' };

export function seedOrders() {
  const names = ['Ali Raza', 'Sara Khan', 'Usman Tariq', 'Hina Malik', 'Bilal Ahmed', 'Ayesha Noor'];
  const statuses = ['Delivered', 'Delivered', 'Shipped', 'Processing', 'Pending', 'Delivered'];
  const now = Date.now();
  return names.map((n, i) => {
    const p = SEED_V3[(i * 5) % SEED_V3.length];
    const qty = 1 + (i % 2);
    return {
      id: 'ORD-' + (1001 + i), date: now - (i * 1.3 + 0.2) * 86400000, status: statuses[i],
      customer: { name: n, phone: '050 000 000' + i, city: ['Riyadh', 'Jeddah', 'Dammam'][i % 3], address: 'House ' + (10 + i) + ', Street ' + (i + 2) },
      payment: i % 2 ? 'Bank transfer' : 'Cash on delivery',
      items: [{ id: p.id, name: p.name, price: p.price, qty }], shipping: 0, total: p.price * qty,
    };
  });
}

export const AC_TYPES = ['split', 'floor', 'window', 'cassette', 'portable'];
export const TYPES = [...AC_TYPES, 'phone', 'laptop', 'tv', 'headphones', 'smartwatch', 'tablet', 'console', 'trimmer', 'cologne', 'menwatch', 'wallet', 'lipstick', 'skincare', 'perfume', 'hairdryer', 'rccar', 'blocks', 'teddy', 'schoolbag'];
export const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
