import { apiAction } from "@/lib/http";
import { createRecipient } from "@/lib/services";
import { Recipient } from "@/models";
export const dynamic = "force-dynamic";
export async function GET() { return apiAction(() => Recipient.find().sort({ name: 1 }).lean()); }
export async function POST(request: Request) { return apiAction(async () => createRecipient(await request.json()), 201); }
