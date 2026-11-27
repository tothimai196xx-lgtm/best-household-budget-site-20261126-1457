// HomeLedger seed data — the Alvarez household, June to November 2026.
// Every figure is invented sample data so the site shows real numbers on first open.
// Transaction rows: [date, payee, category, member, amount, kind]  kind: "out" | "in"

export const HOUSEHOLD = {
  name: "The Alvarez Family",
  home: "2-bedroom flat, Maple Court",
  currency: "USD",
  monthStart: 1,
  membersNote: "4 people sharing one ledger"
};

export const MEMBERS = [
  { id: "daniel", name: "Daniel Alvarez", role: "Dad · full-time engineer", avatar: "DA", cls: "a1", allowance: 200 },
  { id: "maria",  name: "Maria Alvarez",  role: "Mom · teacher + weekend tutor", avatar: "MA", cls: "a2", allowance: 200 },
  { id: "sofia",  name: "Sofia Alvarez",  role: "Daughter · 14, Year 9", avatar: "SA", cls: "a3", allowance: 60 },
  { id: "leo",    name: "Leo Alvarez",    role: "Son · 10, Year 5", avatar: "LA", cls: "a4", allowance: 40 }
];

export const CATEGORIES = [
  { id: "groceries",     name: "Groceries",      kind: "out", color: "#2e7d5b", icon: "●" },
  { id: "dining",        name: "Dining Out",     kind: "out", color: "#c47b12", icon: "●" },
  { id: "housing",       name: "Housing",        kind: "out", color: "#2b5f8a", icon: "●" },
  { id: "utilities",     name: "Utilities",      kind: "out", color: "#0f766e", icon: "●" },
  { id: "transport",     name: "Transport",      kind: "out", color: "#6b4fa1", icon: "●" },
  { id: "health",        name: "Health",         kind: "out", color: "#a33d6e", icon: "●" },
  { id: "kids",          name: "Kids & School",  kind: "out", color: "#b3362b", icon: "●" },
  { id: "entertain",     name: "Entertainment",  kind: "out", color: "#7c5a2e", icon: "●" },
  { id: "shopping",      name: "Shopping",       kind: "out", color: "#4d7c0f", icon: "●" },
  { id: "subscriptions", name: "Subscriptions",  kind: "out", color: "#475569", icon: "●" },
  { id: "pets",          name: "Pets",           kind: "out", color: "#92400e", icon: "●" },
  { id: "personal",      name: "Personal Care",  kind: "out", color: "#9d174d", icon: "●" },
  { id: "travel",        name: "Travel",         kind: "out", color: "#0369a1", icon: "●" },
  { id: "giving",        name: "Giving",         kind: "out", color: "#15803d", icon: "●" },
  { id: "salary",        name: "Salary",         kind: "in",  color: "#145c40", icon: "●" },
  { id: "freelance",     name: "Freelance & Tutoring", kind: "in", color: "#2e7d5b", icon: "●" },
  { id: "refund",        name: "Refunds & Cashback",   kind: "in", color: "#2b5f8a", icon: "●" }
];

export const BUDGETS = {
  groceries: 720, dining: 200, housing: 2050, utilities: 380, transport: 600,
  health: 150, kids: 300, entertain: 120, shopping: 180, subscriptions: 64,
  pets: 70, personal: 160, travel: 150, giving: 100
};

export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 8000, saved: 3200, due: "2027-06-30",
    note: "3 months of essential bills, kept in a separate savings account." },
  { id: "japan", name: "Family trip to Japan", target: 4200, saved: 1400, due: "2027-04-15",
    note: "Flights + 7 nights for four. Every dining-out saving goes here." },
  { id: "car", name: "New car down payment", target: 6000, saved: 1800, due: "2027-09-01",
    note: "Replace the 2013 hatchback before the next inspection." },
  { id: "laptop", name: "Sofia's laptop", target: 950, saved: 480, due: "2026-12-20",
    note: "For school coding club. Sofia contributes $15 a week from allowance." }
];

