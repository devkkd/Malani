"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  ShoppingBag,
  Globe,
} from "lucide-react";
import Container from "./Container";
import { useInquiry } from "@/context/CartContext";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "af", label: "Afrikaans" },
  { code: "sq", label: "Albanian" },
  { code: "am", label: "Amharic" },
  { code: "ar", label: "Arabic" },
  { code: "hy", label: "Armenian" },
  { code: "az", label: "Azerbaijani" },
  { code: "eu", label: "Basque" },
  { code: "be", label: "Belarusian" },
  { code: "bn", label: "Bengali" },
  { code: "bs", label: "Bosnian" },
  { code: "bg", label: "Bulgarian" },
  { code: "ca", label: "Catalan" },
  { code: "ceb", label: "Cebuano" },
  { code: "zh-CN", label: "Chinese (Simplified)" },
  { code: "zh-TW", label: "Chinese (Traditional)" },
  { code: "co", label: "Corsican" },
  { code: "hr", label: "Croatian" },
  { code: "cs", label: "Czech" },
  { code: "da", label: "Danish" },
  { code: "nl", label: "Dutch" },
  { code: "eo", label: "Esperanto" },
  { code: "et", label: "Estonian" },
  { code: "fi", label: "Finnish" },
  { code: "fr", label: "French" },
  { code: "fy", label: "Frisian" },
  { code: "gl", label: "Galician" },
  { code: "ka", label: "Georgian" },
  { code: "de", label: "German" },
  { code: "el", label: "Greek" },
  { code: "gu", label: "Gujarati" },
  { code: "ht", label: "Haitian Creole" },
  { code: "ha", label: "Hausa" },
  { code: "haw", label: "Hawaiian" },
  { code: "he", label: "Hebrew" },
  { code: "hi", label: "Hindi" },
  { code: "hmn", label: "Hmong" },
  { code: "hu", label: "Hungarian" },
  { code: "is", label: "Icelandic" },
  { code: "ig", label: "Igbo" },
  { code: "id", label: "Indonesian" },
  { code: "ga", label: "Irish" },
  { code: "it", label: "Italian" },
  { code: "ja", label: "Japanese" },
  { code: "jv", label: "Javanese" },
  { code: "kn", label: "Kannada" },
  { code: "kk", label: "Kazakh" },
  { code: "km", label: "Khmer" },
  { code: "rw", label: "Kinyarwanda" },
  { code: "ko", label: "Korean" },
  { code: "ku", label: "Kurdish" },
  { code: "ky", label: "Kyrgyz" },
  { code: "lo", label: "Lao" },
  { code: "la", label: "Latin" },
  { code: "lv", label: "Latvian" },
  { code: "lt", label: "Lithuanian" },
  { code: "lb", label: "Luxembourgish" },
  { code: "mk", label: "Macedonian" },
  { code: "mg", label: "Malagasy" },
  { code: "ms", label: "Malay" },
  { code: "ml", label: "Malayalam" },
  { code: "mt", label: "Maltese" },
  { code: "mi", label: "Maori" },
  { code: "mr", label: "Marathi" },
  { code: "mn", label: "Mongolian" },
  { code: "my", label: "Myanmar (Burmese)" },
  { code: "ne", label: "Nepali" },
  { code: "no", label: "Norwegian" },
  { code: "ny", label: "Nyanja (Chichewa)" },
  { code: "or", label: "Odia (Oriya)" },
  { code: "ps", label: "Pashto" },
  { code: "fa", label: "Persian" },
  { code: "pl", label: "Polish" },
  { code: "pt", label: "Portuguese" },
  { code: "pa", label: "Punjabi" },
  { code: "ro", label: "Romanian" },
  { code: "ru", label: "Russian" },
  { code: "sm", label: "Samoan" },
  { code: "gd", label: "Scots Gaelic" },
  { code: "sr", label: "Serbian" },
  { code: "st", label: "Sesotho" },
  { code: "sn", label: "Shona" },
  { code: "sd", label: "Sindhi" },
  { code: "si", label: "Sinhala" },
  { code: "sk", label: "Slovak" },
  { code: "sl", label: "Slovenian" },
  { code: "so", label: "Somali" },
  { code: "es", label: "Spanish" },
  { code: "su", label: "Sundanese" },
  { code: "sw", label: "Swahili" },
  { code: "sv", label: "Swedish" },
  { code: "tl", label: "Tagalog (Filipino)" },
  { code: "tg", label: "Tajik" },
  { code: "ta", label: "Tamil" },
  { code: "tt", label: "Tatar" },
  { code: "te", label: "Telugu" },
  { code: "th", label: "Thai" },
  { code: "tr", label: "Turkish" },
  { code: "tk", label: "Turkmen" },
  { code: "uk", label: "Ukrainian" },
  { code: "ur", label: "Urdu" },
  { code: "ug", label: "Uyghur" },
  { code: "uz", label: "Uzbek" },
  { code: "vi", label: "Vietnamese" },
  { code: "cy", label: "Welsh" },
  { code: "xh", label: "Xhosa" },
  { code: "yi", label: "Yiddish" },
  { code: "yo", label: "Yoruba" },
  { code: "zu", label: "Zulu" },
];

