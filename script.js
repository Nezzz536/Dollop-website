/* =========================================================
   Dollop Icecreams & Bake House: script.js
   ---------------------------------------------------------
   Single-file "multi-page" site: pages live in index.html
   as <section class="page" data-page="...">, and this file
   shows/hides them based on the URL hash (#/menu, #/cart…).

   1. Config & data        5. Page renderers
   2. Helpers & storage    6. Forms (cart, bulk, contact)
   3. Cart & favourites    7. Quiz & flavour finder
   4. Router               8. Boot
   ========================================================= */

/* ---------- 1. Config ---------- */
const WHATSAPP_NUMBER = "917977897552";
// TODO: paste Dollop's real Zomato listing link here
const ZOMATO_URL = "https://www.zomato.com/";
const DELIVERY_FEE = 40;          // sample
const FREE_DELIVERY_ABOVE = 799;  // sample
const BULK_NOTICE_DAYS = 3;

/* ---------- Products (sample prices) ----------
   cat: icecream | pops | cookies | bakes | combos
   avail: ok | limited | seasonal | soldout
   moods: chocolatey | fruity | nutty | tangy | different
*/
const PRODUCTS = [
  // ---- Ice creams ----
  {
    id: "kala-khatta-sorbet", cat: "icecream", name: "Kala Khatta Sorbet",
    persona: "The Nostalgic One", quote: "Remember the gola outside school?",
    short: "Tangy jamun sorbet with black salt and a little masala kick.",
    story: "Tangy. Nostalgic. Irresistibly cool. This is the kala khatta gola from outside your school gate, grown up and made with real jamun. It's dairy-free, deep purple and dangerously refreshing. Basically, a solution to every problem.",
    ingredients: "Jamun (black plum) pulp, water, cane sugar, kokum, lime juice, black salt, roasted cumin.",
    allergens: [], diet: { eggless: true, nutFree: true, dairyFree: true },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 249 }, { label: "Big tub", note: "500 ml", price: 449 }],
    color: "#B3426B", tags: ["bestseller"], moods: ["tangy", "fruity"], avail: "ok", rating: 4.9, reviews: 38
  },
  {
    id: "maple-walnut", cat: "icecream", name: "Maple Walnut",
    persona: "The Sophisticated One", quote: "Trust me on this one.",
    traits: ["Knows all the best spots", "Always has a recommendation"],
    short: "Creamy maple ice cream loaded with crunchy toasted walnuts.",
    story: "Creamy maple ice cream with crunchy roasted walnuts and a swirl of pure maple bliss. It knows all the best spots and always has a recommendation. Trust it on this one.",
    ingredients: "Milk, cream, cane sugar, pure maple syrup, roasted walnuts, a pinch of sea salt.",
    allergens: ["Milk", "Tree nuts (walnut)"], diet: { eggless: true, nutFree: false, dairyFree: false },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 299 }, { label: "Big tub", note: "500 ml", price: 549 }],
    color: "#D6B58A", tags: ["bestseller"], moods: ["nutty"], avail: "ok", rating: 4.8, reviews: 31
  },
  {
    id: "mango", cat: "icecream", name: "Mango",
    persona: "The Summer Romantic", quote: "Is it mango season yet?",
    short: "Pure Ratnagiri Alphonso mango, churned while the season lasts.",
    story: "Made with pure Ratnagiri Alphonso mango pulp and not much else. It tastes like May afternoons, sticky fingers and holidays at nani's place. It's here only while the good mangoes are.",
    ingredients: "Alphonso mango pulp (Ratnagiri), milk, cream, cane sugar.",
    allergens: ["Milk"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 279 }, { label: "Big tub", note: "500 ml", price: 499 }],
    color: "#F6C95A", tags: ["seasonal"], moods: ["fruity"], avail: "seasonal", rating: 4.8, reviews: 22
  },
  {
    id: "mango-lassi", cat: "icecream", name: "Mango Lassi",
    persona: "The Desi Chill Pill", quote: "Thoda thanda ho jaaye?",
    short: "Mango + creamy dahi + a whisper of cardamom. Lassi, but make it scoopable.",
    story: "Your favourite Punjabi dhaba lassi, churned into an ice cream. Alphonso mango, thick creamy curd and a whisper of cardamom. Tangy, sweet and very hard to share.",
    ingredients: "Alphonso mango pulp, curd (dahi), milk, cream, cane sugar, green cardamom.",
    allergens: ["Milk"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 279 }, { label: "Big tub", note: "500 ml", price: 499 }],
    color: "#F9D98C", tags: ["new", "seasonal"], moods: ["fruity", "different"], avail: "seasonal", rating: 4.7, reviews: 9
  },
  {
    id: "milk-chocolate-chip", cat: "icecream", name: "Milk Chocolate Chip",
    persona: "The Everyone's Favourite", quote: "I'm happy with whatever.",
    traits: ["Gets along with everyone", "Never starts drama"],
    short: "Creamy milk chocolate ice cream loaded with chocolate chips.",
    story: "Creamy milk chocolate ice cream loaded with chocolate chips. It gets along with everyone, never starts drama and is happy with whatever. The safest choice for a group order (and the most fought over).",
    ingredients: "Milk, cream, cane sugar, milk chocolate, cocoa, chocolate chips (contains soy lecithin).",
    allergens: ["Milk", "Soy"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 279 }, { label: "Big tub", note: "500 ml", price: 499 }],
    color: "#8A5A44", tags: ["bestseller"], moods: ["chocolatey"], avail: "ok", rating: 4.9, reviews: 44
  },
  {
    id: "birthday-party", cat: "icecream", name: "Birthday Party",
    persona: "The Main Character", quote: "It's literally my day.",
    short: "Vanilla cake batter ice cream with sprinkles and crumbled sponge.",
    story: "Vanilla cake-batter ice cream with crumbled sponge and a ridiculous amount of sprinkles. It walks into every room like it's its birthday. Spoiler: it usually is.",
    ingredients: "Milk, cream, cane sugar, vanilla, eggless vanilla sponge (wheat flour, butter, sugar), sugar sprinkles (natural colours).",
    allergens: ["Milk", "Gluten (wheat)"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 299 }, { label: "Big tub", note: "500 ml", price: 549 }],
    color: "#F3B6C6", tags: ["new"], moods: ["different"], avail: "ok", rating: 4.8, reviews: 15
  },
  {
    id: "cookie-and-cream", cat: "icecream", name: "Cookie & Cream",
    persona: "The Loyal Bestie", quote: "I'll always show up.",
    short: "Sweet cream ice cream packed with crushed chocolate cookies.",
    story: "Sweet cream ice cream packed with chunks of chocolate cookie. Reliable, comforting and always there for your 2 AM emotional emergencies.",
    ingredients: "Milk, cream, cane sugar, chocolate sandwich cookies (wheat flour, cocoa, sugar, vegetable fat), vanilla.",
    allergens: ["Milk", "Gluten (wheat)", "Soy"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 289 }, { label: "Big tub", note: "500 ml", price: 529 }],
    color: "#B9B2AA", tags: [], moods: ["chocolatey"], avail: "ok", rating: 4.7, reviews: 19
  },
  {
    id: "popcorn", cat: "icecream", name: "Popcorn",
    persona: "The Movie-Night Planner", quote: "This is what your gf wants btw.",
    short: "Buttery caramel popcorn ice cream with a salty-sweet crunch.",
    story: "Creamy, buttery ice cream infused with real popcorn and topped with caramel popcorn crunch. Salty, sweet and made for movie nights. Small batches only, so grab it while it's here.",
    ingredients: "Milk, cream, cane sugar, popcorn, butter, caramel (sugar, cream), sea salt.",
    allergens: ["Milk"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Regular tub", note: "250 ml", price: 319 }, { label: "Big tub", note: "500 ml", price: 579 }],
    color: "#E8C79A", tags: ["new"], moods: ["different"], avail: "limited", rating: 4.6, reviews: 12
  },

  // ---- Pops ----
  {
    id: "mango-pops", cat: "pops", name: "Mango Pops",
    persona: "The Sunshine Friend", quote: "I brought snacks.",
    traits: ["Brings the good vibes", "Makes everyone feel welcome", "Somehow everyone ends up talking to them"],
    short: "Made from 100% pure Ratnagiri mangoes. That's it. That's the pop.",
    story: "Made from 100% pure Ratnagiri mangoes, frozen on a stick. The Sunshine Friend brings the good vibes, makes everyone feel welcome, and somehow everyone ends up talking to them. Also, they brought snacks.",
    ingredients: "Ratnagiri Alphonso mango pulp (100% pure), a touch of cane sugar.",
    allergens: [], diet: { eggless: true, nutFree: true, dairyFree: true },
    sizes: [{ label: "Single pop", note: "1 pop", price: 119 }, { label: "Box of 4", note: "4 pops", price: 429 }],
    color: "#F6C95A", tags: ["bestseller", "seasonal"], moods: ["fruity"], avail: "ok", rating: 4.9, reviews: 52
  },
  {
    id: "raspberry-pops", cat: "pops", name: "Raspberry Pops",
    persona: "The Chaotic Extrovert", quote: "Wait, one more picture!",
    traits: ["Takes 47 photos", "Makes 12 new friends", "Turns every moment into a memory"],
    short: "100% pure, real-fruit raspberry pop. Loud, tangy, unforgettable.",
    story: "Real raspberries, 100% pure, frozen into a pop that is loud, tangy and impossible to ignore. Takes 47 photos, makes 12 new friends and turns every moment into a memory. Wait, one more picture!",
    ingredients: "Raspberry pulp (real fruit), water, cane sugar, lime juice.",
    allergens: [], diet: { eggless: true, nutFree: true, dairyFree: true },
    sizes: [{ label: "Single pop", note: "1 pop", price: 129 }, { label: "Box of 4", note: "4 pops", price: 469 }],
    color: "#D94A63", tags: ["bestseller"], moods: ["fruity", "tangy"], avail: "ok", rating: 4.8, reviews: 47
  },

  // ---- Cookies ----
  {
    id: "chocolate-chip-cookies", cat: "cookies", name: "Chocolate Chip Cookies",
    persona: "The Comfort Hug", quote: "Just one more. Okay two.",
    short: "Chewy-centre, crisp-edge cookies with generous dark chocolate chips.",
    story: "Brown butter, a chewy middle, crisp edges and more chocolate chips than strictly necessary. Baked fresh for your order and gone faster than you'd like to admit.",
    ingredients: "Wheat flour, brown butter, brown sugar, dark chocolate chips, vanilla, baking soda, sea salt. Eggless.",
    allergens: ["Gluten (wheat)", "Milk", "Soy"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Box of 4", note: "4 cookies", price: 199 }, { label: "Box of 8", note: "8 cookies", price: 379 }],
    color: "#C08A5B", tags: ["bestseller"], moods: ["chocolatey"], avail: "ok", rating: 4.8, reviews: 29
  },
  {
    id: "biscotti", cat: "cookies", name: "Almond Biscotti",
    persona: "The Chai Companion", quote: "Dunk me. Respectfully.",
    short: "Twice-baked almond biscotti made for dunking in chai.",
    story: "Twice-baked, crunchy and studded with almonds. It's made for your 5 PM chai and for anyone who believes in dunking as a lifestyle.",
    ingredients: "Wheat flour, almonds, cane sugar, butter, milk, vanilla, baking powder.",
    allergens: ["Gluten (wheat)", "Tree nuts (almond)", "Milk"], diet: { eggless: true, nutFree: false, dairyFree: false },
    sizes: [{ label: "Pack", note: "200 g", price: 249 }],
    color: "#D9B98F", tags: [], moods: ["nutty"], avail: "soldout", rating: 4.7, reviews: 11
  },

  // ---- Cakes & Bakes ----
  {
    id: "mawa-tea-cake", cat: "bakes", name: "Mawa Tea Cake",
    persona: "The Irani Café Regular", quote: "One cutting and a slice, please.",
    short: "Rich, crumbly mawa loaf with cardamom, a tribute to Irani café tea cakes.",
    story: "Our take on the classic Irani café mawa cake: rich khoya, cardamom and a golden crust. It's soft, crumbly and best with chai. It disappears in about six minutes.",
    ingredients: "Wheat flour, mawa (khoya), butter, cane sugar, milk, green cardamom, baking powder. Eggless.",
    allergens: ["Gluten (wheat)", "Milk"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Loaf", note: "350 g", price: 349 }],
    color: "#C9934F", tags: ["new"], moods: ["different"], avail: "ok", rating: 4.8, reviews: 14
  },
  {
    id: "kalakand", cat: "bakes", name: "Biscoff Kalakand",
    persona: "The Festive Fusion", quote: "Desi at heart, global on Insta.",
    short: "Soft milky kalakand meets crunchy spiced Biscoff. Festive favourite.",
    story: "Classic soft, grainy kalakand topped with spiced Biscoff crumble. It's a festive fusion you can gift to your nani and your Insta-obsessed cousin.",
    ingredients: "Milk, paneer, cane sugar, Biscoff biscuits (wheat flour, sugar, vegetable oil, spices), cardamom.",
    allergens: ["Milk", "Gluten (wheat)", "Soy"], diet: { eggless: true, nutFree: true, dairyFree: false },
    sizes: [{ label: "Box of 6", note: "6 pieces", price: 299 }],
    color: "#B98757", tags: ["seasonal"], moods: ["different"], avail: "seasonal", rating: 4.7, reviews: 10
  },
  {
    id: "dark-chocolate-bark", cat: "bakes", name: "Dark Chocolate Cashew Coconut Bark",
    persona: "The Low-Key Fancy One", quote: "Snap, crunch, no regrets.",
    short: "Dark chocolate bark with roasted cashews and toasted coconut.",
    story: "Dark chocolate poured thick and loaded with roasted cashews and toasted coconut. It snaps, it crunches and it feels fancy without trying too hard.",
    ingredients: "Dark chocolate (cocoa mass, sugar, cocoa butter, soy lecithin), roasted cashews, toasted coconut, sea salt.",
    allergens: ["Tree nuts (cashew)", "Soy", "May contain milk"], diet: { eggless: true, nutFree: false, dairyFree: false },
    sizes: [{ label: "Pack", note: "150 g", price: 279 }],
    color: "#4A2C24", tags: ["new"], moods: ["chocolatey", "nutty"], avail: "ok", rating: 4.8, reviews: 8
  },
  {
    id: "dessert-box", cat: "bakes", name: "Dollop Dessert Box",
    persona: "The Thoughtful Gift", quote: "Send this to someone who owes you a treat.",
    short: "Mawa tea cake, choc chip cookies, cashew bark and kalakand in one pretty box.",
    story: "Our bestselling bakes in one pretty pink box: mawa tea cake, chocolate chip cookies, dark chocolate cashew coconut bark and Biscoff kalakand. Perfect for Rakhi, Diwali, birthdays or 'just because'.",
    ingredients: "See individual bakes: mawa tea cake, chocolate chip cookies, dark chocolate bark, Biscoff kalakand. All eggless.",
    allergens: ["Gluten (wheat)", "Milk", "Tree nuts (cashew)", "Soy"], diet: { eggless: true, nutFree: false, dairyFree: false },
    sizes: [{ label: "Gift box", note: "serves 3–4", price: 899 }],
    color: "#F2B8B0", tags: ["seasonal", "bestseller"], moods: ["chocolatey", "different"], avail: "ok", rating: 4.9, reviews: 21
  },

  // ---- Combos ----
  {
    id: "combo-house-favourites", cat: "combos", ctype: "weekend", name: "The House Favourites Trio",
    persona: "Can't pick? Don't.", short: "Our three most-reordered tubs in one go.",
    contents: [["Milk Chocolate Chip", "250 ml"], ["Kala Khatta Sorbet", "250 ml"], ["Maple Walnut", "250 ml"]],
    sizes: [{ label: "Trio", note: "3 × 250 ml", price: 749 }], mrp: 827,
    story: "Three tubs that cover every mood: chocolatey, tangy and nutty. It's our most-reordered combo for a reason.",
    ingredients: "See individual flavours.", allergens: ["Milk", "Tree nuts (walnut)", "Soy"],
    diet: { eggless: true, nutFree: false, dairyFree: false },
    color: "#D4BFAB", tags: ["bestseller"], moods: [], avail: "ok", rating: 4.9, reviews: 17
  },
  {
    id: "combo-pop-party", cat: "combos", ctype: "party", name: "Pop Duo Party Pack",
    persona: "Sunshine Friend × Chaotic Extrovert", short: "4 Mango Pops + 4 Raspberry Pops. Instant party.",
    contents: [["Mango Pops", "× 4"], ["Raspberry Pops", "× 4"]],
    sizes: [{ label: "Pack of 8", note: "8 pops", price: 829 }], mrp: 898,
    story: "The best duo on our menu, together in one box. Great for small house parties, kids' birthdays and group study sessions that are definitely not just snack breaks.",
    ingredients: "See Mango Pops and Raspberry Pops.", allergens: [],
    diet: { eggless: true, nutFree: true, dairyFree: true },
    color: "#F6C95A", tags: [], moods: [], avail: "ok", rating: 4.8, reviews: 12
  },
  {
    id: "combo-date-night", cat: "combos", ctype: "weekend", name: "Scoop & Cookie Date Night",
    persona: "for two (or one, we don't judge)", short: "2 tubs of your choice + a box of 4 cookies.",
    contents: [["Any 2 regular tubs", "2 × 250 ml"], ["Chocolate Chip Cookies", "Box of 4"]],
    sizes: [{ label: "Date night box", note: "2 tubs + 4 cookies", price: 699 }], mrp: 777,
    story: "Pick any two regular tubs (just mention them in your order notes) plus a box of our chocolate chip cookies. Ice cream sandwiches are strongly encouraged.",
    ingredients: "Depends on the tubs you pick.", allergens: ["Milk", "Gluten (wheat)", "Soy"],
    diet: { eggless: true, nutFree: true, dairyFree: false },
    color: "#C08A5B", tags: ["new"], moods: [], avail: "ok", rating: 4.7, reviews: 6
  },
  {
    id: "combo-celebration", cat: "combos", ctype: "gifting", name: "The Big Celebration Box",
    persona: "for the main-character moments", short: "Dessert Box + 2 big tubs. Birthdays, sorted.",
    contents: [["Dollop Dessert Box", "1 box"], ["Birthday Party", "500 ml"], ["Milk Chocolate Chip", "500 ml"]],
    sizes: [{ label: "Celebration box", note: "serves 8–10", price: 1699 }], mrp: 1947,
    story: "Our full dessert box plus two big tubs. It's built for birthdays, anniversaries and promotions, and serves 8 to 10 people.",
    ingredients: "See individual items.", allergens: ["Milk", "Gluten (wheat)", "Tree nuts (cashew)", "Soy"],
    diet: { eggless: true, nutFree: false, dairyFree: false },
    color: "#F3B6C6", tags: ["seasonal"], moods: [], avail: "ok", rating: 4.9, reviews: 9
  }
];

const CAT_LABEL = { icecream: "Ice Cream", pops: "Ice Cream Pop", cookies: "Cookies", bakes: "Cakes & Bakes", combos: "Combo" };
const AVAIL = {
  ok: { cls: "avail-ok", text: "Available" },
  limited: { cls: "avail-limited", text: "Limited batch" },
  seasonal: { cls: "avail-seasonal", text: "Seasonal" },
  soldout: { cls: "avail-soldout", text: "Sold out this batch" }
};

// Sample reviews (clearly labelled as samples in the UI)
const REVIEWS = [
  { name: "Riya", area: "Mira Road", stars: 5, item: "Kala Khatta Sorbet", text: "Tastes exactly like the kala khatta gola from school, but fancy. Ordered twice in one week and I regret nothing." },
  { name: "Aditya", area: "Bhayandar", stars: 5, item: "Pop party pack", text: "Ordered 40 pops for our office party. Filled the form, got a quote on WhatsApp the same evening, delivered on time and perfectly frozen." },
  { name: "Sneha", area: "Hatkesh", stars: 5, item: "Maple Walnut", text: "You can actually SEE the walnuts. My dad asked for the brand name. Highest honour in our house." },
  { name: "Farhan", area: "Mira Road East", stars: 5, item: "Dessert Box", text: "Gifted the dessert box for Rakhi. The mawa cake disappeared in about six minutes. The box is so cute too." },
  { name: "Kavya", area: "Kandivali", stars: 4, item: "Mango Pops", text: "Wish I could get it same day, but honestly the 24-hour wait is worth it. Mango pop = pure mango, no weird aftertaste." },
  { name: "Ishaan", area: "Dahisar", stars: 5, item: "Birthday Party", text: "Birthday Party ice cream is instant serotonin. The sprinkles are not just for show." }
];

const INSTA = [
  { caption: "Basic human needs: 1. Air 2. Water 3. ____", img: "insta-1.png", color: "#8A5A44" },
  { caption: "girl grip 💅", img: "insta-2.png", color: "#D94A63" },
  { caption: "POV: all the Dollop flavours got invited to a party", img: "insta-3.png", color: "#CDEBD3" },
  { caption: "me cutting sugar", img: "insta-4.png", color: "#F6C95A" },
  { caption: "The only way to shut me up", img: "insta-5.png", color: "#5D3B2F" },
  { caption: "Send this to someone who owes you a treat", img: "insta-6.png", color: "#F2B8B0" }
];

/* Hide broken images so the colour-block placeholder shows through.
   Registered immediately so it also catches images that fail before the page finishes loading. */
document.addEventListener("error", e => {
  if (e.target.tagName !== "IMG") return;
  e.target.classList.add("img-missing");
  hideMissingThumb(e.target);
}, true);

// Extra product photos (-2, -3) are optional: drop the thumbnail if the file isn't there
function hideMissingThumb(img) {
  const thumb = img.closest(".pd-thumb");
  if (!thumb || thumb.dataset.first) return;
  thumb.hidden = true;
  const row = thumb.parentElement;
  if (row.querySelectorAll(".pd-thumb:not([hidden])").length < 2) row.hidden = true;
}

/* ---------- 2. Helpers & storage ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const getP = id => PRODUCTS.find(p => p.id === id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const imgPath = p => `images/${p.id}.png`;

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage unavailable: keep in memory */ } }
};

