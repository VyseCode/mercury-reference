import { apiAction } from "@/lib/http";
import { createTransfer } from "@/lib/services";
export async function POST(request: Request) { return apiAction(async () => createTransfer(await request.json()), 201); }