export const BILLS = [
  { id: "rent",     name: "Rent — Maple Court",      amount: 1850, dueDay: 1,  category: "housing",  autopay: true },
  { id: "electric", name: "Electricity",             amount: 96,   dueDay: 12, category: "utilities", autopay: true },
  { id: "internet", name: "Internet 500 Mbps",       amount: 59,   dueDay: 8,  category: "utilities", autopay: true },
  { id: "water",    name: "Water & sewer",           amount: 48,   dueDay: 18, category: "utilities", autopay: false },
  { id: "phone",    name: "Mobile plan (2 lines)",   amount: 85,   dueDay: 15, category: "utilities", autopay: true },
  { id: "insurance",name: "Home & contents insurance", amount: 132, dueDay: 22, category: "housing", autopay: true },
  { id: "gym",      name: "Family gym",              amount: 39,   dueDay: 5,  category: "health",   autopay: true },
  { id: "stream",   name: "Streaming bundle",        amount: 24,   dueDay: 9,  category: "subscriptions", autopay: true },
  { id: "music",    name: "Music family plan",       amount: 17,   dueDay: 9,  category: "subscriptions", autopay: true },
  { id: "cloud",    name: "Cloud storage 2 TB",      amount: 10,   dueDay: 14, category: "subscriptions", autopay: true }
];