const Header = () => {
  const [open, setOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [techniques, setTechniques] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedLang, setSelectedLang] = useState("en");
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
    if (match && match[1]) {
      setSelectedLang(match[1]);
    }

    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLanguageChange = (code) => {
    setSelectedLang(code);
    setLangOpen(false);

    const hostname = window.location.hostname;
    const parts = hostname.split(".");
    const rootDomain = parts.length > 2 ? parts.slice(-2).join(".") : hostname;

    if (code === "en") {
      const domains = [hostname, `.${hostname}`, rootDomain, `.${rootDomain}`];
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; Max-Age=0; path=/;";
      domains.forEach((d) => {
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; Max-Age=0; path=/; domain=${d};`;
      });

      if (window.location.hash.includes("googtrans")) {
        window.location.hash = "";
      }
      window.location.reload();
      return;
    }

    document.cookie = `googtrans=/en/${code}; path=/;`;
    document.cookie = `googtrans=/en/${code}; path=/; domain=${hostname};`;
    document.cookie = `googtrans=/en/${code}; path=/; domain=.${hostname};`;

    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      window.location.reload();
    }
  };

  const { inquiries, getTotalItems } = useInquiry();

  // Fetch Techniques and Seasons from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [techRes, seasonRes, catRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/techniques`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/seasons`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
        ]);

        const techData = await techRes.json();
        const seasonData = await seasonRes.json();
        const catData = await catRes.json();

        if (techData.success) {
          setTechniques(techData.data);
        }
        if (seasonData.success) {
          setSeasons(seasonData.data);
        }
        if (catData.success) {
          setCategories(catData.data);
        }
      } catch (error) {
        console.error('Failed to fetch header data:', error);
      }
    };

    fetchData();
  }, []);

  // Scroll Detection for Blur Effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Convert techniques to submenu format
  const techniquesSubmenu = techniques.map(tech => ({
    name: tech.name,
    href: `/techniques/${tech.slug}`
  }));

  // Convert seasons to submenu format
  const seasonsSubmenu = seasons.map(season => ({
    name: season.name,
    href: `/seasons/${season.slug}`
  }));

  // Convert categories to submenu format for Collection dropdown
  const categoriesSubmenu = [
    { name: "All Products", href: "/collection" },
    ...categories.map(cat => ({
      name: cat.name,
      href: `/collection?category=${cat.slug}`
    }))
  ];

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About us", href: "/about" },
    { name: "Collection", href: "/collection", submenu: categoriesSubmenu },
    { name: "Techniques", href: "/techniques", submenu: techniquesSubmenu },
    { name: "Seasons", href: "/seasons", submenu: seasonsSubmenu },
    { name: "Empowerment", href: "/empowerment" },
    { name: "Certifications", href: "/certificate" },
    { name: "Our Process", href: "/process" },
    // { name: "Blog", href: "/blog" },
  ];

  return (
    <header 
      className={`w-full fixed top-0 left-0 right-0 z-[100] transition-all duration-300 border-b ${
        scrolled 
          ? "bg-[#FFFEF5]/95 backdrop-blur-md border-[#666141]/10 shadow-md py-2" 
          : "bg-[#FFFEF5] border-gray-100 py-4"
      }`}
    >
      <div className="w-full px-3 lg:px-[42px]">
        <div className="flex items-center justify-between gap-[2px] xl:gap-[14px]">
          {/* Logo */}
          <Link href="/" className="flex items-end gap-2 z-50 shrink-0">
            <img
              src="/images/logo/logo.png"
              alt="Malani Impex Logo"
              className="w-9 h-9 xl:w-10 xl:h-10 object-contain"
            />
            <div className="flex items-baseline notranslate">
              <span className="text-2xl xl:text-[40px] text-[#666141] leading-none">
                malani
              </span>
              <span className="ml-1 text-[#666141] text-xs xl:text-xl font-light">
                impex inc.
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex flex-1 min-w-0 justify-center">
            <ul className="flex gap-3 xl:gap-5 items-center justify-center flex-wrap lg:flex-nowrap">
              {navLinks.map((link) => (
                <li
                  key={link.name}
                  className="relative py-2 min-w-0"
                  onMouseEnter={() =>
                    link.submenu && setActiveDropdown(link.name)
                  }
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  {link.href && !link.submenu ? (
                    <Link
                      href={link.href}
                      className="text-[12px] xl:text-[14px] font-medium whitespace-nowrap hover:text-[#666141] transition-colors"
                    >
                      {link.name}
                    </Link>
                  ) : link.href && link.submenu ? (
                    <Link
                      href={link.href}
                      className="text-[12px] xl:text-[14px] font-medium whitespace-nowrap flex items-center gap-0.5 hover:text-[#666141] transition-colors"
                    >
                      {link.name}
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    </Link>
                  ) : (
                    <span className="text-[12px] xl:text-[14px] font-medium whitespace-nowrap flex items-center gap-0.5 cursor-default hover:text-[#666141] transition-colors">
                      {link.name}
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    </span>
                  )}

                  {link.submenu && activeDropdown === link.name && (
                    <div className="absolute top-full -left-4 pt-2 w-[300px]">
                      <div className="bg-[#FFFEF5] border border-[#666141]/10 rounded-xl shadow-xl py-2 overflow-hidden">
                        {link.submenu.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            className="block px-6 py-3 text-sm text-gray-600 hover:bg-[#666141] hover:text-white transition-colors"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop Right (Hidden on Mobile) */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-4 shrink-0">
            {/* Language Dropdown */}
            <div className="relative notranslate" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#666141]/25 text-[12px] xl:text-[13px] font-medium whitespace-nowrap text-[#666141] hover:bg-[#666141]/5 transition-colors"
                aria-label="Select Language"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>{selectedLang.toUpperCase()}</span>
                <ChevronDown className="w-3 h-3 shrink-0" />
              </button>

              {langOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 max-h-64 overflow-y-auto bg-[#FFFEF5] border border-[#666141]/15 rounded-xl shadow-xl py-1.5 z-50">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        selectedLang === lang.code
                          ? "bg-[#666141] text-white font-medium"
                          : "text-gray-700 hover:bg-[#666141]/10 hover:text-[#666141]"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link href="/cart" className="relative group">
              <ShoppingBag className="w-6 h-6 text-[#666141] group-hover:scale-110 transition-transform" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#666141] text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#FFFEF5]">
                  {getTotalItems()}
                </span>
              )}
            </Link>

          

            <Link
              href="/contact"
              className="flex items-center gap-2 bg-[#666141] text-white px-4 xl:px-5 py-3 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 hover:bg-[#5a563d] transition-colors shadow-sm active:scale-95"
            >
              Contact Us <ArrowRight className="w-4 h-4" />
            </Link>
              {/* Alibaba Button */}
            {/* <a
              href="https://malaniimpexinc.trustpass.alibaba.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#FF6A00] text-white px-5 py-3 rounded-full text-[12px] font-medium hover:bg-[#E55F00] transition-colors shadow-sm active:scale-95"
            >
              Alibaba
            </a> */}
          </div>

          {/* Mobile Right Section (Cart + Toggle) */}
          <div className="flex items-center gap-4 lg:hidden">
            {/* Mobile Cart */}
            <Link href="/cart" className="relative">
              <ShoppingBag className="w-6 h-6 text-[#666141]" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#666141] text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#FFFEF5]">
                  {getTotalItems()}
                </span>
              )}
            </Link>

            {/* Mobile Toggle Button */}
            <button
              onClick={() => setOpen(!open)}
              className="p-2 text-[#666141]"
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {open && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-[#FFFEF5] border-t h-[calc(100vh-80px)] overflow-y-auto shadow-inner">
          <div className="px-6 py-6 pb-24 space-y-6">
            {navLinks.map((link) => (
              <div key={link.name}>
                {link.href && !link.submenu ? (
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="text-lg font-medium block text-[#666141]"
                  >
                    {link.name}
                  </Link>
                ) : (
                  <>
                    <Link
                      href={link.href || '#'}
                      onClick={() => !link.href && setOpen(false)}
                      className="text-lg font-medium block text-[#666141]"
                    >
                      {link.name}
                    </Link>
                    <div className="pl-4 mt-2 space-y-2 border-l border-[#666141]/20">
                      {link.submenu.map((sub) => (
                        <Link
                          key={sub.name}
                          href={sub.href}
                          onClick={() => setOpen(false)}
                          className="block text-sm text-gray-600 hover:text-[#666141]"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
            
            {/* Mobile Menu Bottom Cart Link (Optional: Kept as duplicate access point or remove if redundant) */}
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border border-[#666141]/20 px-4 py-3 rounded-lg bg-white"
            >
              <span className="text-[#666141]">Inquiry List</span>
              <span className="text-sm font-medium bg-[#666141] text-white w-6 h-6 flex items-center justify-center rounded-full">
                {getTotalItems()}
              </span>
            </Link>

            {/* Mobile Alibaba Button */}
            <a
              href="https://malaniimpex.en.alibaba.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 bg-[#FF6A00] text-white px-6 py-4 rounded-lg font-medium hover:bg-[#E55F00] transition-colors shadow-md active:scale-95"
            >
              <img 
                src="/images/logo/alibaba.png" 
                alt="Alibaba" 
                className="w-5 h-5 object-contain"
              />
              Visit us on Alibaba
            </a>

            {/* Mobile Language Selector */}
            <div className="notranslate">
              <label className="flex items-center gap-2 text-sm font-medium text-[#666141] mb-2">
                <Globe className="w-4 h-4" />
                Language
              </label>
              <select
                value={selectedLang}
                onChange={(e) => {
                  handleLanguageChange(e.target.value);
                  setOpen(false);
                }}
                className="w-full px-4 py-3 rounded-lg border border-[#666141]/20 bg-white text-[#666141] text-sm outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile Contact Button */}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 bg-[#666141] text-white px-6 py-4 rounded-lg font-medium hover:bg-[#5a563d] transition-colors shadow-md active:scale-95"
            >
              Contact Us <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;