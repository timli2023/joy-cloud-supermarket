
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const validStatuses = [
  "pending",
  "confirmed",
  "preparing",
  "completed",
  "cancelled",
];

function isAdmin(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

// 获取全部订单
export async function GET(req: NextRequest) {
  try {
    if (!isAdmin(req)) {
      return NextResponse.json(
        { error: "请先登录管理员账号" },
        { status: 401 }
      );
    }

    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
  console.error("读取订单失败:", error);
  return NextResponse.json(
    { error: error.message },
    { status: 500 }
  );
}

    if (!orders || orders.length === 0) {
      return NextResponse.json([]);
    }

    const orderIds = orders.map((order) => order.id);

    const { data: items, error: itemsError } = await supabaseAdmin
      .from("order_items")
      .select("*")
      .in("order_id", orderIds);

  if (itemsError) {
  console.error("读取订单商品失败:", itemsError);
  return NextResponse.json(
    { error: itemsError.message },
    { status: 500 }
  );
}

    const result = orders.map((order) => ({
      ...order,
      items: (items || []).filter(
        (item) => item.order_id === order.id
      ),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}

// 修改订单状态


export async function PATCH(req: NextRequest) {
  try {
    if (!isAdmin(req)) {
      return NextResponse.json(
        { error: "请先登录管理员账号" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { id, status } = body;

    const validStatuses = [
      "pending",
      "confirmed",
      "preparing",
      "completed",
      "cancelled",
    ];

    if (
      !id ||
      typeof id !== "string" ||
      !validStatuses.includes(status)
    ) {
      return NextResponse.json(
        { error: "订单编号或订单状态无效" },
        { status: 400 }
      );
    }

    // 调用数据库函数：更新订单状态并恢复库存
    const { data, error } = await supabaseAdmin.rpc(
      "update_order_status_with_stock",
      {
        p_order_id: id,
        p_status: status,
      }
    );

    if (error) {
      console.error("修改订单状态失败:", error);

      return NextResponse.json(
        { error: error.message || "修改订单状态失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      order: data.order,
      message: data.message,
    });

  } catch (error) {
    console.error("Orders PATCH error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "服务器发生错误",
      },
      { status: 500 }
    );
  }
}