const state = {
  cart: store.get("dollop_cart", []),        // [{ id, size, qty }]
  favs: store.get("dollop_favs", []),        // [id]
  lastOrder: store.get("dollop_last", null), // { items, date }
  menu: { cat: "all", q: "", diet: new Set() },
  icMood: "all",
  comboType: "all"
};

// Dates: everything is a 24h pre-order
function addDays(n) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
function isoDate(d) { const off = d.getTimezoneOffset(); return new Date(d - off * 60000).toISOString().slice(0, 10); }
function niceDate(d, long = false) {
  return d.toLocaleDateString("en-IN", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" });
}

// Colour-block placeholder; the real photo covers it once it exists in /images
function ph(src, alt, color, label, cls = "") {
  return `<div class="ph ${cls}" style="--ph:${color}"><span class="ph-label">${esc(label)}</span><img src="${src}" alt="${esc(alt)}" loading="lazy"></div>`;
}

const heartSVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.8 6.4 4.5c2-.2 3.6.9 4.6 2.4 1-1.5 2.6-2.6 4.6-2.4 3.4.3 5.2 3.7 3.6 6.9C19 15.6 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;

function toast(msg, withLink = true) {
  const t = $("#toast");
  t.innerHTML = `<span>${msg}</span>${withLink ? '<a href="#/cart">View order →</a>' : ""}`;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2800);
}

