import { apiAction } from "@/lib/http";
import { createCard } from "@/lib/services";
import { Card } from "@/models";
export const dynamic = "force-dynamic";
export async function GET() { return apiAction(() => Card.find().sort({ createdAt: 1 }).lean()); }
export async function POST(request: Request) { return apiAction(async () => createCard(await request.json()), 201); }
