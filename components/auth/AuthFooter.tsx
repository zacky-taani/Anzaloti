"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Send,
  MapPin,
  Headphones,
  Mail,
  Clock,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
} from "lucide-react";

export default function AuthFooter() {
  return (
    <footer className="w-full bg-white font-sans text-[#253D4E] pt-12">
      {/* 1. NEWSLETTER BANNER */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-12">
        <div className="relative overflow-hidden rounded-[30px] bg-[#DEF9EC] border border-[#BCE3C9]/40 min-h-[360px] flex items-center justify-between p-8 sm:p-14 lg:p-16">
          {/* Subtle background decoration */}
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#3BB77E_1px,transparent_1px)] [background-size:16px_16px]"></div>

          {/* Left Text & Form */}
          <div className="relative z-10 max-w-xl">
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#253D4E] leading-tight mb-4 tracking-tight">
              Stay home & get your daily <br className="hidden sm:inline" />
              needs from our shop
            </h2>
            <p className="text-[#7E7E7E] text-base sm:text-lg mb-8 font-medium">
              Start You&apos;r Daily Shopping with{" "}
              <span className="text-[#3BB77E] font-semibold">Anzaloti Mart</span>
            </p>

            {/* Subscribe Form */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex items-center bg-white rounded-full p-2 max-w-[480px] shadow-sm border border-[#ECECEC]"
            >
              <div className="pl-4 text-[#7E7E7E]">
                <Send className="w-5 h-5 text-[#3BB77E]" />
              </div>
              <input
                type="email"
                placeholder="Your email address"
                className="w-full px-4 text-sm text-[#253D4E] outline-none bg-transparent placeholder-[#838383]"
              />
              <button
                type="submit"
                className="bg-[#3BB77E] hover:bg-[#34a870] transition text-white px-8 py-3.5 rounded-full font-bold text-sm shrink-0 shadow-sm"
              >
                Subscribe
              </button>
            </form>
          </div>

          {/* Right Courier & Vegetables Illustration */}
          <div className="hidden lg:block relative z-10 w-[520px] h-[360px] shrink-0">
            <img
              src="/newsletter-banner.png"
              alt="Fresh grocery delivery courier"
              className="w-full h-full object-cover object-right pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* 2. VALUE PROPOSITION FEATURE STRIP (5 CARDS) */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Card 1: Best prices & offers */}
          <div className="bg-[#F4F6FA] hover:shadow-md transition-shadow rounded-[18px] p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#DEF9EC] flex items-center justify-center shrink-0">
              <span className="text-2xl">🏷️</span>
            </div>
            <div>
              <h4 className="font-bold text-[15px] text-[#253D4E] leading-snug">
                Best prices & offers
              </h4>
              <p className="text-xs text-[#7E7E7E] font-medium mt-0.5">
                Orders $50 or more
              </p>
            </div>
          </div>

          {/* Card 2: Free delivery */}
          <div className="bg-[#F4F6FA] hover:shadow-md transition-shadow rounded-[18px] p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E8F5E9] flex items-center justify-center shrink-0">
              <span className="text-2xl">🚚</span>
            </div>
            <div>
              <h4 className="font-bold text-[15px] text-[#253D4E] leading-snug">
                Free delivery
              </h4>
              <p className="text-xs text-[#7E7E7E] font-medium mt-0.5">
                24/7 amazing services
              </p>
            </div>
          </div>

          {/* Card 3: Great daily deal */}
          <div className="bg-[#F4F6FA] hover:shadow-md transition-shadow rounded-[18px] p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#FFF8E5] flex items-center justify-center shrink-0">
              <span className="text-2xl">⚡</span>
            </div>
            <div>
              <h4 className="font-bold text-[15px] text-[#253D4E] leading-snug">
                Great daily deal
              </h4>
              <p className="text-xs text-[#7E7E7E] font-medium mt-0.5">
                When you sign up
              </p>
            </div>
          </div>

          {/* Card 4: Wide assortment */}
          <div className="bg-[#F4F6FA] hover:shadow-md transition-shadow rounded-[18px] p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F3E8FF] flex items-center justify-center shrink-0">
              <span className="text-2xl">🎁</span>
            </div>
            <div>
              <h4 className="font-bold text-[15px] text-[#253D4E] leading-snug">
                Wide assortment
              </h4>
              <p className="text-xs text-[#7E7E7E] font-medium mt-0.5">
                Mega Discounts
              </p>
            </div>
          </div>

          {/* Card 5: Easy returns */}
          <div className="bg-[#F4F6FA] hover:shadow-md transition-shadow rounded-[18px] p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E0F2FE] flex items-center justify-center shrink-0">
              <span className="text-2xl">🔄</span>
            </div>
            <div>
              <h4 className="font-bold text-[15px] text-[#253D4E] leading-snug">
                Easy returns
              </h4>
              <p className="text-xs text-[#7E7E7E] font-medium mt-0.5">
                Within 30 days
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MULTI-COLUMN STORE FOOTER */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 pb-12 border-b border-[#ECECEC]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Col 1: Brand & Contact Info */}
          <div className="lg:col-span-1.5 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#3BB77E] flex items-center justify-center text-white font-extrabold text-xl shadow-sm">
                A
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-[#253D4E] tracking-tight">
                  Anzaloti
                </span>
                <span className="text-[9px] tracking-widest font-bold text-[#7E7E7E] uppercase">
                  MART & GROCERY
                </span>
              </div>
            </Link>
            <p className="text-[14px] text-[#7E7E7E] leading-relaxed mt-1">
              Awesome grocery store website template with multi-vendor and courier delivery support.
            </p>
            <div className="flex flex-col gap-2.5 text-[14px] text-[#253D4E] font-medium mt-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#3BB77E] shrink-0 mt-0.5" />
                <span className="text-[#7E7E7E]">
                  <strong className="text-[#253D4E]">Address:</strong> 5171 W Campbell Ave, Mogadishu, Somalia
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-[#3BB77E] shrink-0" />
                <span className="text-[#7E7E7E]">
                  <strong className="text-[#253D4E]">Call Us:</strong> (+252) 61 000 0000
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#3BB77E] shrink-0" />
                <span className="text-[#7E7E7E]">
                  <strong className="text-[#253D4E]">Email:</strong> sale@anzaloti.com
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#3BB77E] shrink-0" />
                <span className="text-[#7E7E7E]">
                  <strong className="text-[#253D4E]">Hours:</strong> 10:00 - 18:00, Mon - Sat
                </span>
              </div>
            </div>
          </div>

          {/* Col 2: Company */}
          <div>
            <h4 className="text-[17px] font-bold text-[#253D4E] mb-4">Company</h4>
            <ul className="space-y-2.5 text-[14px] text-[#7E7E7E] font-medium">
              <li><Link href="/about" className="hover:text-[#3BB77E] transition">About Us</Link></li>
              <li><Link href="/courier-application" className="hover:text-[#3BB77E] transition">Become a Courier</Link></li>
              <li><Link href="/privacy" className="hover:text-[#3BB77E] transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#3BB77E] transition">Terms & Conditions</Link></li>
              <li><Link href="/contact" className="hover:text-[#3BB77E] transition">Contact Us</Link></li>
              <li><Link href="/support" className="hover:text-[#3BB77E] transition">Support Center</Link></li>
              <li><Link href="/careers" className="hover:text-[#3BB77E] transition">Careers</Link></li>
            </ul>
          </div>

          {/* Col 3: Account */}
          <div>
            <h4 className="text-[17px] font-bold text-[#253D4E] mb-4">Account</h4>
            <ul className="space-y-2.5 text-[14px] text-[#7E7E7E] font-medium">
              <li><Link href="/login" className="hover:text-[#3BB77E] transition">Sign In</Link></li>
              <li><Link href="/cart" className="hover:text-[#3BB77E] transition">View Cart</Link></li>
              <li><Link href="/wishlist" className="hover:text-[#3BB77E] transition">My Wishlist</Link></li>
              <li><Link href="/order-tracking" className="hover:text-[#3BB77E] transition">Track My Order</Link></li>
              <li><Link href="/help" className="hover:text-[#3BB77E] transition">Help Ticket</Link></li>
              <li><Link href="/shipping" className="hover:text-[#3BB77E] transition">Shipping Details</Link></li>
              <li><Link href="/compare" className="hover:text-[#3BB77E] transition">Compare products</Link></li>
            </ul>
          </div>

          {/* Col 4: Corporate */}
          <div>
            <h4 className="text-[17px] font-bold text-[#253D4E] mb-4">Corporate</h4>
            <ul className="space-y-2.5 text-[14px] text-[#7E7E7E] font-medium">
              <li><Link href="/register" className="hover:text-[#3BB77E] transition">Become a Vendor</Link></li>
              <li><Link href="/affiliate" className="hover:text-[#3BB77E] transition">Affiliate Program</Link></li>
              <li><Link href="/farm-business" className="hover:text-[#3BB77E] transition">Farm Business</Link></li>
              <li><Link href="/farm-careers" className="hover:text-[#3BB77E] transition">Farm Careers</Link></li>
              <li><Link href="/suppliers" className="hover:text-[#3BB77E] transition">Our Suppliers</Link></li>
              <li><Link href="/accessibility" className="hover:text-[#3BB77E] transition">Accessibility</Link></li>
              <li><Link href="/promotions" className="hover:text-[#3BB77E] transition">Promotions</Link></li>
            </ul>
          </div>

          {/* Col 5: Popular Categories */}
          <div>
            <h4 className="text-[17px] font-bold text-[#253D4E] mb-4">Popular</h4>
            <ul className="space-y-2.5 text-[14px] text-[#7E7E7E] font-medium">
              <li><Link href="/shop" className="hover:text-[#3BB77E] transition">Milk & Flavoured Milk</Link></li>
              <li><Link href="/shop" className="hover:text-[#3BB77E] transition">Butter and Margarine</Link></li>
              <li><Link href="/shop" className="hover:text-[#3BB77E] transition">Eggs Substitutes</Link></li>
              <li><Link href="/shop" className="hover:text-[#3BB77E] transition">Marmalades</Link></li>
              <li><Link href="/shop" className="hover:text-[#3BB77E] transition">Sour Cream and Dips</Link></li>
              <li><Link href="/shop" className="hover:text-[#3BB77E] transition">Tea & Kombucha</Link></li>
              <li><Link href="/shop" className="hover:text-[#3BB77E] transition">Cheese</Link></li>
            </ul>
          </div>

          {/* Col 6: App & Payment */}
          <div>
            <h4 className="text-[17px] font-bold text-[#253D4E] mb-4">Install App</h4>
            <p className="text-[13px] text-[#7E7E7E] mb-4">From App Store or Google Play</p>
            <div className="mb-6">
              <img
                src="/app-store-buttons.png"
                alt="Download on App Store and Google Play"
                className="h-[42px] object-contain rounded-md cursor-pointer hover:opacity-90 transition"
              />
            </div>
            <p className="text-[13px] text-[#7E7E7E] mb-3">Secured Payment Gateways</p>
            <div className="flex flex-wrap gap-2 items-center">
              <span className="px-2.5 py-1 rounded bg-[#F4F6FA] text-xs font-bold text-[#253D4E] border border-[#ECECEC]">
                EVC Plus
              </span>
              <span className="px-2.5 py-1 rounded bg-[#F4F6FA] text-xs font-bold text-[#253D4E] border border-[#ECECEC]">
                ZAAD
              </span>
              <span className="px-2.5 py-1 rounded bg-[#F4F6FA] text-xs font-bold text-[#253D4E] border border-[#ECECEC]">
                SAHAL
              </span>
              <span className="px-2.5 py-1 rounded bg-[#F4F6FA] text-xs font-bold text-[#253D4E] border border-[#ECECEC]">
                VISA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM COPYRIGHT & SOCIAL BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between text-[13px] text-[#7E7E7E] gap-4">
        <p>
          &copy; {new Date().getFullYear()}, <strong className="text-[#3BB77E]">Anzaloti</strong> - Multi-Vendor Marketplace. All rights reserved.
        </p>

        {/* Social Icons */}
        <div className="flex items-center gap-3">
          <span className="text-[#253D4E] font-bold text-sm mr-2">Follow Us:</span>
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noreferrer"
            className="w-8 h-8 rounded-full bg-[#3BB77E] text-white flex items-center justify-center hover:opacity-90 transition"
          >
            <Facebook className="w-4 h-4" />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noreferrer"
            className="w-8 h-8 rounded-full bg-[#3BB77E] text-white flex items-center justify-center hover:opacity-90 transition"
          >
            <Twitter className="w-4 h-4" />
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="w-8 h-8 rounded-full bg-[#3BB77E] text-white flex items-center justify-center hover:opacity-90 transition"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noreferrer"
            className="w-8 h-8 rounded-full bg-[#3BB77E] text-white flex items-center justify-center hover:opacity-90 transition"
          >
            <Youtube className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
