import { apiAction } from "@/lib/http";
import { deleteRecipient, updateRecipient } from "@/lib/services";
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return apiAction(async () => updateRecipient(id, await request.json()));
}
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return apiAction(async () => { await deleteRecipient(id); return { deleted: true }; });
}
