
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

    if (
      !name?.trim() ||
      !phone?.trim() ||
      !fulfillment_method ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "请填写完整订单信息" },
        { status: 400 }
      );
    }

    if (!["delivery", "pickup"].includes(fulfillment_method)) {
      return NextResponse.json(
        { error: "配送方式无效" },
        { status: 400 }
      );
    }

    if (
      fulfillment_method === "delivery" &&
      !delivery_address?.trim()
    ) {
      return NextResponse.json(
        { error: "请填写配送地址" },
        { status: 400 }
      );
    }

    const productIds = items.map((item: any) =>
      Number(item.product_id)
    );

    if (
      productIds.some(
        (id: number) => !Number.isInteger(id) || id <= 0
      )
    ) {
      return NextResponse.json(
        { error: "商品编号无效" },
        { status: 400 }
      );
    }

    const { data: products, error: productError } =
      await supabaseAdmin
        .from("products")
        .select("id, name, price, stock_quantity, is_active")
        .in("id", productIds);

    if (productError || !products) {
      return NextResponse.json(
        { error: "读取商品失败" },
        { status: 500 }
      );
    }

    const orderItems = [];

    for (const item of items) {
      const product = products.find(
        (p) => p.id === Number(item.product_id)
      );

      const quantity = Number(item.quantity);

      if (
        !product ||
        !product.is_active ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return NextResponse.json(
          { error: "订单中存在无效商品" },
          { status: 400 }
        );
      }

      if (quantity > product.stock_quantity) {
        return NextResponse.json(
          { error: `商品 ${product.name} 库存不足` },
          { status: 400 }
        );
      }

      const unitPrice = Number(product.price);

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity,
        unit_price: unitPrice,
        line_total: unitPrice * quantity,
      });
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.line_total,
      0
    );

    const { data: order, error: orderError } =
      await supabaseAdmin
        .from("orders")
        .insert({
          order_no: `JC-${Date.now()}`,
          name: name.trim(),
          phone: phone.trim(),
          fulfillment_method,
          delivery_address: (delivery_address ?? "").trim(),
          subtotal,
          status: "pending",
        })
        .select()
        .single();

   if (orderError || !order) {
  console.error("Create order error:", orderError);

  return NextResponse.json(
    {
      error: orderError?.message || "订单数据为空",
      details: orderError?.details,
      hint: orderError?.hint,
      code: orderError?.code,
    },
    { status: 500 }
  );
}

    const { error: itemsError } = await supabaseAdmin
      .from("order_items")
      .insert(
        orderItems.map((item) => ({
          order_id: order.id,
          ...item,
        }))
      );

    if (itemsError) {
      console.error("Order items error:", itemsError);

      await supabaseAdmin
        .from("orders")
        .delete()
        .eq("id", order.id);

      return NextResponse.json(
        { error: "保存订单商品失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      order,
      message: "订单提交成功",
    });
  } catch (error) {
    console.error("Order error:", error);

    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}
