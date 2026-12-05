import { apiAction } from "@/lib/http";
import { getDashboard } from "@/lib/services";
export const dynamic = "force-dynamic";
export async function GET() { return apiAction(getDashboard); }
