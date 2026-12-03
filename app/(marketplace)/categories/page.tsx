"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguageStore } from "@/lib/i18n";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthFooter from "@/components/auth/AuthFooter";
import {
  Layers,
  ArrowRight,
  Search,
  Sparkles,
} from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  nameSo?: string;
  slug: string;
  description: string;
  descriptionSo: string;
  image: string;
  productCount: number;
}

const ALL_16_CATEGORIES: CategoryItem[] = [
  {
    id: "c1",
    name: "Fresh Produce & Groceries",
    nameSo: "Khudaarta & Raashinka",
    slug: "vegetables",
    image: "/categories/ref-cat-groceries.jpg",
    description: "Fresh farm vegetables, crisp greens, tomatoes, potatoes, onions, and organic culinary essentials.",
    descriptionSo: "Khudaar daray ah oo toos uga timid beeraleyda Soomaaliyeed, basasha, yaanyada iyo baradhada.",
    productCount: 68,
  },
  {
    id: "c2",
    name: "Camel Milk & Organic Dairy",
    nameSo: "Caano Geel & Caano Cusub",
    slug: "dairy",
    image: "/categories/cat-dairy.jpg",
    description: "Pure authentic fresh Somali camel milk, pasteurized cow milk, ghee, and local artisanal butter.",
    descriptionSo: "Caano geel oo dabiici ah, subag saafi ah iyo waxyaabaha caanaha ka samaysan oo tayo sare leh.",
    productCount: 34,
  },
  {
    id: "c3",
    name: "Fresh Fruits & Bananas",
    nameSo: "Miraha & Muuska Shabeelle",
    slug: "fruits",
    image: "/categories/cat-fruits.jpg",
    description: "Sweet Shabelle bananas, ripe mangoes, papayas, watermelons, and seasonal tropical fruits.",
    descriptionSo: "Muuska caanka ah ee Shabeelle, cambaha, babayga iyo qaraha macaan oo maalinle loo keeno.",
    productCount: 45,
  },
  {
    id: "c4",
    name: "Halal Meat & Poultry",
    nameSo: "Hilibka Xalaasha & Digaagga",
    slug: "meat",
    image: "/categories/cat-meat.jpg",
    description: "Fresh prime cuts of grass-fed Somali camel meat, goat, lamb, beef, and farm-raised poultry.",
    descriptionSo: "Hilib xalaal ah oo geel, ari, iyo digaag cusub oo maalin kasta si nadiif ah loo qalayo.",
    productCount: 28,
  },
  {
    id: "c5",
    name: "Coffee, Spices & Somali Tea",
    nameSo: "Bunka, Shaaha & Xawaashka",
    slug: "coffee-tea",
    image: "/categories/cat-spices.jpg",
    description: "Somali spiced tea blends, premium cardamom pods, cinnamon barks, cloves, and roasted Arabica coffee.",
    descriptionSo: "Shaaha xawaashaysan ee caanka ah, heelka, qorfaha, dhegayaraha iyo bunka Carabiyeed ee udgoon.",
    productCount: 39,
  },
  {
    id: "c6",
    name: "Bakery, Pastries & Snacks",
    nameSo: "Rootiga, Keega & Sambusada",
    slug: "cake-milk",
    image: "/categories/cat-bakery.jpg",
    description: "Artisan sourdough bread, sweet Somali pastries, morning biscuits, and crispy spiced sambusas.",
    descriptionSo: "Rooti cusub, keegag macaan, buskudka subagga iyo sambusa kulul oo macaan.",
    productCount: 25,
  },
  {
    id: "c7",
    name: "Electronics & Smartphones",
    nameSo: "Elektarooniga & Taleefannada",
    slug: "electronics-mobile",
    image: "/categories/ref-cat-1.jpg",
    description: "Flagship smartphones, laptops, fast-charging accessories, smart TVs, and audio headphones.",
    descriptionSo: "Taleefannada casriga ah, laptop-yada, qalabka codka iyo qalabka elektarooniga ah ee damaanadda leh.",
    productCount: 56,
  },
  {
    id: "c8",
    name: "Fashion & Somali Traditional Wear",
    nameSo: "Dharka & Hidaha Soomaalida",
    slug: "fashion-clothing",
    image: "/categories/ref-cat-3.jpg",
    description: "Authentic Somali Dirac sets, Guntiino, Shaash, Macawiis, and elegant contemporary modesty wear.",
    descriptionSo: "Diracyo tayo sare leh, gorgoradaha, guntiinada hidaha, macawiisaha iyo dharka casriga ah.",
    productCount: 62,
  },
  {
    id: "c9",
    name: "Arabian Fragrances, Uunsi & Skincare",
    nameSo: "Uunsi, Cadarrada & Daryeelka",
    slug: "beauty-perfumes",
    image: "/categories/ref-cat-4.jpg",
    description: "Traditional aromatic Somali uunsi, Maydi frankincense, luxury oud oils, and organic skincare cosmetics.",
    descriptionSo: "Uunsi caraf badan, fooxa Maydiga, cadarrada Oodka Carabta iyo waxyaabaha daryeelka maqaarka.",
    productCount: 48,
  },
  {
    id: "c10",
    name: "Home Furniture & Kitchen Living",
    nameSo: "Qalabka Guriga & Jikada",
    slug: "home-kitchen",
    image: "/categories/ref-cat-2.jpg",
    description: "Modern living room furniture, ergonomic dining sets, stainless cookware, and culinary utensils.",
    descriptionSo: "Kuraasta iyo miisaska casriga ah, qalabka birta ah ee jikada iyo agabka qurxinta guriga.",
    productCount: 51,
  },
  {
    id: "c11",
    name: "Baby Care, Kids & Toys",
    nameSo: "Daryeelka Dhallaanka & Ciyaal",
    slug: "baby-kids",
    image: "/categories/cat-baby.jpg",
    description: "Gentle baby skincare lotions, pure cotton infant apparel, baby feeding bottles, and educational toys.",
    descriptionSo: "Dharka jilicsan ee dhallaanka, xafaayadaha, kareemyada dabiiciga ah iyo alaabta carruurta lagu maaweeliyo.",
    productCount: 32,
  },
  {
    id: "c12",
    name: "Books, Quran & Office Supplies",
    nameSo: "Kutubta, Buugaagta & Xafiiska",
    slug: "books-stationery",
    image: "/categories/ref-cat-6.jpg",
    description: "Noble Holy Quran copies, Islamic literature, educational textbooks, and executive office stationery.",
    descriptionSo: "Kutubta diiniga ah, Qur'aanka kariimka, buugaagta cilmiga iyo qalabka xafiisyada iyo dugsiyada.",
    productCount: 29,
  },
  {
    id: "c13",
    name: "Sports, Fitness & Athletics",
    nameSo: "Qalabka Jimicsiga & Ciyaaraha",
    slug: "sports-fitness",
    image: "/categories/cat-sports.jpg",
    description: "Football kits, gym weights, resistance bands, athletic footwear, and personal training equipment.",
    descriptionSo: "Kubadaha cagta, qalabka jimicsiga miisaanka, kabaha orodka iyo agabka tababarka jidhka.",
    productCount: 26,
  },
  {
    id: "c14",
    name: "Auto Parts & Vehicle Maintenance",
    nameSo: "Qaybaha Baabuurta & Dayactirka",
    slug: "auto-parts",
    image: "/categories/cat-auto.jpg",
    description: "Synthetic motor oils, car batteries, brake pads, tire care accessories, and professional mechanic tools.",
    descriptionSo: "Saliidda matoorka, baatariga gaadhiga, balagisyada iyo qalabka dayactirka gawaadhida.",
    productCount: 37,
  },
  {
    id: "c15",
    name: "Health, Wellness & Pharmacy",
    nameSo: "Caafimaadka & Farmashiyaha",
    slug: "health-wellness",
    image: "/categories/cat-health.jpg",
    description: "Immune support vitamins, authentic pure Sidr honey, first-aid essentials, and personal health monitors.",
    descriptionSo: "Fitamiinnada difaaca jidhka, malabka dabiiciga ah ee geedka xabaalaha, iyo agabka caafimaadka degdegga ah.",
    productCount: 41,
  },
  {
    id: "c16",
    name: "Industrial Hardware & Power Tools",
    nameSo: "Qalabka Dhismaha & Farsamada",
    slug: "industrial-tools",
    image: "/categories/ref-cat-5.jpg",
    description: "Heavy-duty cordless power drills, welding tools, measuring instruments, and construction supplies.",
    descriptionSo: "Dalabyada korontada, boolalka, cabbirrada, iyo qalabka tayada leh ee dhismaha iyo farsamada gacanta.",
    productCount: 33,
  },
];

