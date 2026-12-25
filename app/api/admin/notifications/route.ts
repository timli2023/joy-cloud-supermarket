import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function isAdmin(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

// 获取通知记录
export async function GET(req: NextRequest) {
  try {
    if (!isAdmin(req)) {
      return NextResponse.json(
        { error: "请先登录管理员账号" },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("order_notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      notifications: data || [],
    });
  } catch (error) {
    console.error("读取通知失败:", error);

    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}

// 修改通知发送状态
export async function PATCH(req: NextRequest) {
  try {
    if (!isAdmin(req)) {
      return NextResponse.json(
        { error: "请先登录管理员账号" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { id, delivery_status } = body;

    const validStatuses = ["pending", "sent", "failed"];

    if (
      (typeof id !== "number" && typeof id !== "string") ||
      !id ||
      !validStatuses.includes(delivery_status)
    ) {
      return NextResponse.json(
        { error: "通知编号或状态无效" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("order_notifications")
      .update({ delivery_status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      notification: data,
      message: "通知状态更新成功",
    });
  } catch (error) {
    console.error("更新通知状态失败:", error);

    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}
