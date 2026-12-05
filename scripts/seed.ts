import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Account, Card, Recipient, Statement, Transaction } from "@/models";

async function seed() {
  await connectDB();
  await Promise.all([Account.init(), Recipient.init(), Transaction.init(), Card.init(), Statement.init()]);
  const accounts = [
    { key: "checking", name: "Operating Checking", type: "checking", number: "•••• 4821", balance: 248620.42, tint: "blue" },
    { key: "savings", name: "Growth Savings", type: "savings", number: "•••• 9036", balance: 84400, tint: "mint" },
    { key: "treasury", name: "Demo Treasury", type: "treasury", number: "•••• 1174", balance: 312550, tint: "lavender" },
  ];
  for (const account of accounts) await Account.updateOne({ key: account.key }, { $setOnInsert: { ...account, currency: "USD", status: "Active" } }, { upsert: true });

  const recipients = [
    { seedKey: "vendor-northstar", name: "Northstar Studio", company: "Design & creative", accountLabel: "Business •• 2840", email: "billing@northstar.example", initials: "NS" },
    { seedKey: "vendor-harbor", name: "Harbor Supply Co.", company: "Office & supplies", accountLabel: "Business •• 6108", email: "ap@harborsupply.example", initials: "HS" },
    { seedKey: "vendor-olivia", name: "Olivia Chen", company: "Contractor", accountLabel: "Checking •• 4402", email: "olivia@example.test", initials: "OC" },
    { seedKey: "vendor-cloud", name: "Cloudline Software", company: "Software", accountLabel: "Business •• 9281", email: "finance@cloudline.example", initials: "CL" },
    { seedKey: "vendor-green", name: "Greenway Logistics", company: "Shipping & logistics", accountLabel: "Business •• 1773", email: "payables@greenway.example", initials: "GL" },
  ];
  for (const recipient of recipients) await Recipient.updateOne({ seedKey: recipient.seedKey }, { $setOnInsert: recipient }, { upsert: true });

  const cards = [
    { seedKey: "card-founder", holder: "Alex Morgan", lastFour: "4821", label: "Founder · Travel", kind: "Physical", status: "Active", spendLimit: 5000, spentThisMonth: 1842.35 },
    { seedKey: "card-product", holder: "Jordan Lee", lastFour: "1098", label: "Product · Software", kind: "Virtual", status: "Active", spendLimit: 2500, spentThisMonth: 814.9 },
    { seedKey: "card-team", holder: "Taylor Reed", lastFour: "7743", label: "Team · General", kind: "Virtual", status: "Frozen", spendLimit: 1500, spentThisMonth: 0 },
  ];
  for (const card of cards) await Card.updateOne({ seedKey: card.seedKey }, { $setOnInsert: card }, { upsert: true });

  const statementRows = [
    { seedKey: "statement-2026-11-checking", title: "Operating Checking — November 2026", period: "Nov 1 – Nov 30, 2026", date: "2026-12-01", size: "42 KB", accountKey: "checking" },
    { seedKey: "statement-2026-10-checking", title: "Operating Checking — October 2026", period: "Oct 1 – Oct 31, 2026", date: "2026-11-01", size: "38 KB", accountKey: "checking" },
    { seedKey: "statement-2026-11-savings", title: "Growth Savings — November 2026", period: "Nov 1 – Nov 30, 2026", date: "2026-12-01", size: "21 KB", accountKey: "savings" },
    { seedKey: "statement-2026-10-savings", title: "Growth Savings — October 2026", period: "Oct 1 – Oct 31, 2026", date: "2026-11-01", size: "19 KB", accountKey: "savings" },
    { seedKey: "statement-2026-11-treasury", title: "Demo Treasury — November 2026", period: "Nov 1 – Nov 30, 2026", date: "2026-12-01", size: "26 KB", accountKey: "treasury" },
    { seedKey: "statement-2026-10-treasury", title: "Demo Treasury — October 2026", period: "Oct 1 – Oct 31, 2026", date: "2026-11-01", size: "24 KB", accountKey: "treasury" },
  ];
  for (const statement of statementRows) await Statement.updateOne({ seedKey: statement.seedKey }, { $setOnInsert: { ...statement, date: new Date(statement.date), status: "Ready" } }, { upsert: true });

  const transactions = [
    ["payroll-nov", "Payroll · November", "Acme Payroll", 48200, "out", "Payroll", "2026-11-30T14:12:00.000Z", "checking"],
    ["client-atlas", "Atlas invoice #1042", "Atlas Labs", 18600, "in", "Revenue", "2026-11-29T10:24:00.000Z", "checking"],
    ["aws-nov", "AWS · Cloud hosting", "Amazon Web Services", 1248.65, "out", "Software", "2026-11-28T17:42:00.000Z", "checking"],
    ["northstar", "Northstar Studio", "Northstar Studio", 4200, "out", "Contractors", "2026-11-27T09:18:00.000Z", "checking"],
    ["harbor", "Harbor Supply Co.", "Harbor Supply Co.", 682.4, "out", "Office", "2026-11-26T13:06:00.000Z", "checking"],
    ["stripe-payout", "Stripe payout · #ST-8821", "Stripe", 12340.18, "in", "Revenue", "2026-11-25T18:31:00.000Z", "checking"],
    ["figma", "Figma · Organization plan", "Figma", 240, "out", "Software", "2026-11-24T11:52:00.000Z", "checking"],
    ["rent", "Office lease · December", "Civic Works", 5600, "out", "Rent", "2026-11-23T08:30:00.000Z", "checking"],
    ["interest", "Monthly interest credit", "Mercury demo", 382.12, "in", "Interest", "2026-11-22T07:00:00.000Z", "savings"],
    ["transfer-savings", "Automatic savings sweep", "Mercury demo", 8500, "out", "Transfer", "2026-11-21T16:00:00.000Z", "checking"],
    ["treasury-yield", "Demo treasury yield", "Mercury demo", 1284.5, "in", "Interest", "2026-11-20T07:00:00.000Z", "treasury"],
    ["notion", "Notion · Team plan", "Notion", 96, "out", "Software", "2026-11-19T12:45:00.000Z", "checking"],
    ["gusto-fee", "Benefits administration", "People Ops", 415, "out", "Payroll", "2026-11-18T09:20:00.000Z", "checking"],
    ["customer-zen", "Zen Market invoice #891", "Zen Market", 8750, "in", "Revenue", "2026-11-17T14:20:00.000Z", "checking"],
    ["adobe", "Adobe Creative Cloud", "Adobe", 89.99, "out", "Software", "2026-11-16T13:52:00.000Z", "checking"],
    ["travel", "Airline · team offsite", "United Airlines", 1264.8, "out", "Travel", "2026-11-15T10:14:00.000Z", "checking"],
    ["savings-deposit", "Quarterly reserve contribution", "Mercury demo", 12000, "in", "Transfer", "2026-11-14T16:00:00.000Z", "savings"],
    ["shopify", "Shopify payout · #1904", "Shopify", 6420.75, "in", "Revenue", "2026-11-13T15:40:00.000Z", "checking"],
    ["slack", "Slack · Business+", "Slack", 180, "out", "Software", "2026-11-12T12:10:00.000Z", "checking"],
    ["insurance", "Business insurance", "Harbor Mutual", 820, "out", "Insurance", "2026-11-11T08:15:00.000Z", "checking"],
  ];
  for (const [key, description, merchant, amount, direction, category, date, accountKey] of transactions) {
    const reference = "SEED-" + key;
    await Transaction.updateOne({ reference }, { $setOnInsert: { description, merchant, amount, direction, category, status: "Completed", date: new Date(date), accountKey, reference, simulated: false } }, { upsert: true });
  }

  const counts = { accounts: await Account.countDocuments(), recipients: await Recipient.countDocuments(), transactions: await Transaction.countDocuments(), cards: await Card.countDocuments(), statements: await Statement.countDocuments() };
  console.log("Mercury demo data ready (existing records preserved):", counts);
  await mongoose.disconnect();
}
seed().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exitCode = 1; });
