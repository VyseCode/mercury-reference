import { apiAction } from "@/lib/http";
import { Account } from "@/models";
export const dynamic = "force-dynamic";
export async function GET() { return apiAction(() => Account.find().sort({ type: 1 }).lean()); }
