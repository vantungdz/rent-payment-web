import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { requestConfirmation } from "@/services/paymentService";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return Response.json({ error: "Invalid or expired token" }, { status: 401 });
  }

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

  const db = await getDB();
  const member = await db.collection("bill_members").findOne({
    _id: new ObjectId(billMemberId),
  });
  if (!member) {
    return Response.json({ error: "Member not found" }, { status: 404 });
  }
  const userId = (member as unknown as { userId: ObjectId }).userId;
  if (userId.toString() !== payload.userId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const ok = await requestConfirmation(billMemberId);
  if (!ok) {
    return Response.json(
      { error: "Member not found or status is not pending" },
      { status: 400 }
    );
  }

  return Response.json({ success: true });
}
