import { NextRequest, NextResponse } from "next/server";
import { searchDoctors } from "@/lib/data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const data = await searchDoctors({
    disease: searchParams.get("disease") ?? "",
    type: searchParams.get("type") ?? "allopathic"
  });

  return NextResponse.json({ data });
}
