import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Statement, Transaction } from "@/models";
import { ServiceError } from "@/lib/services";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) throw new ServiceError("Statement not found.", 404);
    const statement = await Statement.findById(id).lean();
    if (!statement) throw new ServiceError("Statement not found.", 404);
    const entries = await Transaction.find({ accountKey: statement.accountKey }).sort({ date: -1 }).lean();
    const quote = (value: string) => "\"" + value.replaceAll("\"", "\"\"") + "\"";
    const lines = ["Date,Description,Category,Debit,Credit,Reference", ...entries.map((entry) => [entry.date.toISOString().slice(0, 10), quote(entry.description), quote(entry.category), entry.direction === "out" ? entry.amount.toFixed(2) : "", entry.direction === "in" ? entry.amount.toFixed(2) : "", quote(entry.reference)].join(","))];
    const body = ["Demo statement export — simulated reference data only", "", ...lines].join("\n");
    return new Response(body, { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=mercury-demo-statement.csv", "Cache-Control": "no-store" } });
  } catch (error) {
    const status = error instanceof ServiceError ? error.status : 503;
    const message = error instanceof ServiceError ? error.message : "Local MongoDB is unavailable. Start MongoDB and retry.";
    return Response.json({ error: message }, { status });
  }
}
