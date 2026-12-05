import { apiAction } from "@/lib/http";
import { listTransactions } from "@/lib/services";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const url = new URL(request.url);
  return apiAction(() => listTransactions(url.searchParams.get("q") || "", url.searchParams.get("category") || "all"));
}