export default function CategoriesPage() {
  const lang = useLanguageStore((state) => state.lang);
  const [categories, setCategories] = useState<CategoryItem[]>(ALL_16_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length >= ALL_16_CATEGORIES.length) {
          const mapped = data.categories.map((c: any) => {
            const fallback = ALL_16_CATEGORIES.find((item) => item.slug === c.slug);
            return {
              id: c.id,
              name: c.nameEn || c.name || fallback?.name || "Category",
              nameSo: c.nameSo || fallback?.nameSo,
              slug: c.slug || fallback?.slug || "category",
              description: c.description || fallback?.description || "Authentic Somali marketplace catalog with fast doorstep delivery.",
              descriptionSo: fallback?.descriptionSo || "Adeeg hufan iyo badeecooyin tayo sare leh oo dalka oo dhan la gaarsiinayo.",
              image: c.image || fallback?.image || "/categories/ref-cat-groceries.jpg",
              productCount: c._count?.products || fallback?.productCount || 20,
            };
          });
          setCategories(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const filteredCategories = categories.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.nameSo && c.nameSo.toLowerCase().includes(q)) ||
      c.description.toLowerCase().includes(q) ||
      c.descriptionSo.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0D0E11] text-[#171717] dark:text-[#EAEAEA] font-sans transition-colors duration-200">
      <AuthHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#EFF4FF] dark:bg-[#17285E]/60 text-[#03045E] dark:text-[#5B8DEF] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-xs">
            <Sparkles className="w-4 h-4" />
            <span>{lang === "en" ? "16 Verified Categories" : "16 Qaybood oo La Xaqiijiyay"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#171717] dark:text-white tracking-tight">
            {lang === "en" ? "Explore Marketplace Categories" : "Sahmi Qaybaha Badeecadaha"}
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#9DA4B0] leading-relaxed max-w-2xl mx-auto">
            {lang === "en"
              ? "Discover authentic studio-catalogued products from verified Somali merchants across Mogadishu, Hargeisa, Kismayo, and nationwide delivery."
              : "Ka hel badeecado tayo sare leh oo ay bixiyaan ganacsatada Soomaaliyeed ee Muqdisho, Hargeysa, Kismaayo iyo gobollada dalka oo dhan."}
          </p>

          {/* Search Bar */}
          <div className="relative max-w-lg mx-auto pt-2">
            <Search className="w-5 h-5 text-[#6B7280] dark:text-[#9DA4B0] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === "en" ? "Search all 16 categories..." : "Raadi dhammaan 16-ka qaybood..."}
              className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-[#16181D] border border-[#CCCBD0] dark:border-[#2B303B] rounded-2xl text-sm text-[#171717] dark:text-white placeholder-[#9DA4B0] outline-none focus:border-[#03045E] dark:focus:border-[#5B8DEF] shadow-xs transition"
            />
          </div>
        </div>

        {/* Category Grid (16 Rich Visual Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#CCCBD0]/60 dark:border-[#2B303B] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#03045E] dark:hover:border-[#5B8DEF] transition duration-300 group flex flex-col justify-between"
            >
              <div>
                {/* Real Photo Thumbnail */}
                <div className="relative w-full h-44 overflow-hidden bg-gray-100 dark:bg-[#20242C]">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-108 transition duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition duration-300" />
                  <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                    {cat.productCount} {lang === "en" ? "products" : "alaab"}
                  </span>
                </div>

                <div className="p-5 space-y-1.5">
                  <h3 className="text-base font-bold text-[#171717] dark:text-white group-hover:text-[#03045E] dark:group-hover:text-[#5B8DEF] transition">
                    {lang === "so" && cat.nameSo ? cat.nameSo : cat.name}
                  </h3>
                  {cat.nameSo && lang === "en" && (
                    <span className="text-xs text-[#6B7280] dark:text-[#9DA4B0] block font-medium">
                      {cat.nameSo}
                    </span>
                  )}
                  {cat.name && lang === "so" && (
                    <span className="text-xs text-[#6B7280] dark:text-[#9DA4B0] block font-medium">
                      {cat.name}
                    </span>
                  )}
                  <p className="text-xs text-[#6B7280] dark:text-[#9DA4B0] line-clamp-2 leading-relaxed pt-1">
                    {lang === "so" ? cat.descriptionSo : cat.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#CCCBD0]/40 dark:border-[#2B303B]/60 flex items-center justify-between mt-auto">
                <span className="text-xs font-semibold text-[#6B7280] dark:text-[#9DA4B0]">
                  {lang === "en" ? "In Stock" : "Waa Diyaar"}
                </span>
                <span className="text-xs font-bold text-[#03045E] dark:text-[#5B8DEF] flex items-center gap-1.5 group-hover:translate-x-1 transition">
                  <span>{lang === "en" ? "Browse Catalog" : "Sahmi Qaybta"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
