
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(COOKIE_NAME)?.value;

    if (!verifyAdminToken(token)) {
      return NextResponse.json(
        { error: "请先登录管理员账号" },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("products")
      .select("*")
      .order("id", { ascending: true });

   if (error) {
  console.error("Admin products error:", {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint
  });

  return NextResponse.json(
    {
      error: "读取商品失败",
      details: error.message,
      code: error.code
    },
    { status: 500 }
  );
}

    return NextResponse.json(data ?? []);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}
