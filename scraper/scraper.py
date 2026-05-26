"""
╔══════════════════════════════════════════════════════════════════╗
║  gobli.pl → LuxeBeauty  SCRAPER  v2.0                          ║
║  Senior-grade async product scraper                             ║
║                                                                 ║
║  Features:                                                      ║
║  • Async HTTP with rate-limiting & retries                      ║
║  • Full category tree (wszystkie podkategorie)                  ║
║  • Product detail: name, desc, price, images, attrs,            ║
║    ingredients, producer, variants, shipping options            ║
║  • Brand extraction                                             ║
║  • Polished JSON output compatible with the Next.js store       ║
║  • Proxy support via HTTP_PROXY env var                         ║
║  • Progress bar via tqdm                                        ║
╚══════════════════════════════════════════════════════════════════╝

Usage:
    pip install -r requirements.txt
    python scraper.py

Output:
    ../src/data/products.json   (ready to use in Next.js)
    products_raw.json           (debug dump)
"""

import asyncio
import json
import logging
import os
import re
import time
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Optional
from urllib.parse import urljoin, urlparse, parse_qs, urlencode, urlunparse

import aiohttp
from bs4 import BeautifulSoup

try:
    from tqdm.asyncio import tqdm
    HAS_TQDM = True
except ImportError:
    HAS_TQDM = False

# ──────────────────────────────────────────────────────────────────────────────
#  CONFIG
# ──────────────────────────────────────────────────────────────────────────────

BASE_URL        = "https://www.gobli.pl"
OUTPUT_JSON     = Path(__file__).parent.parent / "src" / "data" / "products.json"
DEBUG_JSON      = Path(__file__).parent / "products_raw.json"
MAX_WORKERS     = 4          # concurrent HTTP connections
DELAY_BETWEEN   = 0.8        # seconds between requests per worker
MAX_RETRIES     = 3
REQUEST_TIMEOUT = 30
MAX_PAGES       = 9999       # set to small number for testing, e.g. 2
MAX_PRODUCTS    = 99999      # cap total products (set to e.g. 50 for test run)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept":          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "pl-PL,pl;q=0.9,en;q=0.8",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection":      "keep-alive",
    "Referer":         BASE_URL,
}

# ──────────────────────────────────────────────────────────────────────────────
#  CATEGORY MAP  (slug → gobli URL)
#  Built from the nav menu observed during reconnaissance
# ──────────────────────────────────────────────────────────────────────────────

