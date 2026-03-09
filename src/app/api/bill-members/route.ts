import { getAllBillMembers } from "@/services/billService";

export const dynamic = "force-dynamic";

export async function GET() {
  const members = await getAllBillMembers();
  return Response.json(members);
}
