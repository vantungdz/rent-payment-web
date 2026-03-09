import { confirmPayment } from "@/services/paymentService";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  let body: { billMemberId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { billMemberId } = body;
  if (!billMemberId || typeof billMemberId !== "string") {
    return Response.json({ error: "billMemberId is required" }, { status: 400 });
  }

  const ok = await confirmPayment(billMemberId);
  if (!ok) {
    return Response.json(
      { error: "Member not found or status is not waiting_confirmation" },
      { status: 400 }
    );
  }

  return Response.json({ success: true });
}
