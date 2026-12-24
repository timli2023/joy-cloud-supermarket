
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      name,
      phone,
      fulfillment_method,
      delivery_address,
      items,
    } = body;

    // 检查顾客信息
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      !fulfillment_method ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "请填写完整订单信息" },
        { status: 400 }
      );
    }

    // 检查配送方式
    if (!["delivery", "pickup"].includes(fulfillment_method)) {
      return NextResponse.json(
        { error: "配送方式无效" },
        { status: 400 }
      );
    }

    if (
      fulfillment_method === "delivery" &&
      (typeof delivery_address !== "string" ||
        !delivery_address.trim())
    ) {
      return NextResponse.json(
        { error: "请填写配送地址" },
        { status: 400 }
      );
    }

    // 合并重复商品
    const itemMap = new Map<number, number>();

    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (
        !Number.isSafeInteger(productId) ||
        productId <= 0 ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        return NextResponse.json(
          { error: "商品编号或数量无效" },
          { status: 400 }
        );
      }

      const total = (itemMap.get(productId) || 0) + quantity;

      if (!Number.isSafeInteger(total)) {
        return NextResponse.json(
          { error: "商品数量过大" },
          { status: 400 }
        );
      }

      itemMap.set(productId, total);
    }

    const normalizedItems = Array.from(
      itemMap,
      ([product_id, quantity]) => ({
        product_id,
        quantity,
      })
    );

    // 调用数据库事务：创建订单、保存明细、扣减库存
    const { data, error } = await supabaseAdmin.rpc(
      "create_order_with_stock",
      {
        p_customer_name: name.trim(),
        p_phone: phone.trim(),
        p_fulfillment_method: fulfillment_method,
        p_delivery_address: (delivery_address ?? "").trim(),
        p_items: normalizedItems,
      }
    );

    if (error) {
      console.error("订单提交失败:", error);

      return NextResponse.json(
        { error: error.message || "订单提交失败" },
        { status: 400 }
      );
    }

    if (!data || !data.order) {
      return NextResponse.json(
        { error: "订单创建失败，未收到订单数据" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      order: data.order,
      message: "订单提交成功",
    });

  } catch (error) {
    console.error("Order error:", error);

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
