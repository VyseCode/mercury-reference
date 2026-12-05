import { z } from "zod";
export const transferSchema = z.object({ fromAccount: z.string().min(1), toAccount: z.string().min(1), amount: z.number().positive().max(10000000).refine((value) => Number.isFinite(value) && Math.round(value * 100) === value * 100, "Use up to two decimal places"), memo: z.string().trim().max(80).optional().default("Internal transfer") }).refine((value) => value.fromAccount !== value.toAccount, { message: "Choose two different accounts", path: ["toAccount"] });
export const recipientSchema = z.object({ name: z.string().trim().min(2).max(80), company: z.string().trim().max(80).optional().default(""), accountLabel: z.string().trim().min(4).max(40), email: z.union([z.email(), z.literal("")]).optional().default("") });
export const recipientPatchSchema = recipientSchema.partial();
export const cardSchema = z.object({ holder: z.string().trim().min(2).max(80), label: z.string().trim().min(2).max(40), kind: z.enum(["Virtual", "Physical"]).default("Virtual"), spendLimit: z.number().positive().max(100000).default(2500) });
export const statementPatchSchema = z.object({ title: z.string().trim().min(3).max(80) });
export const transactionCategorySchema = z.object({ category: z.enum(["Revenue", "Software", "Payroll", "Transfer", "Office", "Travel", "Contractors", "Rent", "Interest", "Insurance"]) });
