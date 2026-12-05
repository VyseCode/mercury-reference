import { apiAction } from "@/lib/http";
import { deleteCard, updateCard } from "@/lib/services";
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return apiAction(async () => updateCard(id, await request.json()));
}
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return apiAction(async () => { await deleteCard(id); return { deleted: true }; });
}
