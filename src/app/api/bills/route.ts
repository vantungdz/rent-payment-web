import { createBill as createBillService, getBills } from "@/services/billService";

export const dynamic = "force-dynamic";

export async function GET() {
  const bills = await getBills();
  return Response.json(bills);
}

export async function POST(request: Request) {
  let body: { title: string; totalAmount: number; userIds: string[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { title, totalAmount, userIds } = body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return Response.json({ error: "title is required" }, { status: 400 });
  }

  if (typeof totalAmount !== "number" || totalAmount <= 0 || !Number.isFinite(totalAmount)) {
    return Response.json({ error: "totalAmount must be a positive number" }, { status: 400 });
  }

  if (!Array.isArray(userIds) || userIds.length === 0) {
    return Response.json({ error: "At least one user must be selected" }, { status: 400 });
  }

  try {
    const createdBy = userIds[0];
    const billId = await createBillService(title, totalAmount, userIds, createdBy);
    return Response.json({ success: true, billId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create bill";
    return Response.json({ error: message }, { status: 400 });
  }
}