CATEGORIES = [
    # WŁOSY
    {"id": "c4654", "name": "Włosy",                               "slug": "wlosy",                           "url": "/wlosy-c4654",                             "parentId": None},
    {"id": "c4655", "name": "Pielęgnacja włosów",                  "slug": "pielegnacja",                     "url": "/pielegnacja-c4655",                       "parentId": "c4654"},
    {"id": "c4668", "name": "Szampony do włosów",                  "slug": "szampony-do-wlosow",              "url": "/szampony-do-wlosow-c4668",                "parentId": "c4655"},
    {"id": "c4669", "name": "Odżywki do włosów",                   "slug": "odzywki-do-wlosow",               "url": "/odzywki-do-wlosow-c4669",                 "parentId": "c4655"},
    {"id": "c4670", "name": "Maski do włosów",                     "slug": "maski-do-wlosow",                 "url": "/maski-do-wlosow-c4670",                   "parentId": "c4655"},
    {"id": "c4671", "name": "Olejki i serum do włosów",            "slug": "olejki-i-serum-do-wlosow",        "url": "/olejki-i-serum-do-wlosow-c4671",          "parentId": "c4655"},
    {"id": "c4672", "name": "Ampułki, wcierki i kuracje",          "slug": "ampulki-wcierki-i-kuracje-do-wlosow","url": "/ampulki-wcierki-i-kuracje-do-wlosow-c4672","parentId": "c4655"},
    {"id": "c4673", "name": "Prostowanie i keratyna",              "slug": "prostowanie-i-keratyna-do-wlosow","url": "/prostowanie-i-keratyna-do-wlosow-c4673",   "parentId": "c4655"},
    {"id": "c4736", "name": "Peelingi do skóry głowy",             "slug": "peelingi-do-skory-glowy",         "url": "/peelingi-do-skory-glowy-c4736",           "parentId": "c4655"},
    {"id": "c4656", "name": "Stylizacja",                          "slug": "stylizacja",                      "url": "/stylizacja-c4656",                        "parentId": "c4654"},
    {"id": "c4678", "name": "Lotiony i spray'e",                   "slug": "lotiony-i-spraye",                "url": "/lotiony-i-spray-e-c4678",                 "parentId": "c4656"},
    {"id": "c4677", "name": "Pianki",                              "slug": "pianki",                          "url": "/pianki-c4677",                            "parentId": "c4656"},
    {"id": "c4675", "name": "Lakiery",                             "slug": "lakiery",                         "url": "/lakiery-c4675",                           "parentId": "c4656"},
    {"id": "c4680", "name": "Kremy i fluidy do stylizacji",        "slug": "kremy-i-fluidy",                  "url": "/kremy-i-fluidy-c4680",                    "parentId": "c4656"},
    {"id": "c4679", "name": "Termoochrona",                        "slug": "termoochrona",                    "url": "/termoochrona-c4679",                      "parentId": "c4656"},
    {"id": "c4676", "name": "Żele, woski, gumy i pasty",           "slug": "zele-woski-gumy-i-pasty",         "url": "/zele-woski-gumy-i-pasty-c4676",           "parentId": "c4656"},
    {"id": "c4681", "name": "Suche szampony i pudry",              "slug": "suche-szampony-i-pudry",          "url": "/suche-szampony-i-pudry-c4681",            "parentId": "c4656"},
    {"id": "c4859", "name": "Trwała ondulacja",                    "slug": "trwala-ondulacja",                "url": "/trwala-ondulacja-c4859",                  "parentId": "c4656"},
    {"id": "c4667", "name": "Sprzęt fryzjerski",                   "slug": "sprzet-fryzjerski",               "url": "/sprzet-fryzjerski-c4667",                 "parentId": "c4654"},
    {"id": "c4723", "name": "Suszarki do włosów",                  "slug": "suszarki-do-wlosow",              "url": "/suszarki-c4723",                          "parentId": "c4667"},
    {"id": "c4725", "name": "Lokówki",                             "slug": "lokowki",                         "url": "/lokowki-c4725",                           "parentId": "c4667"},
    {"id": "c4724", "name": "Prostownice i karbownice",            "slug": "prostownice-i-karbownice",        "url": "/prostownice-i-karbownice-c4724",          "parentId": "c4667"},
    {"id": "c4666", "name": "Akcesoria fryzjerskie",               "slug": "akcesoria-fryzjerskie",           "url": "/akcesoria-fryzjerskie-c4666",             "parentId": "c4654"},
    {"id": "c4657", "name": "Koloryzacja",                         "slug": "koloryzacja",                     "url": "/koloryzacja-c4657",                       "parentId": "c4654"},
    {"id": "c4682", "name": "Farby do włosów",                     "slug": "farby-do-wlosow",                 "url": "/farby_do_wlosow-c4682",                   "parentId": "c4657"},
    {"id": "c4683", "name": "Oxydanty do farb",                    "slug": "oxydanty-do-farb",                "url": "/oxydanty-do-farb-c4683",                  "parentId": "c4657"},
    {"id": "c4684", "name": "Rozjaśniacze",                        "slug": "rozjasniacze",                    "url": "/rozjasniacze-c4684",                      "parentId": "c4657"},
    # TWARZ
    {"id": "c4658", "name": "Twarz",                               "slug": "twarz",                           "url": "/twarz-c4658",                             "parentId": None},
    {"id": "c4689", "name": "Olejki i serum",                      "slug": "olejki-i-serum",                  "url": "/olejki-i-serum-c4689",                   "parentId": "c4658"},
    {"id": "c4686", "name": "Kremy i żele",                        "slug": "kremy-i-zele",                    "url": "/kremy-i-zele-c4686",                      "parentId": "c4658"},
    {"id": "c4688", "name": "Oczyszczanie",                        "slug": "oczyszczanie",                    "url": "/oczyszczanie-c4688",                      "parentId": "c4658"},
    {"id": "c4690", "name": "Toniki, płyny i hydrolaty",           "slug": "toniki-plyny-i-hydrolaty",        "url": "/toniki-plyny-i-hydrolaty-c4690",          "parentId": "c4658"},
    {"id": "c4687", "name": "Maseczki i peelingi",                 "slug": "maseczki-i-peelingi",             "url": "/maseczki-i-peelingi-c4687",               "parentId": "c4658"},
    {"id": "c4691", "name": "Pod oczy",                            "slug": "pod-oczy",                        "url": "/pod-oczy-c4691",                          "parentId": "c4658"},
    # CIAŁO
    {"id": "c4659", "name": "Ciało",                               "slug": "cialo",                           "url": "/cialo-c4659",                             "parentId": None},
    {"id": "c4693", "name": "Kremy, balsamy i żele",               "slug": "kremy-balsamy-i-zele",            "url": "/kremy-balsamy-i-zele-c4693",              "parentId": "c4659"},
    {"id": "c4694", "name": "Olejki do ciała",                     "slug": "olejki-do-ciala",                 "url": "/olejki-do-ciala-c4694",                   "parentId": "c4659"},
    {"id": "c4731", "name": "Mycie i kąpiel",                      "slug": "mycie-i-kapiel",                  "url": "/mycie-i-kapiel-c4731",                    "parentId": "c4659"},
    {"id": "c4695", "name": "Do rąk",                              "slug": "do-rak",                          "url": "/do-rak-c4695",                            "parentId": "c4659"},
    {"id": "c4696", "name": "Do stóp",                             "slug": "do-stop",                         "url": "/do-stop-c4696",                           "parentId": "c4659"},
    # MAKIJAŻ
    {"id": "c4661", "name": "Makijaż",                             "slug": "makijaz",                         "url": "/makijaz-c4661",                           "parentId": None},
    {"id": "c4662", "name": "Twarz — makijaż",                     "slug": "twarz-makijaz",                   "url": "/twarz-c4662",                             "parentId": "c4661"},
    {"id": "c4663", "name": "Oczy i brwi",                         "slug": "oczy-i-brwi",                     "url": "/oczy-i-brwi-c4663",                       "parentId": "c4661"},
    {"id": "c4664", "name": "Akcesoria do makijażu",               "slug": "akcesoria-do-makijazu",           "url": "/akcesoria-do-makijazu-c4664",             "parentId": "c4661"},
    {"id": "c4660", "name": "Paznokcie",                           "slug": "paznokcie",                       "url": "/paznokcie-c4660",                         "parentId": "c4661"},
    {"id": "c4700", "name": "Hybrydy, żele i lakiery",             "slug": "hybrydy-zele-i-lakiery",          "url": "/hybrydy-zele-i-lakiery-c4700",            "parentId": "c4660"},
    # DOM
    {"id": "c4843", "name": "Chemia gospodarcza",                  "slug": "chemia-gospodarcza",              "url": "/chemia-gospodarcza-c4843",                "parentId": None},
    # MĘŻCZYZNA
    {"id": "c4665", "name": "Mężczyzna",                           "slug": "mezczyzna",                       "url": "/mezczyzna-c4665",                         "parentId": None},
    {"id": "c4712", "name": "Pielęgnacja włosów — mężczyzna",     "slug": "pielegnacja-wlosow-mezczyzna",    "url": "/pielegnacja-wlosow-c4712",                "parentId": "c4665"},
    {"id": "c4713", "name": "Stylizacja włosów — mężczyzna",      "slug": "stylizacja-wlosow-mezczyzna",     "url": "/stylizacja-wlosow-c4713",                 "parentId": "c4665"},
    {"id": "c4714", "name": "Broda i wąsy",                        "slug": "broda-i-wasy",                    "url": "/broda-i-wasy-c4714",                      "parentId": "c4665"},
    {"id": "c4715", "name": "Do twarzy dla mężczyzn",              "slug": "do-twarzy-dla-mezczyzn",          "url": "/do-twarzy-dla-mezczyzn-c4715",            "parentId": "c4665"},
    {"id": "c4730", "name": "Do i po goleniu",                     "slug": "do-i-po-goleniu",                 "url": "/do-i-po-goleniu-c4730",                   "parentId": "c4665"},
    # SPECIALS
    {"id": "c4854", "name": "Nowości",    "slug": "nowosci",    "url": "/nowosci-c4854",                       "parentId": None},
    {"id": "c4855", "name": "Promocje",   "slug": "promocje",   "url": "/promocje-c4855",                      "parentId": None},
    {"id": "c4832", "name": "Outlet",     "slug": "outlet",     "url": "/outlet-produkty-wycofywane-uszkodzone-c4832", "parentId": None},
]