function confetti(x, y, n = 14) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#E0485F", "#FEE5AE", "#CDEBD3", "#3D2352", "#F6C95A"];
  for (let i = 0; i < n; i++) {
    const b = document.createElement("span");
    b.className = "confetti-bit";
    b.style.left = x + "px"; b.style.top = y + "px";
    b.style.background = colors[i % colors.length];
    b.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
    b.style.setProperty("--dy", (Math.random() * -140 - 20) + "px");
    b.style.setProperty("--rot", (Math.random() * 540) + "deg");
    if (i % 3 === 0) b.style.borderRadius = "50%";
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 950);
  }
}

function waLink(text) { return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`; }
function openWhatsApp(text) { window.open(waLink(text), "_blank", "noopener"); }

/* ---------- 3. Cart & favourites ---------- */
const cartKey = (id, size) => `${id}|${size}`;
const lineTotal = item => getP(item.id).sizes[item.size].price * item.qty;
const cartCount = () => state.cart.reduce((s, i) => s + i.qty, 0);
const cartSubtotal = () => state.cart.reduce((s, i) => s + lineTotal(i), 0);
const deliveryFee = sub => (sub === 0 || sub >= FREE_DELIVERY_ABOVE) ? 0 : DELIVERY_FEE;

function saveCart() { store.set("dollop_cart", state.cart); updateCartUI(); }

function addToCart(id, size = 0, qty = 1, origin) {
  const p = getP(id);
  if (!p || p.avail === "soldout") return;
  const existing = state.cart.find(i => cartKey(i.id, i.size) === cartKey(id, size));
  if (existing) existing.qty = Math.min(existing.qty + qty, 50);
  else state.cart.push({ id, size, qty });
  saveCart();
  const badge = $("#cartCount");
  badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
  toast(`<strong>${esc(p.name)}</strong> added ✦`);
  if (origin) {
    const r = origin.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2);
    const old = origin.textContent;
    origin.classList.add("added"); origin.textContent = "Added ✓";
    setTimeout(() => { origin.classList.remove("added"); origin.textContent = old; }, 1200);
  }
}

function setQty(key, qty) {
  const item = state.cart.find(i => cartKey(i.id, i.size) === key);
  if (!item) return;
  if (qty <= 0) state.cart = state.cart.filter(i => i !== item);
  else item.qty = Math.min(qty, 50);
  saveCart();
  if (currentRoute().page === "cart") renderCart();
}

function updateCartUI() {
  const count = cartCount(), sub = cartSubtotal();
  const badge = $("#cartCount");
  badge.textContent = count;
  badge.dataset.zero = count === 0;
  $("#cartBtn").setAttribute("aria-label", `Your order, ${count} item${count === 1 ? "" : "s"}`);
  const sticky = $("#stickyCart");
  const onCart = currentRoute().page === "cart";
  sticky.hidden = count === 0 || onCart;
  document.body.classList.toggle("has-sticky", !sticky.hidden);
  $("#stickyCount").textContent = `${count} item${count === 1 ? "" : "s"}`;
  $("#stickyTotal").textContent = money(sub);
}

function toggleFav(id, btn) {
  const on = !state.favs.includes(id);
  state.favs = on ? [...state.favs, id] : state.favs.filter(f => f !== id);
  store.set("dollop_favs", state.favs);
  $$(`[data-fav="${id}"]`).forEach(b => {
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", `${on ? "Remove" : "Save"} ${getP(id).name} ${on ? "from" : "to"} favourites`);
  });
  if (btn) { btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop"); }
  toast(on ? "Saved to favourites ♥" : "Removed from favourites", false);
  if (state.menu.cat === "favs" && currentRoute().page === "menu") renderMenu();
  renderReorder();
}

/* ---------- Product card ---------- */
function badgesHTML(p) {
  const b = [];
  if (p.tags.includes("new")) b.push('<span class="badge badge-new">New</span>');
  if (p.tags.includes("bestseller")) b.push('<span class="badge badge-best">Best seller</span>');
  if (p.tags.includes("seasonal")) b.push('<span class="badge badge-season">Seasonal</span>');
  if (p.mrp) b.push(`<span class="badge badge-save">Save ${money(p.mrp - p.sizes[0].price)}</span>`);
  return b.slice(0, 2).join("");
}

function cardHTML(p) {
  const s = p.sizes[0];
  const fav = state.favs.includes(p.id);
  const a = AVAIL[p.avail];
  const button = p.avail === "soldout"
    ? `<a class="add-btn ask" href="${waLink(`Hi Dollop! When is ${p.name} back in stock?`)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none">Ask when it's back</a>`
    : `<button class="add-btn" data-add="${p.id}" aria-label="Add ${esc(p.name)} (${esc(s.note)}) to order">Add +</button>`;
  return `
  <article class="card">
    <div class="card-badges">${badgesHTML(p)}</div>
    <button class="fav-btn" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${fav ? "Remove" : "Save"} ${esc(p.name)} ${fav ? "from" : "to"} favourites">${heartSVG}</button>
    <a href="#/product/${p.id}" class="card-media" tabindex="-1" aria-hidden="true">${ph(imgPath(p), p.name, p.color, p.id + ".png")}</a>
    <div class="card-body">
      ${p.persona ? `<p class="card-persona">${esc(p.persona)}</p>` : ""}
      <h3 class="card-title"><a href="#/product/${p.id}">${esc(p.name)}</a></h3>
      <p class="card-desc">${esc(p.short)}</p>
      <div class="card-meta">
        <span class="avail ${a.cls}">${a.text}</span>
        <span class="rating">★ ${p.rating} <span>(${p.reviews})</span></span>
      </div>
      <div class="card-foot">
        <p class="price">${money(s.price)}${p.mrp ? `<s>${money(p.mrp)}</s>` : ""}<small>${esc(s.label)} · ${esc(s.note)}</small></p>
        ${button}
      </div>
    </div>
  </article>`;
}

