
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

    // 更新订单状态，并在取消时自动恢复库存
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

    const order = data?.order;

    if (!order) {
      return NextResponse.json(
        { error: "没有收到订单数据" },
        { status: 500 }
      );
    }

    // 三种语言的订单状态名称
    const statusNames = {
      pending: {
        zh: "待确认",
        en: "Pending",
        ar: "قيد الانتظار",
      },
      confirmed: {
        zh: "已确认",
        en: "Confirmed",
        ar: "تم التأكيد",
      },
      preparing: {
        zh: "正在准备",
        en: "Preparing",
        ar: "قيد التجهيز",
      },
      completed: {
        zh: "已完成",
        en: "Completed",
        ar: "مكتمل",
      },
      cancelled: {
        zh: "已取消",
        en: "Cancelled",
        ar: "ملغي",
      },
    };

    const names = statusNames[
      status as keyof typeof statusNames
    ];

    // 生成三种语言的通知内容
    const messageZh =
      `您的订单 ${order.order_number} 状态已更新为：${names.zh}。`;

    const messageEn =
      `Your order ${order.order_number} status has been updated to: ${names.en}.`;

    const messageAr =
      `تم تحديث حالة طلبك ${order.order_number} إلى: ${names.ar}.`;

    // 保存通知记录
    const { error: notificationError } = await supabaseAdmin
      .from("order_notifications")
      .insert({
        order_id: order.id,
        order_number: order.order_number,
        phone: order.phone,
        status: status,
        message_zh: messageZh,
        message_en: messageEn,
        message_ar: messageAr,
        delivery_status: "pending",
      });

    if (notificationError) {
      console.error("保存订单通知失败:", notificationError);
    }

    return NextResponse.json({
      success: true,
      order,
      message: data.message,
      notification_saved: !notificationError,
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