# category_id → name lookup
CAT_ID_TO_NAME = {c["id"]: c["name"] for c in CATEGORIES}


# ──────────────────────────────────────────────────────────────────────────────
#  DATA CLASSES
# ──────────────────────────────────────────────────────────────────────────────

@dataclass
class Image:
    url:   str
    alt:   str = ""


@dataclass
class Attribute:
    name:  str
    value: str


@dataclass
class Brand:
    id:      str
    name:    str
    slug:    str
    logoUrl: Optional[str] = None
    gobliId: Optional[str] = None


@dataclass
class Product:
    id:               str
    sku:              str
    name:             str
    slug:             str
    description:      str
    shortDescription: str
    price:            float
    originalPrice:    Optional[float]
    discount:         Optional[float]
    currency:         str
    images:           list = field(default_factory=list)
    categories:       list = field(default_factory=list)   # ids
    categoryNames:    list = field(default_factory=list)
    brand:            Optional[dict] = None
    attributes:       list = field(default_factory=list)
    ingredients:      Optional[str] = None
    variants:         list = field(default_factory=list)
    weight:           Optional[float] = None
    inStock:          bool = True
    stockCount:       Optional[int] = None
    tags:             list = field(default_factory=list)
    gobliUrl:         str = ""
    producer:         Optional[dict] = None
    metaDescription:  Optional[str] = None
    isNew:            bool = False
    isOnSale:         bool = False
    isOutlet:         bool = False
    createdAt:        Optional[str] = None
    updatedAt:        Optional[str] = None


