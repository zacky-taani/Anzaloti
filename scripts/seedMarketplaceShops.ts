import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SeedProduct = {
  nameEn: string;
  nameSo: string;
  slug: string;
  categorySlug: string;
  price: number;
  image: string;
  sku: string;
  descriptionEn: string;
  descriptionSo: string;
};

type SeedShop = {
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  name: string;
  slug: string;
  description: string;
  plan: string;
  branchName: string;
  branchCode: string;
  address: string;
  city: string;
  district: string;
  gpsLat: number;
  gpsLng: number;
  products: SeedProduct[];
};

const shops: SeedShop[] = [
  {
    ownerName: "Faadumo Maxamed",
    ownerEmail: "vendor.dalsan@anzaloti.local",
    ownerPhone: "+252615220101",
    name: "Dalsan Organic Groceries",
    slug: "dalsan-organic",
    description: "Camel milk, farm dairy, and organic produce from the Afgooye belt.",
    plan: "Premium",
    branchName: "Dalsan Farm Shop",
    branchCode: "DALSAN-BR01",
    address: "Afgooye Road, Afgooye",
    city: "Afgooye",
    district: "Afgooye",
    gpsLat: 2.1381,
    gpsLng: 45.1212,
    products: [
      {
        nameEn: "Somali Camel Milk 1L",
        nameSo: "Caano Geel 1L",
        slug: "somali-camel-milk-1l",
        categorySlug: "dairy",
        price: 4.5,
        image: "/products/trending/camel-milk.jpg",
        sku: "DAL-MILK-001",
        descriptionEn: "Fresh camel milk bottled for same-day delivery.",
        descriptionSo: "Caano geel cusub oo loo diyaariyay gaarsiin isla maalinta.",
      },
      {
        nameEn: "Farm Fresh Cow Milk",
        nameSo: "Caano Lo'aad Cusub",
        slug: "farm-fresh-cow-milk",
        categorySlug: "dairy",
        price: 2.2,
        image: "/categories/cat-dairy.jpg",
        sku: "DAL-MILK-002",
        descriptionEn: "Pasteurized cow milk from local dairy farms.",
        descriptionSo: "Caano lo'aad oo laga keenay beeraha maxalliga ah.",
      },
      {
        nameEn: "Organic Papaya Box",
        nameSo: "Sanduuq Babaay Dabiici ah",
        slug: "organic-papaya-box",
        categorySlug: "fresh-fruits",
        price: 3.8,
        image: "/products/trending/papaya.jpg",
        sku: "DAL-FRUIT-001",
        descriptionEn: "Ripe papaya packed for household orders.",
        descriptionSo: "Babaay bisil oo loogu talagalay dalabka guriga.",
      },
    ],
  },
  {
    ownerName: "Hodan Wholesale Desk",
    ownerEmail: "vendor.hodan@anzaloti.local",
    ownerPhone: "+252615220102",
    name: "Hodan Wholesale Mart",
    slug: "hodan-wholesale",
    description: "Rice, flour, oil, and pantry staples for homes and small shops.",
    plan: "Standard",
    branchName: "Hodan Wholesale Branch",
    branchCode: "HODAN-BR01",
    address: "Taleex Street, Hodan",
    city: "Mogadishu",
    district: "Hodan",
    gpsLat: 2.0371,
    gpsLng: 45.3188,
    products: [
      {
        nameEn: "Premium Rice 25kg",
        nameSo: "Bariis Tayo Sare 25kg",
        slug: "premium-rice-25kg",
        categorySlug: "groceries-produce",
        price: 28,
        image: "/shops/shop-hodan.jpg",
        sku: "HOD-RICE-001",
        descriptionEn: "Wholesale bag of rice for families and retailers.",
        descriptionSo: "Jawaan bariis ah oo qoysaska iyo dukaamada loogu talagalay.",
      },
      {
        nameEn: "Cooking Oil 5L",
        nameSo: "Saliid Karinta 5L",
        slug: "cooking-oil-5l",
        categorySlug: "groceries-produce",
        price: 11.5,
        image: "/categories/cat-home-kitchen.jpg",
        sku: "HOD-OIL-001",
        descriptionEn: "Five litre cooking oil for daily kitchen use.",
        descriptionSo: "Saliid karin oo 5 litir ah.",
      },
      {
        nameEn: "Wheat Flour 10kg",
        nameSo: "Bur 10kg",
        slug: "wheat-flour-10kg",
        categorySlug: "groceries-produce",
        price: 9.75,
        image: "/categories/cat-bakery.jpg",
        sku: "HOD-FLOUR-001",
        descriptionEn: "Fine wheat flour for bread and home baking.",
        descriptionSo: "Bur qamadi ah oo rooti iyo dubista guriga loogu talagalay.",
      },
    ],
  },
  {
    ownerName: "Wadajir Produce Desk",
    ownerEmail: "vendor.wadajir@anzaloti.local",
    ownerPhone: "+252615220103",
    name: "Wadajir Fruits & Greens",
    slug: "wadajir-fruits",
    description: "Fresh bananas, apples, mangoes, and market vegetables from Wadajir.",
    plan: "Standard",
    branchName: "Wadajir Market Stall",
    branchCode: "WADAJIR-BR01",
    address: "Airport Road, Wadajir",
    city: "Mogadishu",
    district: "Wadajir",
    gpsLat: 2.0284,
    gpsLng: 45.3041,
    products: [
      {
        nameEn: "Somali Banana Bunch",
        nameSo: "Xidhmo Muus Soomaali",
        slug: "somali-banana-bunch",
        categorySlug: "fresh-fruits",
        price: 2.5,
        image: "/products/trending/bananas.jpg",
        sku: "WAD-BANANA-001",
        descriptionEn: "Fresh Somali bananas sold by the bunch.",
        descriptionSo: "Muus Soomaali cusub oo xidhmo ahaan loo iibiyo.",
      },
      {
        nameEn: "Red Apple Box",
        nameSo: "Sanduuq Tufaax Cas",
        slug: "red-apple-box-wadajir",
        categorySlug: "fresh-fruits",
        price: 5.5,
        image: "/products/trending/red-apples.jpg",
        sku: "WAD-APPLE-001",
        descriptionEn: "Selected red apples packed for home delivery.",
        descriptionSo: "Tufaax cas oo la doortay oo guriga loo keeno.",
      },
      {
        nameEn: "Mixed Fruit Basket",
        nameSo: "Dambiil Miro Isku Jira",
        slug: "mixed-fruit-basket",
        categorySlug: "fresh-fruits",
        price: 8.9,
        image: "/categories/cat-fruits.jpg",
        sku: "WAD-FRUIT-001",
        descriptionEn: "Seasonal fruit basket with bananas, papaya, and mango.",
        descriptionSo: "Dambiil miro xilliyeed ah oo muus, babaay, iyo mango leh.",
      },
    ],
  },
  {
    ownerName: "Liido Market Desk",
    ownerEmail: "vendor.liido@anzaloti.local",
    ownerPhone: "+252615220104",
    name: "Liido Marine Superstore",
    slug: "liido-marine-market",
    description: "Fresh meat, poultry, and grocery staples from Liido beach road.",
    plan: "Premium",
    branchName: "Liido Main Store",
    branchCode: "LIIDO-BR01",
    address: "Liido Beach Boulevard, Abdiaziz",
    city: "Mogadishu",
    district: "Abdiaziz",
    gpsLat: 2.0378,
    gpsLng: 45.3412,
    products: [
      {
        nameEn: "Fresh Beef Cuts 1kg",
        nameSo: "Hilib Lo'aad 1kg",
        slug: "fresh-beef-cuts-1kg",
        categorySlug: "meat-poultry",
        price: 9.5,
        image: "/categories/cat-meat.jpg",
        sku: "LII-BEEF-001",
        descriptionEn: "Fresh beef cuts prepared for same-day orders.",
        descriptionSo: "Hilib lo'aad cusub oo dalabka isla maalinta loo diyaariyo.",
      },
      {
        nameEn: "Chicken Portions 1kg",
        nameSo: "Digaag 1kg",
        slug: "chicken-portions-1kg",
        categorySlug: "meat-poultry",
        price: 6.8,
        image: "/categories/cat-meat.jpg",
        sku: "LII-CHICKEN-001",
        descriptionEn: "Cleaned chicken portions for family meals.",
        descriptionSo: "Digaag nadiif ah oo cuntada qoyska loogu talagalay.",
      },
      {
        nameEn: "Family Grocery Pack",
        nameSo: "Xirmo Raashin Qoys",
        slug: "family-grocery-pack",
        categorySlug: "groceries-produce",
        price: 18,
        image: "/shops/shop-liido.jpg",
        sku: "LII-GROC-001",
        descriptionEn: "Weekly grocery pack with pantry basics.",
        descriptionSo: "Xirmo raashin toddobaadle ah oo alaabta aasaasiga ah leh.",
      },
    ],
  },
  {
    ownerName: "Hargeisa Spice Desk",
    ownerEmail: "vendor.hargeisa@anzaloti.local",
    ownerPhone: "+252634220105",
    name: "Hargeisa Central Spice Souq",
    slug: "hargeisa-central-plaza",
    description: "Somali coffee, tea, cardamom, and market spices from Hargeisa.",
    plan: "Premium",
    branchName: "Hargeisa Souq Branch",
    branchCode: "HARGEISA-BR01",
    address: "26 June District, Hargeisa",
    city: "Hargeisa",
    district: "26 June",
    gpsLat: 9.5624,
    gpsLng: 44.077,
    products: [
      {
        nameEn: "Somali Spiced Tea Pack",
        nameSo: "Xirmo Shaah Xawaash leh",
        slug: "somali-spiced-tea-pack",
        categorySlug: "coffee-tea-spices",
        price: 6,
        image: "/products/trending/spiced-coffee-tea.jpg",
        sku: "HAR-TEA-001",
        descriptionEn: "Black tea blended with cardamom and Somali spices.",
        descriptionSo: "Shaah madow oo lagu daray hayl iyo xawaash Soomaali.",
      },
      {
        nameEn: "Roasted Coffee Beans 500g",
        nameSo: "Bun La Dubay 500g",
        slug: "roasted-coffee-beans-500g",
        categorySlug: "coffee-tea-spices",
        price: 7.4,
        image: "/categories/cat-spices.jpg",
        sku: "HAR-COFFEE-001",
        descriptionEn: "Freshly roasted coffee beans for home brewing.",
        descriptionSo: "Bun la dubay oo guriga lagu karsado.",
      },
      {
        nameEn: "Cardamom & Spice Mix",
        nameSo: "Hayl iyo Isku Darka Xawaashka",
        slug: "cardamom-spice-mix",
        categorySlug: "coffee-tea-spices",
        price: 4.2,
        image: "/categories/cat-spices.jpg",
        sku: "HAR-SPICE-001",
        descriptionEn: "Cardamom, cinnamon, and clove mix for tea and cooking.",
        descriptionSo: "Hayl, qorfe, iyo dhago yar oo shaaha iyo karinta loogu talagalay.",
      },
    ],
  },
  {
    ownerName: "KM4 Bakery Desk",
    ownerEmail: "vendor.km4bakery@anzaloti.local",
    ownerPhone: "+252615220106",
    name: "KM4 Artisan Bakery",
    slug: "km4-artisan-bakery",
    description: "Fresh bread, sambuus, and pastries baked daily in KM4.",
    plan: "Standard",
    branchName: "KM4 Bakery Counter",
    branchCode: "KM4-BR01",
    address: "KM4 Junction, Hodan",
    city: "Mogadishu",
    district: "Hodan",
    gpsLat: 2.0415,
    gpsLng: 45.318,
    products: [
      {
        nameEn: "Fresh Sourdough Loaf",
        nameSo: "Rooti Cusub",
        slug: "fresh-sourdough-loaf",
        categorySlug: "bakery",
        price: 2.8,
        image: "/shops/shop-vienna.jpg",
        sku: "KM4-BREAD-001",
        descriptionEn: "Daily baked loaf for breakfast and family meals.",
        descriptionSo: "Rooti maalin kasta la dubo oo quraacda loogu talagalay.",
      },
      {
        nameEn: "Sambuus Box of 6",
        nameSo: "Sanduuq Sambuus 6 xabo",
        slug: "sambuus-box-of-6",
        categorySlug: "bakery",
        price: 3.6,
        image: "/categories/cat-bakery.jpg",
        sku: "KM4-SAMB-001",
        descriptionEn: "Six freshly fried sambuus packed for takeaway.",
        descriptionSo: "Lix sambuus oo hadda la shiilay.",
      },
      {
        nameEn: "Butter Croissant Pack",
        nameSo: "Xirmo Croissant",
        slug: "butter-croissant-pack",
        categorySlug: "bakery",
        price: 4.1,
        image: "/categories/cat-bakery.jpg",
        sku: "KM4-CROIS-001",
        descriptionEn: "Four butter croissants baked the same morning.",
        descriptionSo: "Afar croissant oo subaxdii la dubay.",
      },
    ],
  },
  {
    ownerName: "Hodan Electronics Desk",
    ownerEmail: "vendor.electronics@anzaloti.local",
    ownerPhone: "+252615220201",
    name: "Hodan Electronics Hub",
    slug: "hodan-electronics-hub",
    description: "Smartphones, laptops, TVs, headphones, and chargers from Hodan.",
    plan: "Premium",
    branchName: "Hodan Electronics Branch",
    branchCode: "ELEC-BR01",
    address: "Makka Al-Mukarama Road, Hodan",
    city: "Mogadishu",
    district: "Hodan",
    gpsLat: 2.0402,
    gpsLng: 45.3294,
    products: [
      {
        nameEn: "Android Smartphone 128GB",
        nameSo: "Taleefan Android 128GB",
        slug: "android-smartphone-128gb",
        categorySlug: "electronics-mobile",
        price: 249,
        image: "/products/smartphone.jpg",
        sku: "ELC-PHONE-001",
        descriptionEn: "Unlocked smartphone with a bright display and all-day battery.",
        descriptionSo: "Taleefan furan oo shaashad cad iyo batteri maalinta oo dhan leh.",
      },
      {
        nameEn: "Everyday Laptop 15 inch",
        nameSo: "Laptop 15 inch",
        slug: "everyday-laptop-15",
        categorySlug: "electronics-mobile",
        price: 689,
        image: "/products/laptop.jpg",
        sku: "ELC-LAPTOP-001",
        descriptionEn: "Lightweight laptop for work, study, and everyday browsing.",
        descriptionSo: "Laptop fudud oo shaqo, waxbarasho, iyo isticmaal maalinle ah.",
      },
      {
        nameEn: "Smart LED TV 43 inch",
        nameSo: "TV Smart 43 inch",
        slug: "smart-led-tv-43",
        categorySlug: "electronics-mobile",
        price: 329,
        image: "/products/smart-tv.jpg",
        sku: "ELC-TV-001",
        descriptionEn: "Full HD smart TV for streaming and home entertainment.",
        descriptionSo: "TV smart Full HD ah oo daawashada guriga loogu talagalay.",
      },
      {
        nameEn: "Wireless Headphones",
        nameSo: "Sameecado Wireless",
        slug: "wireless-headphones-hub",
        categorySlug: "electronics-mobile",
        price: 39.99,
        image: "/products/wireless-headphones.jpg",
        sku: "ELC-AUDIO-001",
        descriptionEn: "Over-ear wireless headphones with clear sound.",
        descriptionSo: "Sameecado wireless ah oo cod cad leh.",
      },
      {
        nameEn: "USB-C Fast Charger",
        nameSo: "Charger USB-C Degdeg ah",
        slug: "usb-c-fast-charger-hub",
        categorySlug: "electronics-mobile",
        price: 14.99,
        image: "/products/usb-c-charger.jpg",
        sku: "ELC-CHARGE-001",
        descriptionEn: "Fast USB-C charger for phones, tablets, and laptops.",
        descriptionSo: "Charger USB-C degdeg ah oo taleefan, tablet, iyo laptop ku shaqeeya.",
      },
      {
        nameEn: "Digital Camera",
        nameSo: "Kaamiro Dijital ah",
        slug: "digital-camera-hub",
        categorySlug: "electronics-mobile",
        price: 149.99,
        image: "/products/digital-camera.jpg",
        sku: "ELC-CAM-001",
        descriptionEn: "Compact digital camera for photos and video.",
        descriptionSo: "Kaamiro yar oo sawir iyo muuqaal qaadi karta.",
      },
    ],
  },
  {
    ownerName: "Bakaara Fashion Desk",
    ownerEmail: "vendor.fashion@anzaloti.local",
    ownerPhone: "+252615220202",
    name: "Bakaara Fashion House",
    slug: "bakaara-fashion-house",
    description: "Everyday clothing, shoes, and handbags from Bakaara Market.",
    plan: "Standard",
    branchName: "Bakaara Fashion Branch",
    branchCode: "FASH-BR01",
    address: "Suuqa Bakaaraha, Hawl Wadaag",
    city: "Mogadishu",
    district: "Hawl Wadaag",
    gpsLat: 2.0461,
    gpsLng: 45.3189,
    products: [
      {
        nameEn: "Cotton Shirt and Trouser Set",
        nameSo: "Shaati iyo Surwaal Suuf ah",
        slug: "cotton-shirt-trouser-set",
        categorySlug: "fashion-clothing",
        price: 34.5,
        image: "/products/clothing-set.jpg",
        sku: "FSH-SET-001",
        descriptionEn: "Breathable cotton shirt with matching trousers.",
        descriptionSo: "Shaati suuf ah iyo surwaal is waafaqsan.",
      },
      {
        nameEn: "White Leather Sneakers",
        nameSo: "Kabo Cadaan ah",
        slug: "white-leather-sneakers",
        categorySlug: "fashion-clothing",
        price: 42,
        image: "/products/sneakers.jpg",
        sku: "FSH-SHOE-001",
        descriptionEn: "Clean everyday sneakers for work and weekends.",
        descriptionSo: "Kabo maalinle ah oo shaqo iyo fasaxba ku habboon.",
      },
      {
        nameEn: "Classic Leather Handbag",
        nameSo: "Boorsada Maqaarka",
        slug: "classic-leather-handbag-fashion",
        categorySlug: "fashion-clothing",
        price: 39.99,
        image: "/products/leather-handbag.jpg",
        sku: "FSH-BAG-001",
        descriptionEn: "Everyday leather handbag with a spacious interior.",
        descriptionSo: "Boorso maqaar ah oo maalin kasta la qaadan karo.",
      },
      {
        nameEn: "Cotton Hoodie",
        nameSo: "Funaanad Koofiyad leh",
        slug: "cotton-hoodie-fashion",
        categorySlug: "fashion-clothing",
        price: 28,
        image: "/products/wholesale/24.jpg",
        sku: "FSH-HOOD-001",
        descriptionEn: "Soft cotton hoodie for cool evenings.",
        descriptionSo: "Funaanad suuf ah oo fiidkii qabow ku habboon.",
      },
    ],
  },
  {
    ownerName: "Hodan Furniture Desk",
    ownerEmail: "vendor.furniture@anzaloti.local",
    ownerPhone: "+252615220203",
    name: "Hodan Home Furniture",
    slug: "hodan-home-furniture",
    description: "Sofas, chairs, desks, and home furniture for Mogadishu households.",
    plan: "Premium",
    branchName: "Hodan Furniture Showroom",
    branchCode: "FURN-BR01",
    address: "Taleex Street, Hodan",
    city: "Mogadishu",
    district: "Hodan",
    gpsLat: 2.0378,
    gpsLng: 45.3201,
    products: [
      {
        nameEn: "Three Seat Fabric Sofa",
        nameSo: "Fadhi Saddex Qof",
        slug: "three-seat-fabric-sofa",
        categorySlug: "home-living",
        price: 459,
        image: "/products/sofa.jpg",
        sku: "FUR-SOFA-001",
        descriptionEn: "Comfortable fabric sofa for living rooms.",
        descriptionSo: "Fadhi raaxo leh oo qolka fadhiga loogu talagalay.",
      },
      {
        nameEn: "Wooden Dining Chair",
        nameSo: "Kursi Qori ah",
        slug: "wooden-dining-chair",
        categorySlug: "home-living",
        price: 79,
        image: "/products/wholesale/17.jpg",
        sku: "FUR-CHAIR-001",
        descriptionEn: "Solid wood chair for dining and home offices.",
        descriptionSo: "Kursi qori adag ah oo cuntada iyo xafiiska guriga loogu talagalay.",
      },
      {
        nameEn: "Ergonomic Office Desk Set",
        nameSo: "Miiska Xafiiska",
        slug: "ergonomic-office-desk-set-furniture",
        categorySlug: "office-products",
        price: 189,
        image: "/products/office-desk-set.jpg",
        sku: "FUR-DESK-001",
        descriptionEn: "Desk and seating set for a productive workspace.",
        descriptionSo: "Miis iyo kursi xafiis oo shaqo raaxo leh.",
      },
      {
        nameEn: "Office Chair",
        nameSo: "Kursiga Xafiiska",
        slug: "office-chair-furniture",
        categorySlug: "office-products",
        price: 129,
        image: "/products/wholesale/16.jpg",
        sku: "FUR-OFFICE-001",
        descriptionEn: "Adjustable office chair with back support.",
        descriptionSo: "Kursi xafiis la hagaajin karo oo dhabarka taageera.",
      },
    ],
  },
  {
    ownerName: "Liido Beauty Desk",
    ownerEmail: "vendor.beauty@anzaloti.local",
    ownerPhone: "+252615220204",
    name: "Liido Beauty Studio",
    slug: "liido-beauty-studio",
    description: "Skincare sets, fragrance, and daily beauty essentials.",
    plan: "Standard",
    branchName: "Liido Beauty Branch",
    branchCode: "BEAU-BR01",
    address: "Liido Beach Road, Abdiaziz",
    city: "Mogadishu",
    district: "Abdiaziz",
    gpsLat: 2.0384,
    gpsLng: 45.342,
    products: [
      {
        nameEn: "Natural Skin Care Set",
        nameSo: "Xirmada Daryeelka Maqaarka",
        slug: "natural-skin-care-set-beauty",
        categorySlug: "beauty-fragrance",
        price: 24.99,
        image: "/products/skin-care-set.jpg",
        sku: "BEA-SKIN-001",
        descriptionEn: "Gentle daily skin care set with natural ingredients.",
        descriptionSo: "Xirmo daryeel maqaarka ah oo maalinle ah.",
      },
      {
        nameEn: "Eau de Parfum Collection",
        nameSo: "Cadarka Eau de Parfum",
        slug: "eau-de-parfum-collection-beauty",
        categorySlug: "beauty-fragrance",
        price: 32,
        image: "/products/wholesale/22.jpg",
        sku: "BEA-PERF-001",
        descriptionEn: "A small fragrance collection for daily wear.",
        descriptionSo: "Ururin cadar ah oo maalin kasta la isticmaali karo.",
      },
      {
        nameEn: "Body Lotion Set",
        nameSo: "Xirmada Kareemka Jirka",
        slug: "body-lotion-set-beauty",
        categorySlug: "beauty-fragrance",
        price: 18.5,
        image: "/products/wholesale/20.jpg",
        sku: "BEA-LOTION-001",
        descriptionEn: "Hydrating body lotion set for daily care.",
        descriptionSo: "Kareem jirka qoyaanka siiya oo maalinle ah.",
      },
    ],
  },
  {
    ownerName: "Wadajir Sports Desk",
    ownerEmail: "vendor.sports@anzaloti.local",
    ownerPhone: "+252615220205",
    name: "Wadajir Sports House",
    slug: "wadajir-sports-house",
    description: "Fitness equipment, yoga mats, and training gear.",
    plan: "Standard",
    branchName: "Wadajir Sports Branch",
    branchCode: "SPRT-BR01",
    address: "Airport Road, Wadajir",
    city: "Mogadishu",
    district: "Wadajir",
    gpsLat: 2.0291,
    gpsLng: 45.3055,
    products: [
      {
        nameEn: "Dumbbell and Yoga Mat Set",
        nameSo: "Biraha Jimicsiga iyo Gogosha Yoga",
        slug: "dumbbell-yoga-mat-set",
        categorySlug: "sports-fitness",
        price: 46,
        image: "/products/fitness-set.jpg",
        sku: "SPT-FIT-001",
        descriptionEn: "Home fitness set with dumbbells and a yoga mat.",
        descriptionSo: "Qalab jimicsi guriga ah oo biraha iyo gogosha yoga leh.",
      },
      {
        nameEn: "Training Sneakers",
        nameSo: "Kabo Tababarka",
        slug: "training-sneakers",
        categorySlug: "sports-fitness",
        price: 38,
        image: "/products/sneakers.jpg",
        sku: "SPT-SHOE-001",
        descriptionEn: "Lightweight shoes for walking and gym training.",
        descriptionSo: "Kabo fudud oo socodka iyo jimicsiga loogu talagalay.",
      },
    ],
  },
  {
    ownerName: "Hodan Baby Desk",
    ownerEmail: "vendor.baby@anzaloti.local",
    ownerPhone: "+252615220206",
    name: "Hodan Baby & Kids",
    slug: "hodan-baby-kids",
    description: "Strollers, baby clothing, and everyday kids essentials.",
    plan: "Standard",
    branchName: "Hodan Baby Branch",
    branchCode: "BABY-BR01",
    address: "Hodan District, Mogadishu",
    city: "Mogadishu",
    district: "Hodan",
    gpsLat: 2.0395,
    gpsLng: 45.3172,
    products: [
      {
        nameEn: "Everyday Baby Stroller",
        nameSo: "Gaadhiga Ilmaha",
        slug: "everyday-baby-stroller",
        categorySlug: "baby-kids",
        price: 119,
        image: "/products/baby-stroller.jpg",
        sku: "BBY-STROLL-001",
        descriptionEn: "Foldable stroller for daily walks and travel.",
        descriptionSo: "Gaadhi ilmo oo laablaaban kara oo socodka maalinlaha ah.",
      },
      {
        nameEn: "Baby Clothing Set",
        nameSo: "Dharka Ilmaha",
        slug: "baby-clothing-set",
        categorySlug: "baby-kids",
        price: 16.5,
        image: "/categories/cat-baby.jpg",
        sku: "BBY-CLOTH-001",
        descriptionEn: "Soft baby clothing set for everyday wear.",
        descriptionSo: "Dhar jilicsan oo ilmaha maalin kasta loo xidho.",
      },
    ],
  },
];

