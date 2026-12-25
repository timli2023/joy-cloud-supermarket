
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const orderNumber =
      typeof body.order_number === "string"
        ? body.order_number.trim()
        : "";

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim()
        : "";

    if (!orderNumber || !phone) {
      return NextResponse.json(
        { error: "请输入订单编号和电话号码" },
        { status: 400 }
      );
    }

    if (orderNumber.length > 100 || phone.length > 50) {
      return NextResponse.json(
        { error: "输入内容无效" },
        { status: 400 }
      );
    }

    // 同时验证订单编号和下单电话号码
    const { data: order, error: orderError } =
      await supabaseAdmin
        .from("orders")
        .select(
          "id, order_number, status, fulfillment_method, subtotal, currency, created_at"
        )
        .eq("order_number", orderNumber)
        .eq("phone", phone)
        .maybeSingle();

    if (orderError) {
      console.error("订单查询失败:", orderError);

      return NextResponse.json(
        { error: "订单查询失败" },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: "没有找到订单" },
        { status: 404 }
      );
    }

    // 读取订单商品明细
    const { data: items, error: itemsError } =
      await supabaseAdmin
        .from("order_items")
        .select(
          "product_name, quantity, unit_price, line_total"
        )
        .eq("order_id", order.id);

    if (itemsError) {
      console.error("读取订单商品失败:", itemsError);

      return NextResponse.json(
        { error: "读取订单商品失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        order_number: order.order_number,
        status: order.status,
        fulfillment_method: order.fulfillment_method,
        subtotal: order.subtotal,
        currency: order.currency,
        created_at: order.created_at,
        items: items || [],
      },
    });
  } catch (error) {
    console.error("订单查询 API 错误:", error);

    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}