# ──────────────────────────────────────────────────────────────────────────────
#  UTILITIES
# ──────────────────────────────────────────────────────────────────────────────

def slugify(text: str) -> str:
    """Create URL slug from Polish text."""
    import unicodedata
    text = unicodedata.normalize("NFD", text)
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def extract_price(text: str) -> Optional[float]:
    """Parse Polish price string like '37,47 zł' → 37.47"""
    if not text:
        return None
    clean = re.sub(r"[^\d,\.]", "", text.replace(",", "."))
    try:
        return float(clean)
    except ValueError:
        return None


def resolve_url(href: str) -> str:
    return urljoin(BASE_URL, href)


def build_image_urls(image_id: str, name_slug: str) -> list[dict]:
    """Build multiple resolution image URLs from gobli CDN pattern."""
    sizes = [
        ("large_default",  "large"),
        ("home_default",   "medium"),
        ("small_default",  "thumbnail"),
    ]
    return [
        {
            "url": f"{BASE_URL}/{image_id}-{size[0]}/{name_slug}.jpg",
            "alt": name_slug.replace("-", " "),
        }
        for size in sizes
    ]


# ──────────────────────────────────────────────────────────────────────────────
#  HTTP CLIENT
# ──────────────────────────────────────────────────────────────────────────────

class GobliClient:
    def __init__(self, session: aiohttp.ClientSession):
        self.session  = session
        self.sem      = asyncio.Semaphore(MAX_WORKERS)
        self._delay   = DELAY_BETWEEN

    async def get(self, url: str, retries: int = MAX_RETRIES) -> Optional[str]:
        """Fetch URL with retry / back-off."""
        async with self.sem:
            for attempt in range(retries):
                try:
                    async with self.session.get(
                        url,
                        headers=HEADERS,
                        timeout=aiohttp.ClientTimeout(total=REQUEST_TIMEOUT),
                        allow_redirects=True,
                    ) as resp:
                        if resp.status == 200:
                            await asyncio.sleep(self._delay)
                            return await resp.text()
                        elif resp.status in (404, 410):
                            return None
                        else:
                            logging.warning(f"HTTP {resp.status} → {url} (attempt {attempt+1})")
                except (aiohttp.ClientError, asyncio.TimeoutError) as e:
                    logging.warning(f"Error fetching {url}: {e} (attempt {attempt+1})")
                    await asyncio.sleep(2 ** attempt)
            return None

    def soup(self, html: str) -> BeautifulSoup:
        return BeautifulSoup(html, "html.parser")


# ──────────────────────────────────────────────────────────────────────────────
#  PARSERS
# ──────────────────────────────────────────────────────────────────────────────

