import { Types } from "mongoose";
import { apiAction } from "@/lib/http";
import { categorizeTransaction, ServiceError } from "@/lib/services";
import { Transaction, Account } from "@/models";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return apiAction(async () => {
    if (!Types.ObjectId.isValid(id)) throw new ServiceError("Transaction not found.", 404);
    const transaction = await Transaction.findById(id).lean();
    if (!transaction) throw new ServiceError("Transaction not found.", 404);
    const account = await Account.findOne({ key: transaction.accountKey }).lean();
    return { transaction, account };
  });
}
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return apiAction(async () => categorizeTransaction(id, await request.json()));
}