function renderGrid(el, list) { el.innerHTML = list.map(cardHTML).join(""); }

/* ---------- 4. Router ---------- */
const PAGES = ["home", "menu", "ice-creams", "product", "explore", "combos", "party", "story", "contact", "cart"];
const NAV_OF = { menu: "menu", "ice-creams": "menu", product: "menu", combos: "menu", cart: "", explore: "explore", party: "party", story: "story", contact: "contact" };

function currentRoute() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const page = PAGES.includes(parts[0]) ? parts[0] : "home";
  return { page, param: parts[1] };
}

let pendingScroll = null;

function router() {
  const { page, param } = currentRoute();
  $$(".page").forEach(s => s.classList.toggle("is-active", s.dataset.page === page));
  $$(".main-nav a[data-nav]").forEach(a => a.classList.toggle("is-active", a.dataset.nav === NAV_OF[page]));
  closeNav();

  let title = $(`.page[data-page="${page}"]`).dataset.title;
  switch (page) {
    case "home": renderHome(); break;
    case "menu":
      state.menu.cat = ["icecream", "pops", "cookies", "bakes", "combos", "favs"].includes(param) ? param : "all";
      renderMenu(); break;
    case "ice-creams": renderIceCreams(); break;
    case "product": {
      const p = getP(param);
      renderProduct(p);
      if (p) title = p.name;
      break;
    }
    case "explore": renderExplore(); break;
    case "combos": renderCombos(); break;
    case "party": renderPartyEstimate(); break;
    case "cart": renderCart(); break;
  }
  document.title = `${title} · Dollop Icecreams & Bake House`;
  updateCartUI();

  if (pendingScroll) {
    const id = pendingScroll; pendingScroll = null;
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  observeReveals();
}

/* Mobile nav */
function closeNav() {
  $("#mainNav").classList.remove("open");
  $("#navToggle").setAttribute("aria-expanded", "false");
  $("#navToggle").setAttribute("aria-label", "Open menu");
  document.body.classList.remove("nav-open");
}

/* ---------- 5. Page renderers ---------- */
function setEarliestDates() {
  const t = addDays(1);
  $$(".js-earliest").forEach(e => e.textContent = niceDate(t));
  $$(".js-earliest-long").forEach(e => e.textContent = niceDate(t, true));
  $$(".js-zomato").forEach(a => a.href = ZOMATO_URL);
  $("#year").textContent = new Date().getFullYear();
}

/* Home */
function renderHome() {
  renderGrid($("#homeBestsellers"), ["mango-pops", "raspberry-pops", "kala-khatta-sorbet", "milk-chocolate-chip"].map(getP));
  const personas = ["mango-pops", "raspberry-pops", "maple-walnut", "milk-chocolate-chip"].map(getP);
  const bg = ["#FEE5AE", "#F8D3D9", "#E7DDD5", "#D4BFAB"];
  $("#homePersonas").innerHTML = personas.map((p, i) => `
    <a class="persona-card" href="#/product/${p.id}" style="background:${bg[i]}">
      ${ph(imgPath(p), p.name, p.color, p.id + ".png")}
      <span class="persona-sub">${esc(p.name)}</span>
      <h3 class="persona-title">${esc(p.persona)}</h3>
      <ul class="persona-traits">${(p.traits || []).slice(0, 2).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <span class="persona-quote">"${esc(p.quote)}"</span>
    </a>`).join("");
  $("#homeReviews").innerHTML = REVIEWS.map(reviewHTML).join("");
  $("#instaGrid").innerHTML = INSTA.map(t => `
    <a class="insta-tile" href="https://www.instagram.com/dollopofficial_/" target="_blank" rel="noopener" aria-label="Instagram post: ${esc(t.caption)}">
      ${ph("images/" + t.img, t.caption, t.color, t.img)}
      <span class="insta-caption">${esc(t.caption)}</span>
    </a>`).join("");
  renderReorder();
}

function reviewHTML(r) {
  return `<figure class="review">
    <div class="review-stars" aria-label="${r.stars} out of 5 stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
    <blockquote class="review-text" style="margin:.5rem 0 .8rem">"${esc(r.text)}"</blockquote>
    <figcaption class="review-who">${esc(r.name)} <span>· ${esc(r.area)}</span><div class="review-tag muted">Ordered: ${esc(r.item)}</div></figcaption>
  </figure>`;
}

/* Favourites + quick reorder strip (home) */
function renderReorder() {
  const strip = $("#reorderStrip");
  if (!strip) return;
  const favs = state.favs.map(getP).filter(Boolean);
  const last = state.lastOrder;
  strip.hidden = !favs.length && !last;
  if (strip.hidden) return;

  const lastBtn = $("#reorderLastBtn");
  if (last && last.items.length) {
    lastBtn.hidden = false;
    const n = last.items.reduce((s, i) => s + i.qty, 0);
    $("#reorderLastText").textContent = `Last order (${niceDate(new Date(last.date))}): ` +
      last.items.map(i => `${getP(i.id)?.name} × ${i.qty}`).join(", ") + ` · ${n} item${n === 1 ? "" : "s"}`;
  } else { lastBtn.hidden = true; $("#reorderLastText").textContent = "Your saved favourites, one tap away."; }

  $("#reorderFavs").innerHTML = favs.map(p => `
    <div class="mini-card">
      ${ph(imgPath(p), p.name, p.color, "")}
      <div><a href="#/product/${p.id}">${esc(p.name)}</a><span class="mini-price">${money(p.sizes[0].price)} · ${esc(p.sizes[0].note)}</span></div>
      ${p.avail === "soldout" ? "" : `<button class="add-btn" data-add="${p.id}" aria-label="Add ${esc(p.name)} to order">+</button>`}
    </div>`).join("") || `<p class="small muted">Tap the ♥ on any treat to save it here.</p>`;
}

/* Menu */
function renderMenu() {
  const { cat, q, diet } = state.menu;
  $$("#menuTabs .tab").forEach(t => {
    const on = t.dataset.cat === cat;
    t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on);
  });
  let list = PRODUCTS.filter(p => {
    if (cat === "favs") return state.favs.includes(p.id);
    return cat === "all" || p.cat === cat;
  });
  if (q) {
    const s = q.toLowerCase();
    list = list.filter(p => [p.name, p.persona, p.short, p.ingredients, CAT_LABEL[p.cat]].join(" ").toLowerCase().includes(s));
  }
  diet.forEach(d => { list = list.filter(p => p.diet && p.diet[d]); });

  renderGrid($("#menuGrid"), list);
  const empty = list.length === 0;
  $("#menuEmpty").hidden = !empty;
  $("#menuEmptyText").textContent = cat === "favs" && !state.favs.length && !q && !diet.size
    ? "No favourites yet. Tap the ♥ on any treat to save it for quick reordering."
    : "No treats match that. Try another search or clear the filters.";
  $("#menuCount").textContent = `${list.length} treat${list.length === 1 ? "" : "s"}`;
}

