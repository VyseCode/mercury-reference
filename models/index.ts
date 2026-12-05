import mongoose, { Schema } from "mongoose";

const AccountSchema = new Schema({ key: { type: String, required: true, unique: true }, name: { type: String, required: true }, type: { type: String, enum: ["checking", "savings", "treasury"], required: true }, number: { type: String, required: true }, balance: { type: Number, required: true, default: 0 }, currency: { type: String, default: "USD" }, status: { type: String, default: "Active" }, tint: { type: String, default: "blue" } }, { timestamps: true });
const RecipientSchema = new Schema({ seedKey: { type: String, unique: true, sparse: true }, name: { type: String, required: true }, company: { type: String, default: "" }, accountLabel: { type: String, required: true }, email: { type: String, default: "" }, initials: { type: String, default: "" } }, { timestamps: true });
const TransactionSchema = new Schema({ description: { type: String, required: true }, merchant: { type: String, default: "" }, amount: { type: Number, required: true }, direction: { type: String, enum: ["in", "out"], required: true }, category: { type: String, required: true }, status: { type: String, default: "Completed" }, date: { type: Date, required: true }, accountKey: { type: String, required: true }, reference: { type: String, required: true, unique: true }, simulated: { type: Boolean, default: false } }, { timestamps: true });
TransactionSchema.index({ date: -1 });
TransactionSchema.index({ accountKey: 1, date: -1 });
const CardSchema = new Schema({ seedKey: { type: String, unique: true, sparse: true }, holder: { type: String, required: true }, lastFour: { type: String, required: true }, label: { type: String, required: true }, kind: { type: String, enum: ["Virtual", "Physical"], default: "Virtual" }, status: { type: String, enum: ["Active", "Frozen"], default: "Active" }, spendLimit: { type: Number, default: 2500 }, spentThisMonth: { type: Number, default: 0 } }, { timestamps: true });
const StatementSchema = new Schema({ seedKey: { type: String, unique: true, sparse: true }, title: { type: String, required: true }, period: { type: String, required: true }, date: { type: Date, required: true }, size: { type: String, required: true }, accountKey: { type: String, required: true }, status: { type: String, default: "Ready" } }, { timestamps: true });
export const Account = mongoose.models.Account || mongoose.model("Account", AccountSchema);
export const Recipient = mongoose.models.Recipient || mongoose.model("Recipient", RecipientSchema);
export const Transaction = mongoose.models.Transaction || mongoose.model("Transaction", TransactionSchema);
export const Card = mongoose.models.Card || mongoose.model("Card", CardSchema);
export const Statement = mongoose.models.Statement || mongoose.model("Statement", StatementSchema);