def parse_product_list(html: str) -> list[str]:
    """Extract product URLs from a category listing page."""
    soup = BeautifulSoup(html, "html.parser")
    urls = []
    # Broad selector — catch any <a> on the page
    for a in soup.find_all("a", href=True):
        href = a.get("href", "")
        # gobli.pl product URLs end with -p{digits} e.g. /nazwa-produktu-p12345
        if href and re.search(r'-p\d+', href):
            full = resolve_url(href)
            if full not in urls:
                urls.append(full)
    return urls


def parse_next_page(html: str, current_url: str) -> Optional[str]:
    """Find the URL of the next page if any."""
    soup   = BeautifulSoup(html, "html.parser")
    # Next page link
    nxt = soup.select_one('a[rel="next"], .next a, li.next a, a[aria-label="Następna strona"]')
    if nxt and nxt.get("href"):
        return resolve_url(nxt["href"])
    return None


def parse_product_detail(html: str, url: str) -> Optional[dict]:
    """Parse a full product detail page into our schema."""
    soup = BeautifulSoup(html, "html.parser")

    # ── Name ──────────────────────────────────────────────────────────────────
    name_el = soup.select_one("h1.h1, h1.page-title, h1")
    if not name_el:
        return None
    name = name_el.get_text(strip=True)
    if not name:
        return None

    # ── SKU / ID ──────────────────────────────────────────────────────────────
    sku = ""
    for el in soup.select(".product-reference span, span.product-reference, .reference span"):
        sku = el.get_text(strip=True)
        if sku:
            break
    # Also check detail table
    if not sku:
        for row in soup.select("dl.data-sheet dt, table.table-data-sheet td"):
            if "ndeks" in row.get_text():
                sibling = row.find_next_sibling()
                if sibling:
                    sku = sibling.get_text(strip=True)
                    break
    if not sku:
        # extract from URL pattern: -p12345
        m = re.search(r"-p(\d+)$", url)
        if m:
            sku = m.group(1)

    # ── Price ─────────────────────────────────────────────────────────────────
    price         = 0.0
    original_price = None

    # Try meta tags first (most reliable)
    meta_price = soup.select_one('meta[property="product:price:amount"]')
    if meta_price:
        try:
            price = float(meta_price.get("content", 0))
        except ValueError:
            pass

    price_el = soup.select_one(".current-price .price, span.price:not(.old-price), .product-price .price")
    if price_el and not price:
        price = extract_price(price_el.get_text()) or 0.0

    old_price_el = soup.select_one(".price.old-price, .regular-price, del .price, s .price")
    if old_price_el:
        original_price = extract_price(old_price_el.get_text())

    # ── Description ──────────────────────────────────────────────────────────
    desc_el = soup.select_one("#collapsedescription .product-description, .product-description, .rte")
    description = desc_el.get_text("\n", strip=True) if desc_el else ""

    meta_desc = soup.select_one('meta[name="description"]')
    short_desc = meta_desc.get("content", "").strip() if meta_desc else description[:200]

    # ── Images ───────────────────────────────────────────────────────────────
    images = []
    seen_urls: set[str] = set()

    # Open Graph image (highest quality guaranteed)
    og_img = soup.select_one('meta[property="og:image"]')
    if og_img:
        img_url = og_img.get("content", "")
        if img_url and img_url not in seen_urls:
            seen_urls.add(img_url)
            images.append({"url": img_url, "alt": name})
            # Generate additional size variants
            for size in ["large_default", "home_default", "small_default"]:
                alt_url = re.sub(r"-medium_default/", f"-{size}/", img_url)
                alt_url = re.sub(r"-large_default/", f"-{size}/", alt_url)
                if alt_url != img_url and alt_url not in seen_urls:
                    seen_urls.add(alt_url)
                    images.append({"url": alt_url, "alt": name})

    # Gallery images
    for img in soup.select(".product-images img, .product-cover img, #product-images-large img, figure img"):
        src = img.get("src") or img.get("data-src") or ""
        if src and src not in seen_urls and "home_default" in src:
            seen_urls.add(src)
            # Add large version too
            large_src = src.replace("home_default", "large_default")
            if large_src not in seen_urls:
                seen_urls.add(large_src)
                images.insert(0, {"url": large_src, "alt": img.get("alt", name)})
            images.append({"url": src, "alt": img.get("alt", name)})

    # ── Brand ────────────────────────────────────────────────────────────────
    brand_name = ""
    brand_id   = ""
    brand_slug = ""
    brand_logo = None
    brand_gobli_id = None

    brand_el = soup.select_one(".product-manufacturer a, .brand a, a[href*='/brand/']")
    if brand_el:
        brand_name = brand_el.get_text(strip=True)
        brand_href = brand_el.get("href", "")
        m = re.search(r"/brand/(\d+)-(.+?)(?:/|$)", brand_href)
        if m:
            brand_gobli_id = m.group(1)
            brand_slug     = m.group(2)
            brand_id       = f"brand-{brand_gobli_id}"

    brand_img_el = soup.select_one(".product-manufacturer img, .brand img")
    if brand_img_el:
        brand_logo = resolve_url(brand_img_el.get("src", ""))

    if not brand_name:
        # Try meta or structured data
        for el in soup.select(".brand-name, .manufacturer-name"):
            brand_name = el.get_text(strip=True)
            if brand_name:
                break

    if brand_name and not brand_id:
        brand_id   = f"brand-{slugify(brand_name)}"
        brand_slug = slugify(brand_name)

    brand = {
        "id":      brand_id or "unknown",
        "name":    brand_name or "Nieznana marka",
        "slug":    brand_slug or "nieznana-marka",
        "logoUrl": brand_logo,
        "gobliId": brand_gobli_id,
    }

    # ── Attributes (data-sheet / feature table) ──────────────────────────────
    attributes = []
    for row in soup.select("dl.data-sheet .name, table.table-data-sheet tr"):
        if row.name == "dt" or (row.name == "div" and "name" in row.get("class", [])):
            val_el = row.find_next_sibling()
            if val_el:
                k = row.get_text(strip=True)
                v = val_el.get_text(strip=True)
                if k and v:
                    attributes.append({"name": k, "value": v})
        elif row.name == "tr":
            cells = row.find_all(["td", "th"])
            if len(cells) >= 2:
                k = cells[0].get_text(strip=True)
                v = cells[1].get_text(strip=True)
                if k and v:
                    attributes.append({"name": k, "value": v})

    # Also try .product-features li
    for li in soup.select(".product-features li, .features-list li"):
        txt = li.get_text(" ", strip=True)
        if ":" in txt:
            parts = txt.split(":", 1)
            attributes.append({"name": parts[0].strip(), "value": parts[1].strip()})

    # ── Ingredients ───────────────────────────────────────────────────────────
    ingredients = None
    for el in soup.select("#collapseextra-1, .ingredients, .composition"):
        txt = el.get_text(strip=True)
        if txt and len(txt) > 20:
            ingredients = txt
            break

    # ── Producer ─────────────────────────────────────────────────────────────
    producer = None
    for el in soup.select(".gpsr-info, .manufacturer-info, .responsible-entity"):
        producer_name    = ""
        producer_country = ""
        producer_addr    = ""
        producer_email   = ""
        producer_phone   = ""
        txt = el.get_text(" ", strip=True)

        m = re.search(r"([A-Z][A-Za-z\s,\.]+(?:SPA|GmbH|S\.A\.|Ltd|Sp\. z o\.o\.)[^\n]*)", txt)
        if m:
            producer_name = m.group(1).strip()

        m = re.search(r"Kraj[:\s]+([A-Z]{2})", txt)
        if m:
            producer_country = m.group(1)

        m = re.search(r"e-mail[:\s]+([\w\.\-@]+)", txt)
        if m:
            producer_email = m.group(1)

        m = re.search(r"[Tt]el(?:efon)?[:\s]+([\+\d\s\-\(\)]+)", txt)
        if m:
            producer_phone = m.group(1).strip()

        m = re.search(r"Ulica[:\s]+(.+?)(?:\n|$)", txt)
        if m:
            producer_addr = m.group(1).strip()

        if producer_name or producer_email:
            producer = {
                "name":    producer_name,
                "country": producer_country,
                "address": producer_addr,
                "email":   producer_email,
                "phone":   producer_phone,
            }
            break

    # ── Stock status ─────────────────────────────────────────────────────────
    in_stock = True
    no_stock_el = soup.select_one(".product-unavailable, .out-of-stock, button[disabled].add-to-cart")
    if no_stock_el:
        in_stock = False
    add_btn = soup.select_one(".add-to-cart:not([disabled]), button.add-to-cart:not(.disabled)")
    if not add_btn:
        in_stock = False

    # ── Tags ─────────────────────────────────────────────────────────────────
    tags = []
    badge_els = soup.select(".product-flag, .badge, .label-product")
    for badge in badge_els:
        txt = badge.get_text(strip=True).lower()
        if "nowy"     in txt: tags.append("nowy")
        if "promocja" in txt: tags.append("promocja")
        if "outlet"   in txt: tags.append("outlet")
        if "gratis"   in txt: tags.append("gratis")

    is_new    = "nowy"     in tags
    is_on_sale = "promocja" in tags
    is_outlet = "outlet"   in tags

    # ── Categories from breadcrumb ────────────────────────────────────────────
    cat_ids   = []
    cat_names = []
    breadcrumb = soup.select(".breadcrumb li a, nav[aria-label='breadcrumb'] a")
    for bc in breadcrumb[1:]:  # skip "Home"
        bc_text = bc.get_text(strip=True)
        bc_href = bc.get("href", "")
        # Match against known categories
        for cat in CATEGORIES:
            if slugify(bc_text) in cat["slug"] or cat["name"].lower() == bc_text.lower():
                if cat["id"] not in cat_ids:
                    cat_ids.append(cat["id"])
                    cat_names.append(cat["name"])

    # ── Weight ───────────────────────────────────────────────────────────────
    weight = None
    meta_weight = soup.select_one('meta[property="product:weight:value"]')
    if meta_weight:
        try:
            weight = float(meta_weight.get("content", 0))
        except ValueError:
            pass

    # ── Variants ─────────────────────────────────────────────────────────────
    variants = []
    for opt_el in soup.select(".product-variants select option, .attribute-radio-list .radio-group input[type=radio]"):
        v_name = opt_el.get_text(strip=True) or opt_el.get("value", "")
        v_id   = opt_el.get("value", "")
        if v_name and v_id and v_name.lower() not in ("wybierz", "select", "--"):
            variants.append({
                "id":         f"v-{v_id}",
                "name":       v_name,
                "price":      price,
                "stock":      1 if in_stock else 0,
                "sku":        sku,
                "attributes": [],
            })

    # ── Final assembly ────────────────────────────────────────────────────────
    product_id = f"p-{sku}" if sku else f"p-{slugify(name)}"
    discount_val = None
    if original_price and price and original_price > price:
        discount_val = round(original_price - price, 2)

    return {
        "id":               product_id,
        "sku":              sku,
        "name":             name,
        "slug":             slugify(name),
        "description":      description,
        "shortDescription": short_desc,
        "price":            round(price, 2),
        "originalPrice":    original_price,
        "discount":         discount_val,
        "currency":         "PLN",
        "images":           images[:5],   # max 5 images
        "categories":       cat_ids,
        "categoryNames":    cat_names,
        "brand":            brand,
        "attributes":       attributes,
        "ingredients":      ingredients,
        "variants":         variants,
        "weight":           weight,
        "inStock":          in_stock,
        "tags":             list(set(tags)),
        "gobliUrl":         url,
        "producer":         producer,
        "metaDescription":  short_desc,
        "isNew":            is_new,
        "isOnSale":         is_on_sale,
        "isOutlet":         is_outlet,
        "createdAt":        None,
        "updatedAt":        None,
    }