/* Ice creams category */
function renderIceCreams() {
  $$("#icFilters .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.mood === state.icMood));
  const list = PRODUCTS.filter(p => p.cat === "icecream" && (state.icMood === "all" || p.moods.includes(state.icMood)));
  renderGrid($("#icGrid"), list);
}

/* Product detail */
function renderProduct(p) {
  const view = $("#productView");
  if (!p) {
    view.innerHTML = `<div class="empty-state"><p class="hand big">this scoop melted 🫠</p><p>We couldn't find that product.</p><a class="btn btn-plum" href="#/menu">Back to the menu</a></div>`;
    return;
  }
  const a = AVAIL[p.avail];
  const fav = state.favs.includes(p.id);
  const catLink = p.cat === "icecream" ? "#/ice-creams" : p.cat === "combos" ? "#/combos" : `#/menu/${p.cat}`;
  const allergens = p.allergens.length
    ? p.allergens.map(x => `<span class="allergen warn">Contains: ${esc(x)}</span>`).join("")
    : `<span class="allergen ok">No major allergens</span>`;
  const dietTags = [
    p.diet.eggless && '<span class="allergen ok">Eggless</span>',
    p.diet.nutFree && '<span class="allergen ok">Nut-free</span>',
    p.diet.dairyFree && '<span class="allergen ok">Dairy-free</span>',
    '<span class="allergen ok">100% veg</span>'
  ].filter(Boolean).join("");
  const thumbs = [imgPath(p), `images/${p.id}-2.png`, `images/${p.id}-3.png`];
  const reviews = REVIEWS.filter(r => r.item.toLowerCase().includes(p.name.toLowerCase().split(" ")[0])).concat(REVIEWS).slice(0, 3);
  const dist = [78, 16, 4, 1, 1];
  const related = PRODUCTS.filter(x => x.id !== p.id && x.avail !== "soldout" &&
    (x.cat === p.cat || x.moods.some(m => p.moods.includes(m)))).slice(0, 4);

  view.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb" style="margin-top:1.5rem">
      <a href="#/home">Home</a><span>/</span><a href="#/menu">Menu</a><span>/</span>
      <a href="${catLink}">${CAT_LABEL[p.cat]}</a><span>/</span><span aria-current="page">${esc(p.name)}</span>
    </nav>
    <div class="pd">
      <div class="pd-gallery">
        <div class="pd-main ph" id="pdMain" style="--ph:${p.color}">
          <span class="ph-label">${p.id}.png</span>
          <img src="${thumbs[0]}" alt="${esc(p.name)}">
          <div class="card-badges">${badgesHTML(p)}</div>
        </div>
        <div class="pd-thumbs" role="group" aria-label="Product photos">
          ${thumbs.map((src, i) => `<button class="pd-thumb ph ${i === 0 ? "is-active" : ""}" ${i === 0 ? 'data-first="1"' : ""} style="--ph:${p.color}" data-thumb="${src}" aria-label="Photo ${i + 1}">
            <span class="ph-label">${src.replace("images/", "")}</span><img src="${src}" alt="" loading="lazy"></button>`).join("")}
        </div>
      </div>

      <div class="pd-info">
        ${p.persona ? `<p class="pd-persona">${esc(p.persona)}</p>` : ""}
        <h1 class="h1">${esc(p.name)}</h1>
        ${p.quote ? `<p class="pd-tagline">"${esc(p.quote)}"</p>` : ""}
        <div class="pd-row">
          <span class="rating">★ ${p.rating} <span>(${p.reviews} reviews)</span></span>
          <span class="avail ${a.cls}">${a.text}</span>
        </div>
        <p>${esc(p.story)}</p>

        ${p.contents ? `<ul class="combo-contents">${p.contents.map(c => `<li><span>${esc(c[0])}</span><span>${esc(c[1])}</span></li>`).join("")}</ul>` : ""}

        <fieldset class="size-options" style="border:0;padding:0" ${p.sizes.length === 1 ? "hidden" : ""}>
          <legend class="sr-only">Choose a size</legend>
          ${p.sizes.map((s, i) => `<label class="size-opt"><input type="radio" name="pdSize" value="${i}" ${i === 0 ? "checked" : ""}>
            <span><strong>${esc(s.label)} · ${money(s.price)}</strong>${esc(s.note)}</span></label>`).join("")}
        </fieldset>

        <div class="pd-row">
          <p class="pd-price" id="pdPrice">${money(p.sizes[0].price)} <small>${esc(p.sizes[0].note)}${p.mrp ? ` · <s>${money(p.mrp)}</s>` : ""} · sample price</small></p>
        </div>

        ${p.avail === "soldout" ? `
          <div class="buy-row">
            <a class="btn btn-rasp btn-lg" href="${waLink(`Hi Dollop! When is ${p.name} back in stock?`)}" target="_blank" rel="noopener">Ask on WhatsApp when it's back</a>
          </div>` : `
          <div class="buy-row">
            <div class="stepper" aria-label="Quantity">
              <button type="button" id="pdMinus" aria-label="Decrease quantity">−</button>
              <output id="pdQty" aria-live="polite">1</output>
              <button type="button" id="pdPlus" aria-label="Increase quantity">+</button>
            </div>
            <button class="btn btn-plum btn-lg" id="pdAdd">Add to order · <span id="pdAddTotal">${money(p.sizes[0].price)}</span></button>
            <button class="fav-btn" style="position:static;width:52px;height:52px" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${fav ? "Remove" : "Save"} ${esc(p.name)} ${fav ? "from" : "to"} favourites">${heartSVG}</button>
          </div>
          <p class="pd-delivery">🛵 Order today → delivered from <strong>${niceDate(addDays(1))}</strong>. <a href="#/contact">Delivery areas</a></p>`}

        <div class="pd-note">
          <span class="sticker sticker-mango">✦</span>
          <p><strong>No artificial flavouring. No preservatives.</strong> Made fresh for your order, which is why we need 24 hours.</p>
        </div>

        <div class="accordion">
          <details open>
            <summary>Ingredients &amp; allergens</summary>
            <div><p>${esc(p.ingredients)}</p>
              <div class="allergen-list">${allergens}</div>
              <div class="allergen-list">${dietTags}</div>
              <p class="small muted" style="margin-top:.6rem">Made in a kitchen that also handles milk, nuts, gluten and soy.</p>
            </div>
          </details>
          <details>
            <summary>Storage &amp; shelf life</summary>
            <div><p>${p.cat === "icecream" || p.cat === "pops" ? "Keep frozen at −18°C. Best within 7 days. Let it sit for 3–4 minutes before scooping." : p.cat === "combos" ? "Freeze the tubs as soon as they arrive. Bakes stay at room temperature, airtight, for up to 3 days." : "Store airtight at room temperature. Best within 3–4 days (it won't last that long)."}</p></div>
          </details>
          <details>
            <summary>Delivery &amp; pre-order</summary>
            <div><p>All orders need 24 hours. We deliver around Mira Road and Bhayandar in insulated packaging. Pay by UPI once we confirm on WhatsApp. Ordering for 10+ people? Use <a href="#/party">Party &amp; Bulk</a>.</p></div>
          </details>
        </div>
      </div>
    </div>

    <section class="pd-reviews" aria-labelledby="pdRevH">
      <div>
        <h2 class="h3" id="pdRevH">Reviews</h2>
        <p class="score-big">${p.rating}</p>
        <p class="review-stars" aria-hidden="true">★★★★★</p>
        <p class="small muted">${p.reviews} ratings · sample data</p>
        <div class="bars">${dist.map((w, i) => `<div class="bar"><span>${5 - i}★</span><i style="--w:${w}%"></i><span>${w}%</span></div>`).join("")}</div>
      </div>
      <div><p class="sample-note">Sample reviews</p>${reviews.map(reviewHTML).join("")}</div>
    </section>

    <section class="section-tight" aria-labelledby="pdAlsoH" style="padding-bottom:4rem">
      <div class="section-head split"><h2 class="h2" id="pdAlsoH">You might also like</h2><a class="link-arrow" href="#/menu">Full menu →</a></div>
      <div class="grid grid-4">${related.map(cardHTML).join("")}</div>
    </section>`;

  if (p.avail === "soldout") return;
  // Product interactions
  let qty = 1, size = 0;
  const upd = () => {
    const s = p.sizes[size];
    $("#pdQty").textContent = qty;
    $("#pdPrice").innerHTML = `${money(s.price)} <small>${esc(s.note)}${p.mrp ? ` · <s>${money(p.mrp)}</s>` : ""} · sample price</small>`;
    $("#pdAddTotal").textContent = money(s.price * qty);
  };
  $("#pdMinus").onclick = () => { qty = Math.max(1, qty - 1); upd(); };
  $("#pdPlus").onclick = () => { qty = Math.min(20, qty + 1); upd(); };
  $$('input[name="pdSize"]', view).forEach(r => r.onchange = () => { size = +r.value; upd(); });
  $("#pdAdd").onclick = e => { addToCart(p.id, size, qty, e.currentTarget); };
}

/* Explore */
function renderExplore() {
  const list = tag => PRODUCTS.filter(p => p.tags.includes(tag));
  renderGrid($("#exploreBest"), list("bestseller"));
  renderGrid($("#exploreNew"), list("new"));
  renderGrid($("#exploreSeasonal"), list("seasonal"));
  if (!$("#quizBox").dataset.ready) renderQuizIntro();
}

/* Combos */
function renderCombos() {
  $$("#comboTabs .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.ctype === state.comboType));
  const list = PRODUCTS.filter(p => p.cat === "combos" && (state.comboType === "all" || p.ctype === state.comboType));
  $("#comboGrid").innerHTML = list.map(p => `
    <article class="card combo-card">
      <div class="card-badges">${badgesHTML(p)}</div>
      <a href="#/product/${p.id}" class="card-media" tabindex="-1" aria-hidden="true">${ph(imgPath(p), p.name, p.color, p.id + ".png")}</a>
      <div class="card-body">
        <p class="card-persona">${esc(p.persona)}</p>
        <h3 class="card-title"><a href="#/product/${p.id}">${esc(p.name)}</a></h3>
        <p class="card-desc" style="display:block">${esc(p.short)}</p>
        <ul class="combo-contents">${p.contents.map(c => `<li><span>${esc(c[0])}</span><span>${esc(c[1])}</span></li>`).join("")}</ul>
        <div class="card-foot">
          <p class="price">${money(p.sizes[0].price)}<s>${money(p.mrp)}</s><small>You save ${money(p.mrp - p.sizes[0].price)} · sample</small></p>
          <button class="add-btn" data-add="${p.id}" aria-label="Add ${esc(p.name)} to order">Add combo +</button>
        </div>
      </div>
    </article>`).join("");
}

/* Cart */
function renderCart() {
  const empty = state.cart.length === 0;
  $("#cartEmpty").hidden = !empty;
  $("#cartLayout").hidden = empty;
  if (empty) return;

  $("#cartItems").innerHTML = state.cart.map(i => {
    const p = getP(i.id), s = p.sizes[i.size], key = cartKey(i.id, i.size);
    return `<li class="cart-item">
      ${ph(imgPath(p), p.name, p.color, "")}
      <div>
        <a class="ci-name" href="#/product/${p.id}">${esc(p.name)}</a>
        <span class="ci-size">${esc(s.label)} · ${esc(s.note)} · ${money(s.price)} each</span>
        <div class="ci-controls">
          <div class="stepper sm" aria-label="Quantity for ${esc(p.name)}">
            <button type="button" data-qty="${key}" data-delta="-1" aria-label="Decrease">−</button>
            <span class="qty">${i.qty}</span>
            <button type="button" data-qty="${key}" data-delta="1" aria-label="Increase">+</button>
          </div>
          <button class="btn-text" data-remove="${key}">Remove</button>
        </div>
      </div>
      <p class="ci-price">${money(lineTotal(i))}</p>
    </li>`;
  }).join("");

  const sub = cartSubtotal(), fee = deliveryFee(sub);
  $("#sumCount").textContent = cartCount();
  $("#sumSubtotal").textContent = money(sub);
  $("#sumDelivery").textContent = fee ? money(fee) : "Free 🎉";
  $("#sumTotal").textContent = money(sub + fee);
}

/* ---------- 6. Forms ---------- */
function markInvalid(fields) {
  let first = null;
  fields.forEach(([el, ok]) => {
    el.classList.toggle("invalid", !ok);
    el.setAttribute("aria-invalid", !ok);
    if (!ok && !first) first = el;
  });
  if (first) first.focus();
  return !first;
}
const validPhone = v => /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").slice(-10));

function placeOrder() {
  const err = $("#checkoutError");
  if (!state.cart.length) return;
  const f = { name: $("#oName"), phone: $("#oPhone"), date: $("#oDate"), slot: $("#oSlot"), addr: $("#oAddress"), notes: $("#oNotes") };
  const minDate = isoDate(addDays(1));
  const pickup = f.slot.value === "Self pick-up";
  const ok = markInvalid([
    [f.name, f.name.value.trim().length > 1],
    [f.phone, validPhone(f.phone.value)],
    [f.date, f.date.value && f.date.value >= minDate],
    [f.addr, pickup || f.addr.value.trim().length > 5]
  ]);
  if (!ok) {
    err.hidden = false;
    err.textContent = f.date.value && f.date.value < minDate
      ? `Orders need 24 hours. The earliest date is ${niceDate(addDays(1))}.`
      : "Please fill in your name, a 10-digit phone number, a delivery date and an address.";
    return;
  }
  err.hidden = true;

  const sub = cartSubtotal(), fee = deliveryFee(sub);
  const lines = state.cart.map((i, n) => {
    const p = getP(i.id), s = p.sizes[i.size];
    return `${n + 1}. ${p.name} (${s.label}, ${s.note}) × ${i.qty} = ${money(lineTotal(i))}`;
  });
  const when = new Date(f.date.value + "T00:00");
  const msg = [
    "Hi Dollop! 🍨 I'd like to place an order:",
    "",
    ...lines,
    "",
    `Subtotal: ${money(sub)}`,
    `Delivery: ${fee ? money(fee) : "Free"}`,
    `*Total: ${money(sub + fee)}*`,
    "",
    `Name: ${f.name.value.trim()}`,
    `Phone: ${f.phone.value.trim()}`,
    `Date: ${niceDate(when, true)} (${f.slot.value})`,
    pickup ? "Pick-up from Hatkesh, Mira Road" : `Address: ${f.addr.value.trim()}`,
    f.notes.value.trim() ? `Notes: ${f.notes.value.trim()}` : "",
    "",
    "(Sent from the Dollop website)"
  ].filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n");

  state.lastOrder = { items: state.cart.map(i => ({ ...i })), date: Date.now() };
  store.set("dollop_last", state.lastOrder);
  const r = $("#placeOrder").getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top, 28);
  openWhatsApp(msg);
  toast("Opening WhatsApp… your order is saved for quick reorder ♥", false);
}

function setupBulkForm() {
  const form = $("#bulkForm");
  const minDate = isoDate(addDays(BULK_NOTICE_DAYS));
  $("#bDate").min = minDate;
  $("#bDateHint").textContent = `(earliest: ${niceDate(addDays(BULK_NOTICE_DAYS))})`;
  const flavours = PRODUCTS.filter(p => p.cat === "icecream" || p.cat === "pops" || p.id === "dessert-box" || p.id === "chocolate-chip-cookies");
  $("#bFlavours").innerHTML = flavours.map(p => `<label><input type="checkbox" name="flavour" value="${esc(p.name)}"><span>${esc(p.name)}</span></label>`).join("");

  form.addEventListener("submit", e => {
    e.preventDefault();
    const g = id => $("#" + id);
    const err = $("#bulkError");
    const guests = +g("bGuests").value;
    const ok = markInvalid([
      [g("bName"), g("bName").value.trim().length > 1],
      [g("bPhone"), validPhone(g("bPhone").value)],
      [g("bEvent"), !!g("bEvent").value],
      [g("bDate"), g("bDate").value && g("bDate").value >= minDate],
      [g("bGuests"), guests >= 10]
    ]);
    if (!ok) {
      err.hidden = false;
      err.textContent = g("bDate").value && g("bDate").value < minDate
        ? `Bulk orders need at least ${BULK_NOTICE_DAYS} days. The earliest date is ${niceDate(addDays(BULK_NOTICE_DAYS))}.`
        : g("bGuests").value && guests < 10 ? "Bulk orders start at 10 guests. For smaller orders, use the regular menu." : "Please fill in the required fields (marked *).";
      return;
    }
    err.hidden = true;
    const picked = $$('input[name="flavour"]:checked').map(i => i.value);
    const msg = [
      "Hi Dollop! 🎉 Bulk / party order enquiry:",
      "",
      `Name: ${g("bName").value.trim()}`,
      `Phone: ${g("bPhone").value.trim()}`,
      `Event: ${g("bEvent").value}`,
      `Date: ${niceDate(new Date(g("bDate").value + "T00:00"), true)}`,
      `Guests / quantity: ${guests}`,
      `Budget: ${g("bBudget").value || "Not sure yet"}`,
      `Flavours: ${picked.length ? picked.join(", ") : "Open to suggestions"}`,
      g("bArea").value.trim() ? `Delivery area: ${g("bArea").value.trim()}` : null,
      g("bNotes").value.trim() ? `Customisation: ${g("bNotes").value.trim()}` : null,
      "",
      "Could you share a quote? (Sent from the Dollop website)"
    ].filter(l => l !== null).join("\n");
    const r = form.querySelector('[type="submit"]').getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top, 28);
    openWhatsApp(msg);
    toast("Opening WhatsApp with your enquiry 🎉", false);
  });
}

function renderPartyEstimate() {
  const n = +$("#estGuests").value;
  $("#estGuestsOut").textContent = n;
  const bigTubs = Math.ceil(n / 8);           // ~8 scoops per 500 ml tub (sample)
  const pops = Math.ceil(n * 0.5);            // half the guests grab a pop
  const tubCost = bigTubs * 499, popCost = pops * 110;
  $("#estList").innerHTML = `
    <li><span>${bigTubs} big tubs (500 ml)</span><span>${money(tubCost)}</span></li>
    <li><span>${pops} pops</span><span>${money(popCost)}</span></li>
    <li class="total"><span>Approx.</span><span>${money(tubCost + popCost)}</span></li>`;
}

function setupContactForm() {
  $("#contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#cName"), msg = $("#cMsg");
    const ok = markInvalid([[name, name.value.trim().length > 1], [msg, msg.value.trim().length > 2]]);
    $("#contactError").hidden = ok;
    if (!ok) { $("#contactError").textContent = "Please add your name and a message."; return; }
    const topic = $('input[name="topic"]:checked').value;
    const text = [`Hi Dollop! 👋 (${topic})`, "", msg.value.trim(), "", `— ${name.value.trim()}${$("#cPhone").value ? ", " + $("#cPhone").value : ""}`].join("\n");
    openWhatsApp(text);
  });
}

/* ---------- 7. Flavour finder & quiz ---------- */
const finder = { moods: new Set(), format: "any" };

function runFinder() {
  const out = $("#finderResults");
  if (!finder.moods.size) {
    out.innerHTML = `<p class="hand" style="text-align:center">pick at least one mood first 👆</p>`;
    return;
  }
  const fmt = p => finder.format === "any" || (finder.format === "bake" ? ["cookies", "bakes"].includes(p.cat) : p.cat === finder.format);
  const scored = PRODUCTS.filter(p => p.cat !== "combos" && fmt(p))
    .map(p => ({ p, score: p.moods.filter(m => finder.moods.has(m)).length }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.rating - a.p.rating);
  out.innerHTML = scored.length
    ? `<h3 class="h3">Your Dollop matches (${scored.length})</h3><div class="grid grid-4">${scored.map(x => cardHTML(x.p)).join("")}</div>`
    : `<div class="empty-state"><p class="hand big">no match… yet</p><p>Try a different format or another mood.</p></div>`;
  out.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

const QUIZ = [
  { q: "The group chat is planning the weekend. You're the one who…", a: [
    ["Already sent a poll and is bringing snacks", "mango-pops"],
    ["Sent 14 voice notes and a dance reel", "raspberry-pops"],
    ["Suggests that little café nobody else knows about", "maple-walnut"],
    ["Replies \"I'm okay with anything 🙂\"", "milk-chocolate-chip"]] },
  { q: "Your camera roll is mostly…", a: [
    ["Sunsets and candid photos of your friends", "mango-pops"],
    ["47 photos of the exact same moment", "raspberry-pops"],
    ["Aesthetic coffee and bookshelf flat-lays", "maple-walnut"],
    ["Screenshots of memes you'll send later", "milk-chocolate-chip"]] },
  { q: "At a party, you're usually…", a: [
    ["Making sure everyone has a plate", "mango-pops"],
    ["On the dance floor. Obviously.", "raspberry-pops"],
    ["Curating the playlist, quietly judging", "maple-walnut"],
    ["Chatting with literally everyone's mom", "milk-chocolate-chip"]] },
  { q: "Pick your perfect Sunday:", a: [
    ["Beach, sunshine and something cold", "mango-pops"],
    ["A spontaneous 6 AM road trip", "raspberry-pops"],
    ["Bookstore, brunch, long walk", "maple-walnut"],
    ["Movie marathon on the couch with family", "milk-chocolate-chip"]] },
  { q: "Your friends would describe you as…", a: [
    ["\"The human version of sunlight\"", "mango-pops"],
    ["\"A lot (affectionately)\"", "raspberry-pops"],
    ["\"Lowkey fancy\"", "maple-walnut"],
    ["\"Never starts drama\"", "milk-chocolate-chip"]] }
];
const quiz = { step: 0, answers: [] };

function renderQuizIntro() {
  const box = $("#quizBox");
  box.dataset.ready = "1";
  const ids = ["mango-pops", "raspberry-pops", "maple-walnut", "milk-chocolate-chip"];
  box.innerHTML = `<div class="quiz-intro">
    <div class="persona-dots" aria-hidden="true">${ids.map(id => `<span style="background:${getP(id).color}"></span>`).join("")}</div>
    <p class="hand big">Sunshine Friend? Chaotic Extrovert? Sophisticated One?</p>
    <p>Answer 5 very serious questions and we'll tell you which Dollop flavour you really are.</p>
    <button class="btn btn-rasp btn-lg" id="quizStart">Start the quiz ✦</button>
  </div>`;
  $("#quizStart").onclick = () => { quiz.step = 0; quiz.answers = []; renderQuizStep(); };
}

function renderQuizStep() {
  const box = $("#quizBox");
  const item = QUIZ[quiz.step];
  const letters = "ABCD";
  box.innerHTML = `
    <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${QUIZ.length}" aria-valuenow="${quiz.step + 1}"><i style="width:${((quiz.step + 1) / QUIZ.length) * 100}%"></i></div>
    <p class="quiz-step">Question ${quiz.step + 1} of ${QUIZ.length}</p>
    <h3 class="quiz-q">${esc(item.q)}</h3>
    <div class="quiz-options">${item.a.map((o, i) => `<button class="quiz-opt ${quiz.answers[quiz.step] === o[1] ? "picked" : ""}" data-answer="${o[1]}"><span class="letter">${letters[i]}</span>${esc(o[0])}</button>`).join("")}</div>
    <div class="quiz-nav">${quiz.step > 0 ? '<button class="btn btn-ghost" id="quizBack">← Back</button>' : "<span></span>"}<span class="small muted">no wrong answers. promise.</span></div>`;
  $$(".quiz-opt", box).forEach(b => b.onclick = () => {
    b.classList.add("picked");
    quiz.answers[quiz.step] = b.dataset.answer;
    setTimeout(() => { quiz.step++; quiz.step < QUIZ.length ? renderQuizStep() : renderQuizResult(); }, 250);
  });
  $("#quizBack")?.addEventListener("click", () => { quiz.step--; renderQuizStep(); });
  $(".quiz-q", box).setAttribute("tabindex", "-1");
  $(".quiz-q", box).focus({ preventScroll: true });
}

function renderQuizResult() {
  const tally = {};
  quiz.answers.forEach(id => tally[id] = (tally[id] || 0) + 1);
  const winner = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
  const p = getP(winner);
  const others = ["mango-pops", "raspberry-pops", "maple-walnut", "milk-chocolate-chip"].filter(id => id !== winner).map(getP);
  const shareText = `I took the Dollop flavour quiz and I'm ${p.persona} (${p.name}) 🍨 Which one are you?`;
  const box = $("#quizBox");
  box.innerHTML = `<div class="quiz-result">
    ${ph(imgPath(p), p.name, p.color, p.id + ".png")}
    <div>
      <p class="eyebrow">You are…</p>
      <h3>${esc(p.persona)}</h3>
      <p><strong>${esc(p.name)}</strong> · ${esc(p.short)}</p>
      <ul class="persona-traits" style="display:grid">${(p.traits || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <span class="persona-quote">"${esc(p.quote)}"</span>
      <div class="btn-row">
        <button class="btn btn-rasp" data-add="${p.id}">Add ${esc(p.name)} · ${money(p.sizes[0].price)}</button>
        <a class="btn btn-outline" href="${waLink(shareText)}" target="_blank" rel="noopener">Share on WhatsApp</a>
        <button class="btn btn-ghost" id="quizRetake">Retake</button>
      </div>
    </div>
    <div class="quiz-others">
      <p class="small muted">Meet the rest of the gang:</p>
      <div class="chip-row">${others.map(o => `<a class="chip" href="#/product/${o.id}">${esc(o.persona)} · ${esc(o.name)}</a>`).join("")}</div>
    </div>
  </div>`;
  const r = box.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + 80, 36);
  $("#quizRetake").onclick = () => { quiz.step = 0; quiz.answers = []; renderQuizStep(); };
}

