import { apiAction } from "@/lib/http";
import { renameStatement } from "@/lib/services";
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return apiAction(async () => renameStatement(id, await request.json()));
}