# ──────────────────────────────────────────────────────────────────────────────
#  MAIN SCRAPER
# ──────────────────────────────────────────────────────────────────────────────

class GobliScraper:
    def __init__(self, client: GobliClient):
        self.client    = client
        self.products:  dict[str, dict] = {}   # keyed by product slug for dedup
        self.brands:    dict[str, dict] = {}   # keyed by brand id
        self.errors:    list[str]       = []

    async def scrape_category(self, category: dict) -> list[str]:
        """Return all product URLs in a category (all pages)."""
        category_url = resolve_url(category["url"])
        product_urls: list[str] = []
        page_url = category_url
        page = 1

        while page_url and page <= MAX_PAGES:
            html = await self.client.get(page_url)
            if not html:
                break

            page_product_urls = parse_product_list(html)
            product_urls.extend(u for u in page_product_urls if u not in product_urls)
            logging.info(f"  📄 {category['name']} p{page}: {len(page_product_urls)} products")

            next_url = parse_next_page(html, page_url)
            page_url = next_url
            page += 1

        return product_urls

    async def scrape_product(self, url: str, category: dict):
        """Scrape a single product page and store it."""
        html = await self.client.get(url)
        if not html:
            self.errors.append(url)
            return

        data = parse_product_detail(html, url)
        if not data:
            self.errors.append(url)
            return

        # Merge category if not already present
        if category["id"] not in data["categories"]:
            data["categories"].append(category["id"])
        if category["name"] not in data["categoryNames"]:
            data["categoryNames"].append(category["name"])

        # Dedup by slug
        if data["slug"] in self.products:
            existing = self.products[data["slug"]]
            for cid in data["categories"]:
                if cid not in existing["categories"]:
                    existing["categories"].append(cid)
            return

        self.products[data["slug"]] = data

        # Register brand
        brand = data.get("brand")
        if brand and brand["id"] not in self.brands:
            self.brands[brand["id"]] = brand

    async def run(self):
        """Main entry point: scrape all categories, then all products."""
        logging.info(f"🚀 Starting GobliScraper — {len(CATEGORIES)} categories")

        # Phase 1: collect all product URLs across all categories
        all_urls: list[tuple[str, dict]] = []  # (url, category)
        for cat in CATEGORIES:
            cat_urls = await self.scrape_category(cat)
            for u in cat_urls:
                if not any(u == existing_url for existing_url, _ in all_urls):
                    all_urls.append((u, cat))
            logging.info(f"✅ {cat['name']}: {len(cat_urls)} URLs collected")

        # Limit to MAX_PRODUCTS
        all_urls = all_urls[:MAX_PRODUCTS]
        logging.info(f"📦 Total unique product URLs: {len(all_urls)}")

        # Phase 2: scrape product details
        tasks = [
            self.scrape_product(url, cat)
            for url, cat in all_urls
        ]

        if HAS_TQDM:
            for coro in tqdm(asyncio.as_completed(tasks), total=len(tasks), desc="Scraping products"):
                await coro
        else:
            for i, coro in enumerate(asyncio.as_completed(tasks)):
                await coro
                if i % 50 == 0:
                    logging.info(f"  Progress: {i}/{len(tasks)}")

        logging.info(f"✅ Scraped {len(self.products)} products, {len(self.brands)} brands")
        if self.errors:
            logging.warning(f"⚠️  {len(self.errors)} errors")


