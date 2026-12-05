import { apiAction } from "@/lib/http";
import { Statement } from "@/models";
export const dynamic = "force-dynamic";
export async function GET() { return apiAction(() => Statement.find().sort({ date: -1 }).lean()); }