// June 2026
const JUN = [
  ["2026-06-01","Northbridge Engineering — salary","salary","daniel",3400,"in"],
  ["2026-06-01","Rent — Maple Court","housing","daniel",1850,"out"],
  ["2026-06-02","GreenMart weekly shop","groceries","maria",92.40,"out"],
  ["2026-06-03","Bus passes (monthly)","transport","daniel",64.00,"out"],
  ["2026-06-04","Paws & Claws vet check","pets","maria",78.00,"out"],
  ["2026-06-05","Car loan — 2013 hatchback","transport","daniel",315.00,"out"],
  ["2026-06-06","GreenMart weekly shop","groceries","daniel",88.15,"out"],
  ["2026-06-07","Cinema — family matinee","entertain","daniel",46.50,"out"],
  ["2026-06-08","Internet 500 Mbps","utilities","daniel",59.00,"out"],
  ["2026-06-09","Streaming bundle","subscriptions","daniel",24.00,"out"],
  ["2026-06-09","Music family plan","subscriptions","daniel",17.00,"out"],
  ["2026-06-10","School lunch money — Sofia","kids","maria",42.00,"out"],
  ["2026-06-10","After-school club — Sofia & Leo","kids","maria",180.00,"out"],
  ["2026-06-12","Electricity","utilities","daniel",91.20,"out"],
  ["2026-06-13","GreenMart weekly shop","groceries","maria",104.60,"out"],
  ["2026-06-14","Bella Italia dinner","dining","daniel",68.90,"out"],
  ["2026-06-14","Cloud storage 2 TB","subscriptions","daniel",10.00,"out"],
  ["2026-06-15","Riverside High — Maria salary","salary","maria",1750,"in"],
  ["2026-06-15","GreenMart top-up","groceries","maria",68.20,"out"],
  ["2026-06-16","Pharmacy — Leo inhaler","health","maria",24.80,"out"],
  ["2026-06-18","Fuel — Shell Maple Rd","transport","daniel",52.30,"out"],
  ["2026-06-20","GreenMart weekly shop","groceries","daniel",97.35,"out"],
  ["2026-06-21","Weekend tutoring — 3 students","freelance","maria",285.00,"in"],
  ["2026-06-21","Car insurance","transport","daniel",118.00,"out"],
  ["2026-06-22","Sofia's art supplies","kids","sofia",31.40,"out"],
  ["2026-06-24","Household goods — cleaning & laundry","shopping","maria",58.40,"out"],
  ["2026-06-25","Takeaway pizza night","dining","maria",34.75,"out"],
  ["2026-06-27","GreenMart weekly shop","groceries","maria",89.90,"out"],
  ["2026-06-28","New school shoes — Leo","shopping","maria",54.99,"out"],
  ["2026-06-29","Mobile plan (2 lines)","utilities","daniel",85.00,"out"],
  ["2026-06-30","Charity — food bank","giving","maria",50.00,"out"]
];
// July 2026
const JUL = [
  ["2026-07-01","Northbridge Engineering — salary","salary","daniel",3400,"in"],
  ["2026-07-01","Rent — Maple Court","housing","daniel",1850,"out"],
  ["2026-07-02","GreenMart weekly shop","groceries","maria",95.20,"out"],
  ["2026-07-04","Summer fair tickets","entertain","daniel",38.00,"out"],
  ["2026-07-05","Car loan — 2013 hatchback","transport","daniel",315.00,"out"],
  ["2026-07-06","Dentist — Daniel checkup","health","daniel",62.00,"out"],
  ["2026-07-08","Internet 500 Mbps","utilities","daniel",59.00,"out"],
  ["2026-07-09","Streaming bundle","subscriptions","daniel",24.00,"out"],
  ["2026-07-09","Music family plan","subscriptions","daniel",17.00,"out"],
  ["2026-07-09","GreenMart weekly shop","groceries","daniel",101.45,"out"],
  ["2026-07-10","After-school club — Sofia & Leo","kids","maria",180.00,"out"],
  ["2026-07-11","Train tickets — day trip","travel","daniel",86.00,"out"],
  ["2026-07-12","Fuel — Shell Maple Rd","transport","daniel",48.60,"out"],
  ["2026-07-13","Weekend tutoring — 4 students","freelance","maria",340.00,"in"],
  ["2026-07-14","Cloud storage 2 TB","subscriptions","daniel",10.00,"out"],
  ["2026-07-15","Riverside High — Maria salary","salary","maria",1750,"in"],
  ["2026-07-15","GreenMart top-up","groceries","maria",71.55,"out"],
  ["2026-07-16","GreenMart weekly shop","groceries","maria",93.80,"out"],
  ["2026-07-17","Sushi night out","dining","maria",72.40,"out"],
  ["2026-07-19","Leo's football boots","kids","leo",44.95,"out"],
  ["2026-07-21","Electricity","utilities","daniel",104.50,"out"],
  ["2026-07-21","Car insurance","transport","daniel",118.00,"out"],
  ["2026-07-23","GreenMart weekly shop","groceries","daniel",108.25,"out"],
  ["2026-07-24","Haircuts — whole family","personal","maria",76.00,"out"],
  ["2026-07-25","Household goods — cleaning & laundry","shopping","maria",62.10,"out"],
  ["2026-07-26","Bookshop — Sofia novels","shopping","sofia",28.60,"out"],
  ["2026-07-28","Takeaway Thai","dining","daniel",41.20,"out"],
  ["2026-07-29","Mobile plan (2 lines)","utilities","daniel",85.00,"out"],
  ["2026-07-30","GreenMart weekly shop","groceries","maria",90.10,"out"],
  ["2026-07-31","Pet food & treats","pets","maria",36.40,"out"]
];
// August 2026
const AUG = [
  ["2026-08-01","Northbridge Engineering — salary","salary","daniel",3400,"in"],
  ["2026-08-01","Rent — Maple Court","housing","daniel",1850,"out"],
  ["2026-08-03","GreenMart weekly shop","groceries","maria",99.70,"out"],
  ["2026-08-05","School uniforms — Sofia & Leo","kids","maria",132.50,"out"],
  ["2026-08-05","Car loan — 2013 hatchback","transport","daniel",315.00,"out"],
  ["2026-08-07","Fuel — Shell Maple Rd","transport","daniel",55.10,"out"],
  ["2026-08-08","Internet 500 Mbps","utilities","daniel",59.00,"out"],
  ["2026-08-09","Streaming bundle","subscriptions","daniel",24.00,"out"],
  ["2026-08-09","Music family plan","subscriptions","daniel",17.00,"out"],
  ["2026-08-10","GreenMart weekly shop","groceries","daniel",96.30,"out"],
  ["2026-08-10","After-school club — Sofia & Leo","kids","maria",180.00,"out"],
  ["2026-08-12","Weekend tutoring — 3 students","freelance","maria",270.00,"in"],
  ["2026-08-14","Water & sewer","utilities","daniel",46.80,"out"],
  ["2026-08-14","Cloud storage 2 TB","subscriptions","daniel",10.00,"out"],
  ["2026-08-15","Riverside High — Maria salary","salary","maria",1750,"in"],
  ["2026-08-15","GreenMart top-up","groceries","maria",74.30,"out"],
  ["2026-08-16","GreenMart weekly shop","groceries","maria",102.90,"out"],
  ["2026-08-17","Cinema + popcorn","entertain","daniel",41.00,"out"],
  ["2026-08-19","Dentist — Leo filling","health","maria",88.00,"out"],
  ["2026-08-21","Electricity","utilities","daniel",98.40,"out"],
  ["2026-08-21","Car insurance","transport","daniel",118.00,"out"],
  ["2026-08-22","GreenMart weekly shop","groceries","daniel",94.55,"out"],
  ["2026-08-23","Burger joint — Leo's birthday","dining","daniel",58.60,"out"],
  ["2026-08-25","New backpacks x2","kids","maria",76.00,"out"],
  ["2026-08-26","Household goods — cleaning & laundry","shopping","maria",59.75,"out"],
  ["2026-08-27","Takeaway pizza night","dining","maria",33.90,"out"],
  ["2026-08-29","GreenMart weekly shop","groceries","maria",91.25,"out"],
  ["2026-08-30","Mobile plan (2 lines)","utilities","daniel",85.00,"out"],
  ["2026-08-31","Cashback — card rewards","refund","daniel",42.15,"in"]
];
// September 2026
const SEP = [
  ["2026-09-01","Northbridge Engineering — salary","salary","daniel",3400,"in"],
  ["2026-09-01","Rent — Maple Court","housing","daniel",1850,"out"],
  ["2026-09-02","GreenMart weekly shop","groceries","maria",93.40,"out"],
  ["2026-09-04","School trip — Sofia museum","kids","sofia",28.00,"out"],
  ["2026-09-05","Car loan — 2013 hatchback","transport","daniel",315.00,"out"],
  ["2026-09-06","Fuel — Shell Maple Rd","transport","daniel",51.70,"out"],
  ["2026-09-08","Internet 500 Mbps","utilities","daniel",59.00,"out"],
  ["2026-09-09","Streaming bundle","subscriptions","daniel",24.00,"out"],
  ["2026-09-09","Music family plan","subscriptions","daniel",17.00,"out"],
  ["2026-09-09","GreenMart weekly shop","groceries","daniel",100.80,"out"],
  ["2026-09-10","After-school club — Sofia & Leo","kids","maria",180.00,"out"],
  ["2026-09-11","Pharmacy — vitamins","health","maria",19.95,"out"],
  ["2026-09-13","Weekend tutoring — 5 students","freelance","maria",410.00,"in"],
  ["2026-09-14","Cloud storage 2 TB","subscriptions","daniel",10.00,"out"],
  ["2026-09-15","Riverside High — Maria salary","salary","maria",1750,"in"],
  ["2026-09-15","GreenMart top-up","groceries","maria",69.80,"out"],
  ["2026-09-16","GreenMart weekly shop","groceries","maria",97.60,"out"],
  ["2026-09-17","Bella Italia dinner","dining","daniel",71.30,"out"],
  ["2026-09-19","Leo's swimming lessons","kids","leo",65.00,"out"],
  ["2026-09-20","Electricity","utilities","daniel",89.30,"out"],
  ["2026-09-21","Car insurance","transport","daniel",118.00,"out"],
  ["2026-09-22","GreenMart weekly shop","groceries","daniel",95.15,"out"],
  ["2026-09-24","Winter coats — Sofia","shopping","maria",89.00,"out"],
  ["2026-09-25","Household goods — cleaning & laundry","shopping","maria",66.25,"out"],
  ["2026-09-26","Takeaway Thai","dining","maria",43.50,"out"],
  ["2026-09-28","GreenMart weekly shop","groceries","maria",92.85,"out"],
  ["2026-09-29","Mobile plan (2 lines)","utilities","daniel",85.00,"out"],
  ["2026-09-30","Charity — food bank","giving","maria",50.00,"out"]
];
// October 2026
const OCT = [
  ["2026-10-01","Northbridge Engineering — salary","salary","daniel",3400,"in"],
  ["2026-10-01","Rent — Maple Court","housing","daniel",1850,"out"],
  ["2026-10-02","GreenMart weekly shop","groceries","maria",98.20,"out"],
  ["2026-10-03","Halloween costumes","entertain","sofia",52.40,"out"],
  ["2026-10-05","Car service — oil & filter","transport","daniel",189.00,"out"],
  ["2026-10-05","Car loan — 2013 hatchback","transport","daniel",315.00,"out"],
  ["2026-10-07","Fuel — Shell Maple Rd","transport","daniel",54.20,"out"],
  ["2026-10-08","Internet 500 Mbps","utilities","daniel",59.00,"out"],
  ["2026-10-09","Streaming bundle","subscriptions","daniel",24.00,"out"],
  ["2026-10-09","Music family plan","subscriptions","daniel",17.00,"out"],
  ["2026-10-09","GreenMart weekly shop","groceries","daniel",103.45,"out"],
  ["2026-10-10","After-school club — Sofia & Leo","kids","maria",180.00,"out"],
  ["2026-10-11","Weekend tutoring — 4 students","freelance","maria",355.00,"in"],
  ["2026-10-13","Optician — Maria glasses","health","maria",112.00,"out"],
  ["2026-10-14","Cloud storage 2 TB","subscriptions","daniel",10.00,"out"],
  ["2026-10-15","Riverside High — Maria salary","salary","maria",1750,"in"],
  ["2026-10-15","GreenMart top-up","groceries","maria",72.60,"out"],
  ["2026-10-16","GreenMart weekly shop","groceries","maria",99.30,"out"],
  ["2026-10-17","Sushi night out","dining","daniel",74.80,"out"],
  ["2026-10-19","Electricity","utilities","daniel",93.60,"out"],
  ["2026-10-20","GreenMart weekly shop","groceries","daniel",96.75,"out"],
  ["2026-10-21","Car insurance","transport","daniel",118.00,"out"],
  ["2026-10-22","Sofia's coding club fee","kids","sofia",35.00,"out"],
  ["2026-10-24","Takeaway pizza night","dining","maria",36.20,"out"],
  ["2026-10-25","New running shoes — Daniel","shopping","daniel",79.95,"out"],
  ["2026-10-26","Household goods — cleaning & laundry","shopping","maria",61.40,"out"],
  ["2026-10-27","GreenMart weekly shop","groceries","maria",94.10,"out"],
  ["2026-10-29","Mobile plan (2 lines)","utilities","daniel",85.00,"out"],
  ["2026-10-30","Pet food & treats","pets","maria",38.20,"out"],
  ["2026-10-31","Pumpkin carving kit","entertain","leo",18.50,"out"]
];
// November 2026 (current month, through the 26th)
const NOV = [
  ["2026-11-01","Northbridge Engineering — salary","salary","daniel",3400,"in"],
  ["2026-11-01","Rent — Maple Court","housing","daniel",1850,"out"],
  ["2026-11-02","GreenMart weekly shop","groceries","maria",96.40,"out"],
  ["2026-11-03","Bus passes (monthly)","transport","daniel",64.00,"out"],
  ["2026-11-04","School lunch money — Sofia","kids","maria",42.00,"out"],
  ["2026-11-05","Family gym","health","daniel",39.00,"out"],
  ["2026-11-05","Car loan — 2013 hatchback","transport","daniel",315.00,"out"],
  ["2026-11-06","GreenMart weekly shop","groceries","daniel",101.25,"out"],
  ["2026-11-07","Bella Italia dinner","dining","daniel",69.50,"out"],
  ["2026-11-08","Internet 500 Mbps","utilities","daniel",59.00,"out"],
  ["2026-11-09","Pharmacy — Leo inhaler","health","maria",24.80,"out"],
  ["2026-11-09","Streaming bundle","subscriptions","daniel",24.00,"out"],
  ["2026-11-09","Music family plan","subscriptions","daniel",17.00,"out"],
  ["2026-11-10","GreenMart weekly shop","groceries","maria",98.90,"out"],
  ["2026-11-10","After-school club — Sofia & Leo","kids","maria",180.00,"out"],
  ["2026-11-11","Weekend tutoring — 4 students","freelance","maria",330.00,"in"],
  ["2026-11-12","Electricity","utilities","daniel",97.80,"out"],
  ["2026-11-13","Fuel — Shell Maple Rd","transport","daniel",53.40,"out"],
  ["2026-11-14","GreenMart weekly shop","groceries","daniel",104.10,"out"],
  ["2026-11-14","Cloud storage 2 TB","subscriptions","daniel",10.00,"out"],
  ["2026-11-15","Riverside High — Maria salary","salary","maria",1750,"in"],
  ["2026-11-15","GreenMart top-up","groceries","maria",78.45,"out"],
  ["2026-11-16","Takeaway Thai","dining","maria",44.60,"out"],
  ["2026-11-17","Sofia's art supplies","kids","sofia",27.30,"out"],
  ["2026-11-18","Water & sewer","utilities","daniel",47.50,"out"],
  ["2026-11-19","GreenMart weekly shop","groceries","maria",93.75,"out"],
  ["2026-11-20","Haircuts — Daniel & Leo","personal","daniel",48.00,"out"],
  ["2026-11-21","Cinema — family night","entertain","daniel",44.00,"out"],
  ["2026-11-21","Car insurance","transport","daniel",118.00,"out"],
  ["2026-11-22","Leo's football subs","kids","leo",30.00,"out"],
  ["2026-11-23","GreenMart weekly shop","groceries","daniel",99.60,"out"],
  ["2026-11-24","Mobile plan (2 lines)","utilities","daniel",85.00,"out"],
  ["2026-11-24","Household goods — cleaning & laundry","shopping","maria",64.20,"out"],
  ["2026-11-25","Cashback — card rewards","refund","daniel",38.70,"in"],
  ["2026-11-26","Takeaway pizza night","dining","maria",35.40,"out"]
];

export const SEED_TRANSACTIONS = [...JUN, ...JUL, ...AUG, ...SEP, ...OCT, ...NOV].map(
  ([date, payee, category, member, amount, kind], i) => ({
    id: "seed-" + (i + 1), date, payee, category, member, amount, kind
  })
);

export const TIPS = [
  { title: "The 50/30/20 check", body: "In November the Alvarez family puts about 65% of income to needs — rent and the car loan push past the 50% guide, which is normal for a renting family. Wants stay near 7% because dining out is capped, and the gap funds a savings rate near 25%." },
  { title: "Groceries: shop the list", body: "Weekly shops average $97. The three most expensive weeks all included unplanned top-ups. A written list and one big shop a week typically cuts this category 8–12%." },
  { title: "Subscriptions audit", body: "Three subscriptions total $51 a month. The cloud plan ($10) is 80% empty — dropping to the free tier saves $120 a year with nothing lost." },
  { title: "Pay yourself first", body: "Moving $550 to savings on payday (the 1st) instead of at month-end kept the emergency fund growing every month since June, even in the expensive August back-to-school month." }
];