/* ---------- Scroll reveal ---------- */
let revealObserver;
function observeReveals() {
  if (!("IntersectionObserver" in window)) return;
  revealObserver ??= new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".page.is-active .section-head, .page.is-active .path-card, .page.is-active .persona-card, .page.is-active .steps li, .page.is-active .promise, .page.is-active .timeline li, .page.is-active .pkg-card")
    .forEach(el => { if (!el.classList.contains("in")) { el.classList.add("reveal"); revealObserver.observe(el); } });
}

/* ---------- 8. Boot ---------- */
function bindEvents() {
  // Catch any static image that already failed before this script ran
  $$("img").forEach(img => { if (img.complete && img.naturalWidth === 0) { img.classList.add("img-missing"); hideMissingThumb(img); } });

  // Global click delegation
  document.addEventListener("click", e => {
    const t = e.target;
    const add = t.closest("[data-add]");
    if (add) { e.preventDefault(); addToCart(add.dataset.add, 0, 1, add); return; }

    const fav = t.closest("[data-fav]");
    if (fav) { e.preventDefault(); toggleFav(fav.dataset.fav, fav); return; }

    const q = t.closest("[data-qty]");
    if (q) { const item = state.cart.find(i => cartKey(i.id, i.size) === q.dataset.qty); setQty(q.dataset.qty, item.qty + +q.dataset.delta); return; }

    const rm = t.closest("[data-remove]");
    if (rm) { setQty(rm.dataset.remove, 0); toast("Removed from your order", false); return; }

    const thumb = t.closest("[data-thumb]");
    if (thumb) {
      $$(".pd-thumb").forEach(b => b.classList.toggle("is-active", b === thumb));
      const main = $("#pdMain img");
      main.classList.remove("img-missing");
      main.src = thumb.dataset.thumb;
      $("#pdMain .ph-label").textContent = thumb.dataset.thumb.replace("images/", "");
      return;
    }

    // Links / buttons that jump to a section on another page (e.g. the quiz)
    const jump = t.closest("[data-scroll-to]");
    if (jump) {
      const id = jump.dataset.scrollTo;
      const target = document.getElementById(id);
      if (target && target.closest(".page.is-active")) {
        e.preventDefault(); closeNav();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        pendingScroll = id;
        if (jump.tagName !== "A") { location.hash = "#/explore"; }
      }
    }
  });

  // Mobile nav
  $("#navToggle").addEventListener("click", () => {
    const open = !$("#mainNav").classList.contains("open");
    $("#mainNav").classList.toggle("open", open);
    $("#navToggle").setAttribute("aria-expanded", open);
    $("#navToggle").setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeNav(); });

  // Menu filters
  $("#menuTabs").addEventListener("click", e => {
    const tab = e.target.closest("[data-cat]");
    if (!tab) return;
    state.menu.cat = tab.dataset.cat;
    history.replaceState(null, "", state.menu.cat === "all" ? "#/menu" : `#/menu/${state.menu.cat}`);
    renderMenu();
  });
  $("#menuTabs").addEventListener("keydown", e => {   // arrow keys between tabs
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const tabs = $$("#menuTabs .tab"), i = tabs.indexOf(document.activeElement);
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus(); next.click();
  });
  $("#menuDiet").addEventListener("click", e => {
    const chip = e.target.closest("[data-diet]");
    if (!chip) return;
    const d = chip.dataset.diet, on = !state.menu.diet.has(d);
    on ? state.menu.diet.add(d) : state.menu.diet.delete(d);
    chip.setAttribute("aria-pressed", on);
    renderMenu();
  });
  let searchT;
  $("#menuSearch").addEventListener("input", e => {
    clearTimeout(searchT);
    searchT = setTimeout(() => { state.menu.q = e.target.value.trim(); renderMenu(); }, 150);
  });
  $("#menuReset").addEventListener("click", () => {
    state.menu = { cat: "all", q: "", diet: new Set() };
    $("#menuSearch").value = "";
    $$("#menuDiet [data-diet]").forEach(c => c.setAttribute("aria-pressed", "false"));
    history.replaceState(null, "", "#/menu");
    renderMenu();
  });

  // Ice cream filters
  $("#icFilters").addEventListener("click", e => {
    const c = e.target.closest("[data-mood]");
    if (c) { state.icMood = c.dataset.mood; renderIceCreams(); }
  });

  // Combo filters
  $("#comboTabs").addEventListener("click", e => {
    const c = e.target.closest("[data-ctype]");
    if (c) { state.comboType = c.dataset.ctype; renderCombos(); }
  });

  // Flavour finder
  $("#finderMoods").addEventListener("click", e => {
    const c = e.target.closest("[data-mood]");
    if (!c) return;
    const m = c.dataset.mood, on = !finder.moods.has(m);
    on ? finder.moods.add(m) : finder.moods.delete(m);
    c.setAttribute("aria-pressed", on);
  });
  $("#finderFormat").addEventListener("click", e => {
    const c = e.target.closest("[data-format]");
    if (!c) return;
    finder.format = c.dataset.format;
    $$("#finderFormat .chip").forEach(x => x.setAttribute("aria-pressed", x === c));
  });
  $("#finderGo").addEventListener("click", runFinder);
  $("#finderClear").addEventListener("click", () => {
    finder.moods.clear(); finder.format = "any";
    $$("#finderMoods [data-mood]").forEach(x => x.setAttribute("aria-pressed", "false"));
    $$("#finderFormat .chip").forEach(x => x.setAttribute("aria-pressed", x.dataset.format === "any"));
    $("#finderResults").innerHTML = "";
  });

  // Cart
  $("#placeOrder").addEventListener("click", placeOrder);
  $("#checkoutForm").addEventListener("submit", e => { e.preventDefault(); placeOrder(); });
  $("#clearCart").addEventListener("click", () => { state.cart = []; saveCart(); renderCart(); });
  $("#oDate").min = isoDate(addDays(1));
  $("#oDate").value = isoDate(addDays(1));
  $("#oSlot").addEventListener("change", e => { $("#oAddress").required = e.target.value !== "Self pick-up"; });

  // Reorder last order
  $("#reorderLastBtn").addEventListener("click", e => {
    if (!state.lastOrder) return;
    state.lastOrder.items.forEach(i => { if (getP(i.id) && getP(i.id).avail !== "soldout") addToCart(i.id, i.size, i.qty); });
    const r = e.currentTarget.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top, 20);
    location.hash = "#/cart";
  });

  // Party estimate
  $("#estGuests").addEventListener("input", renderPartyEstimate);

  // Clear red borders as people type
  document.addEventListener("input", e => {
    if (e.target.classList?.contains("invalid")) { e.target.classList.remove("invalid"); e.target.removeAttribute("aria-invalid"); }
  });

  // Keep only digits in phone fields
  $$('input[type="tel"]').forEach(i => i.addEventListener("input", () => { i.value = i.value.replace(/\D/g, "").slice(0, 10); }));

  window.addEventListener("hashchange", router);
}

document.addEventListener("DOMContentLoaded", () => {
  setEarliestDates();
  setupBulkForm();
  setupContactForm();
  bindEvents();
  router();
});