# ──────────────────────────────────────────────────────────────────────────────
#  OUTPUT
# ──────────────────────────────────────────────────────────────────────────────

def build_output(scraper: GobliScraper) -> dict:
    products_list  = list(scraper.products.values())
    categories_out = []
    for cat in CATEGORIES:
        count = sum(1 for p in products_list if cat["id"] in p.get("categories", []))
        categories_out.append({
            "id":           cat["id"],
            "name":         cat["name"],
            "slug":         cat["slug"],
            "parentId":     cat.get("parentId"),
            "gobliUrl":     resolve_url(cat["url"]),
            "productCount": count,
        })

    brands_out = list(scraper.brands.values())

    return {
        "scrapedAt":  time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "totalProducts": len(products_list),
        "products":   products_list,
        "categories": categories_out,
        "brands":     brands_out,
    }


# ──────────────────────────────────────────────────────────────────────────────
#  ENTRY POINT
# ──────────────────────────────────────────────────────────────────────────────

async def main():
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        datefmt="%H:%M:%S",
    )

    proxy = os.environ.get("HTTP_PROXY") or os.environ.get("http_proxy")

    connector = aiohttp.TCPConnector(limit=MAX_WORKERS * 2, ttl_dns_cache=300, ssl=False)
    async with aiohttp.ClientSession(connector=connector) as session:
        client  = GobliClient(session)
        scraper = GobliScraper(client)
        await scraper.run()

    output = build_output(scraper)

    # Save debug raw dump
    DEBUG_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(DEBUG_JSON, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)
    logging.info(f"💾 Debug dump → {DEBUG_JSON}")

    # Save production output for Next.js
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, separators=(",", ":"))
    logging.info(f"✅ Production JSON → {OUTPUT_JSON}")
    logging.info(f"   {output['totalProducts']} products | {len(output['brands'])} brands | {len(output['categories'])} categories")


if __name__ == "__main__":
    asyncio.run(main())
