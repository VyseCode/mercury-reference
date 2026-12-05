import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { ServiceError } from "@/lib/services";

export async function apiAction<T>(action: () => Promise<T>, successStatus = 200) {
  try {
    await connectDB();
    const data = await action();
    return NextResponse.json({ data }, { status: successStatus, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = error instanceof ServiceError ? error.status : error instanceof ZodError || error instanceof SyntaxError ? 400 : 503;
    const message = error instanceof ServiceError ? error.message : error instanceof ZodError ? error.issues.map((issue) => issue.message).join(" ") : error instanceof SyntaxError ? "Request body must be valid JSON." : "Local MongoDB is unavailable. Start MongoDB and refresh to retry.";
    if (status === 503) console.error("Mercury reference API database error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
  }
}
