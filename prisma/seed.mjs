// Demo data for local development: `npm run db:seed`.
// Creates an admin, verified sellers with palm listings, one pending seller and a buyer.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const sellers = [
  { phone: "+2348030000001", name: "Osaro Igbinedion", businessType: "MILL", businessName: "Okomu Valley Mill", state: "Edo", lga: "Ovia South-West", cac: "RC 1458221" },
  { phone: "+2348030000002", name: "Okon Effiong", businessType: "FARMER", businessName: "Effiong Family Farms", state: "Akwa Ibom", lga: "Ikot Ekpene", cac: null },
  { phone: "+2348030000003", name: "Ngozi Eze", businessType: "MILL", businessName: "Eze Red Oil Processing", state: "Imo", lga: "Ohaji/Egbema", cac: "BN 3320914" },
  { phone: "+2348030000004", name: "Efe Okoro", businessType: "MILL", businessName: "Delta Palm Co-op", state: "Delta", lga: "Ughelli North", cac: "RC 998311" },
];

const listings = [
  [0, { product: "PALM_OIL", title: "Special palm oil, fresh press, low FFA", grade: "A", unit: "TONNE", price: 1_650_000, quantity: 20, minOrder: 2, ffa: 2.8, moisture: 0.2, dobi: 2.6, colour: "Deep orange-red", description: "Pressed this month from Tenera FFB. Stored in sealed 200 L drums. Loading at our mill gate, Okomu." }],
  [0, { product: "PALM_OIL", title: "Palm oil in 25 L kegs for soap makers", grade: "C", unit: "KEG", price: 48_000, quantity: 300, minOrder: 20, ffa: 7.5, moisture: 0.5, colour: "Dark red", description: "Technical grade, good for soap and industrial use." }],
  [1, { product: "PALM_FRUIT", title: "Tenera FFB, harvested this week", grade: "A", unit: "TONNE", price: 240_000, quantity: 60, minOrder: 5, variety: "Tenera", ripeness: 92, bunchWeight: 18, oer: 22, description: "Cut every 10 days. Can load a 30 t trailer within 48 hours of payment." }],
  [1, { product: "PALM_FRUIT", title: "Mixed Dura/Tenera bunches", grade: "B", unit: "TONNE", price: 205_000, quantity: 40, minOrder: 5, variety: "Mixed", ripeness: 80, bunchWeight: 14, oer: 19 }],
  [2, { product: "PALM_OIL", title: "Standard CPO for refiners, 35 t", grade: "B", unit: "TONNE", price: 1_540_000, quantity: 35, minOrder: 5, ffa: 4.6, moisture: 0.3, dobi: 2.2, colour: "Orange-red" }],
  [2, { product: "PALM_OIL", title: "Red oil in 200 L drums", grade: "B", unit: "DRUM", price: 300_000, quantity: 80, minOrder: 4, ffa: 4.9, moisture: 0.35 }],
  [3, { product: "PALM_OIL", title: "Co-op special palm oil, Ughelli", grade: "A", unit: "TONNE", price: 1_690_000, quantity: 15, minOrder: 1, ffa: 3.0, moisture: 0.18, dobi: 2.8, colour: "Bright orange" }],
  [3, { product: "PALM_FRUIT", title: "Plantation FFB, 100 t monthly", grade: "A", unit: "TONNE", price: 235_000, quantity: 100, minOrder: 10, variety: "Tenera", ripeness: 90, bunchWeight: 20, oer: 23 }],
];

async function main() {
  const admin = await db.user.upsert({
    where: { phone: "+2348000000000" },
    update: { isAdmin: true },
    create: { phone: "+2348000000000", name: "Agritech Admin", isAdmin: true, accountType: "BUYER", businessType: "OTHER", state: "Lagos" },
  });

  const ids = [];
  for (const s of sellers) {
    const u = await db.user.upsert({
      where: { phone: s.phone },
      update: {},
      create: { phone: s.phone, name: s.name, accountType: "SELLER", businessType: s.businessType, businessName: s.businessName, state: s.state },
    });
    await db.sellerProfile.upsert({
      where: { userId: u.id },
      update: {},
      create: { userId: u.id, businessName: s.businessName, cacNumber: s.cac, idType: "NIN", state: s.state, lga: s.lga, address: `${s.lga}, ${s.state}`, status: "APPROVED", reviewedAt: new Date() },
    });
    ids.push(u.id);
  }

  if ((await db.listing.count()) === 0) {
    for (const [i, l] of listings) {
      const s = sellers[i];
      const { price, ...rest } = l;
      await db.listing.create({ data: { ...rest, pricePerUnit: price * 100, sellerId: ids[i], state: s.state, lga: s.lga } });
    }
  }

  const pending = await db.user.upsert({
    where: { phone: "+2348030000009" },
    update: {},
    create: { phone: "+2348030000009", name: "Bisi Adeyemi", accountType: "SELLER", businessType: "FARMER", businessName: "Adeyemi Palms", state: "Ondo" },
  });
  await db.sellerProfile.upsert({
    where: { userId: pending.id },
    update: {},
    create: { userId: pending.id, businessName: "Adeyemi Palms", idType: "VOTERS_CARD", state: "Ondo", lga: "Odigbo", address: "Ore, Odigbo LGA, Ondo", status: "PENDING" },
  });

  await db.user.upsert({
    where: { phone: "+2348030000100" },
    update: {},
    create: { phone: "+2348030000100", name: "Ada Nwosu", accountType: "BUYER", businessType: "SOAP_MAKER", businessName: "Nwosu Soaps", state: "Abia" },
  });

  console.log(`Seeded. Admin phone: 08000000000. Buyer: 08030000100. Seller: 08030000001. (Sign in with OTP; in dev the code is shown on screen.)`);
  void admin;
}

main().finally(() => db.$disconnect());
