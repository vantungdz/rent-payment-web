import { getBillById } from "@/services/billService";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    return Response.json({ error: "Bill ID required" }, { status: 400 });
  }

  const result = await getBillById(id);
  if (!result) {
    return Response.json({ error: "Bill not found" }, { status: 404 });
  }

  return Response.json(result);
}