async function ensureStock(variantId: string, branchId: string) {
  const existing = await prisma.stockLevel.findUnique({
    where: { productVariantId_branchId: { productVariantId: variantId, branchId } },
  });
  if (!existing) {
    await prisma.stockLevel.create({
      data: {
        productVariantId: variantId,
        branchId,
        quantity: 80,
        reserved: 0,
      },
    });
  }
}

async function seedShop(shopSeed: SeedShop) {
  let owner = await prisma.user.findUnique({ where: { email: shopSeed.ownerEmail } });
  if (!owner) {
    owner = await prisma.user.create({
      data: {
        email: shopSeed.ownerEmail,
        name: shopSeed.ownerName,
        phone: shopSeed.ownerPhone,
        role: "ShopOwner",
        isActive: true,
      },
    });
  }

  let shop = await prisma.shop.findUnique({ where: { slug: shopSeed.slug } });
  if (!shop) {
    shop = await prisma.shop.create({
      data: {
        name: shopSeed.name,
        slug: shopSeed.slug,
        description: shopSeed.description,
        status: "Approved",
        plan: shopSeed.plan,
        ownerId: owner.id,
        phone: shopSeed.ownerPhone,
        email: shopSeed.ownerEmail,
        tradeLicense: `TL-${shopSeed.branchCode}`,
        attemptCount: 1,
      },
    });
  } else {
    shop = await prisma.shop.update({
      where: { id: shop.id },
      data: {
        status: "Approved",
        description: shopSeed.description,
        name: shopSeed.name,
      },
    });
  }

  await prisma.user.update({
    where: { id: owner.id },
    data: { shopId: shop.id, role: "ShopOwner" },
  });

  let branch = await prisma.branch.findFirst({
    where: { shopId: shop.id, isMain: true },
  });
  if (!branch) {
    branch = await prisma.branch.create({
      data: {
        shopId: shop.id,
        name: shopSeed.branchName,
        branchCode: shopSeed.branchCode,
        address: shopSeed.address,
        city: shopSeed.city,
        district: shopSeed.district,
        phone: shopSeed.ownerPhone,
        gpsLat: shopSeed.gpsLat,
        gpsLng: shopSeed.gpsLng,
        isMain: true,
        isActive: true,
      },
    });
  }

  for (const item of shopSeed.products) {
    const category = await prisma.category.findUnique({ where: { slug: item.categorySlug } });
    if (!category) {
      console.warn(`Missing category ${item.categorySlug} for ${item.nameEn}`);
      continue;
    }

    let product = await prisma.product.findUnique({ where: { slug: item.slug } });
    if (!product) {
      product = await prisma.product.create({
        data: {
          shopId: shop.id,
          categoryId: category.id,
          nameEn: item.nameEn,
          nameSo: item.nameSo,
          slug: item.slug,
          descriptionEn: item.descriptionEn,
          descriptionSo: item.descriptionSo,
          status: "Approved",
          variants: {
            create: {
              sku: item.sku,
              price: item.price,
              isActive: true,
            },
          },
          images: {
            create: {
              fileUrl: item.image,
              isPrimary: true,
              sortOrder: 0,
            },
          },
        },
      });
    }

    const variant = await prisma.productVariant.findFirst({
      where: { productId: product.id, isActive: true },
    });
    if (variant) {
      await ensureStock(variant.id, branch.id);
    }
  }

  console.log(`Ready: ${shop.name} (${shop.slug})`);
}

async function restockExistingShops() {
  const approvedShops = await prisma.shop.findMany({
    where: { status: "Approved" },
    include: {
      branches: { where: { isActive: true } },
      products: {
        where: { status: "Approved" },
        include: { variants: { where: { isActive: true } } },
      },
    },
  });

  for (const shop of approvedShops) {
    const branch = shop.branches.find((item) => item.isMain) || shop.branches[0];
    if (!branch) continue;
    for (const product of shop.products) {
      for (const variant of product.variants) {
        await ensureStock(variant.id, branch.id);
      }
    }
  }
}

async function main() {
  for (const shop of shops) {
    await seedShop(shop);
  }
  await restockExistingShops();
  console.log("Marketplace shops are ready to visit and order from.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
