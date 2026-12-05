import { Types } from "mongoose";
import { Account, Card, Recipient, Statement, Transaction } from "@/models";
import { cardSchema, recipientPatchSchema, recipientSchema, statementPatchSchema, transactionCategorySchema, transferSchema } from "@/lib/schemas";

export class ServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) { super(message); this.status = status; }
}

export async function getDashboard() {
  const [accounts, transactions, recipients, cards, statements] = await Promise.all([
    Account.find().sort({ type: 1 }).lean(), Transaction.find().sort({ date: -1 }).limit(80).lean(),
    Recipient.find().sort({ name: 1 }).lean(), Card.find().sort({ createdAt: 1 }).lean(), Statement.find().sort({ date: -1 }).lean(),
  ]);
  return { accounts, transactions, recipients, cards, statements };
}

export async function createTransfer(input: unknown) {
  const data = transferSchema.parse(input);
  const amount = Math.round(data.amount * 100) / 100;
  const from = await Account.findOne({ key: data.fromAccount });
  const to = await Account.findOne({ key: data.toAccount });
  if (!from || !to) throw new ServiceError("Account not found.", 404);
  const debit = await Account.updateOne({ key: data.fromAccount, balance: { $gte: amount } }, { $inc: { balance: -amount } });
  if (debit.modifiedCount !== 1) throw new ServiceError("Insufficient available balance. Choose a smaller amount or another account.", 409);
  let credited = false;
  try {
    const credit = await Account.updateOne({ key: data.toAccount }, { $inc: { balance: amount } });
    if (credit.modifiedCount !== 1) throw new ServiceError("Destination account is unavailable.", 409);
    credited = true;
    const reference = "DEMO-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
    const now = new Date();
    await Transaction.create([
      { description: data.memo || "Internal transfer", merchant: "Mercury demo", amount, direction: "out", category: "Transfer", status: "Completed", date: now, accountKey: from.key, reference: reference + "-OUT", simulated: true },
      { description: data.memo || "Internal transfer", merchant: "Mercury demo", amount, direction: "in", category: "Transfer", status: "Completed", date: now, accountKey: to.key, reference: reference + "-IN", simulated: true },
    ]);
    return { reference, amount, from: from.name, to: to.name };
  } catch (error) {
    await Account.updateOne({ key: data.fromAccount }, { $inc: { balance: amount } });
    if (credited) await Account.updateOne({ key: data.toAccount }, { $inc: { balance: -amount } });
    throw error;
  }
}

export async function listTransactions(search = "", category = "all") {
  const query: Record<string, unknown> = {};
  if (category && category !== "all") query.category = category;
  const normalized = search.trim();
  if (normalized) {
    const safe = normalized.split("").map((char) => ".^$*+?()[]{}|\\".includes(char) ? "\\" + char : char).join("");
    query.$or = ["description", "merchant", "reference", "category"].map((key) => ({ [key]: { $regex: safe, $options: "i" } }));
  }
  return Transaction.find(query).sort({ date: -1 }).limit(200).lean();
}

export async function categorizeTransaction(id: string, input: unknown) {
  if (!Types.ObjectId.isValid(id)) throw new ServiceError("Transaction not found.", 404);
  const data = transactionCategorySchema.parse(input);
  const transaction = await Transaction.findByIdAndUpdate(id, { category: data.category }, { returnDocument: "after", runValidators: true });
  if (!transaction) throw new ServiceError("Transaction not found.", 404);
  return transaction;
}

export async function createRecipient(input: unknown) {
  const data = recipientSchema.parse(input);
  const initials = data.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return Recipient.create({ ...data, initials });
}
export async function updateRecipient(id: string, input: unknown) {
  if (!Types.ObjectId.isValid(id)) throw new ServiceError("Payee not found.", 404);
  const data = recipientPatchSchema.parse(input);
  const recipient = await Recipient.findByIdAndUpdate(id, data, { returnDocument: "after", runValidators: true });
  if (!recipient) throw new ServiceError("Payee not found.", 404);
  if (data.name) recipient.initials = data.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  await recipient.save();
  return recipient;
}
export async function deleteRecipient(id: string) {
  if (!Types.ObjectId.isValid(id)) throw new ServiceError("Payee not found.", 404);
  const result = await Recipient.findByIdAndDelete(id);
  if (!result) throw new ServiceError("Payee not found.", 404);
}

export async function createCard(input: unknown) {
  const data = cardSchema.parse(input);
  const lastFour = String(Math.floor(1000 + Math.random() * 9000));
  return Card.create({ ...data, lastFour, status: "Active", spentThisMonth: 0 });
}
export async function updateCard(id: string, input: unknown) {
  if (!Types.ObjectId.isValid(id)) throw new ServiceError("Card not found.", 404);
  const card = await Card.findById(id);
  if (!card) throw new ServiceError("Card not found.", 404);
  if (typeof input !== "object" || input === null) throw new ServiceError("Invalid card update.");
  const update = input as Record<string, unknown>;
  if (update.action === "toggle-freeze") card.status = card.status === "Frozen" ? "Active" : "Frozen";
  else Object.assign(card, cardSchema.partial().parse(update));
  await card.save();
  return card;
}
export async function deleteCard(id: string) {
  if (!Types.ObjectId.isValid(id)) throw new ServiceError("Card not found.", 404);
  const result = await Card.findByIdAndDelete(id);
  if (!result) throw new ServiceError("Card not found.", 404);
}

export async function renameStatement(id: string, input: unknown) {
  if (!Types.ObjectId.isValid(id)) throw new ServiceError("Statement not found.", 404);
  const data = statementPatchSchema.parse(input);
  const statement = await Statement.findByIdAndUpdate(id, data, { returnDocument: "after", runValidators: true });
  if (!statement) throw new ServiceError("Statement not found.", 404);
  return statement;
}
