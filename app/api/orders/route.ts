
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";


export async function PATCH(req: NextRequest) {
  try {
    const token = req.cookies.get(COOKIE_NAME)?.value;

    if (!verifyAdminToken(token)) {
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

    const { data, error } = await supabaseAdmin.rpc(
      "update_order_status_with_stock",
      {
        p_order_id: id,
        p_status: status,
      }
    );

    if (error) {
      console.error("更新订单状态失败:", error);

      return NextResponse.json(
        { error: error.message || "更新订单状态失败" },
        { status: 400 }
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

    const normalizedItems = items.map((item: any) => ({
      product_id: Number(item.product_id),
      quantity: Number(item.quantity),
    }));

    if (
      normalizedItems.some(
        (item: any) =>
          !Number.isInteger(item.product_id) ||
          item.product_id <= 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
      )
    ) {
      return NextResponse.json(
        { error: "商品编号或数量无效" },
        { status: 400 }
      );
    }

    // 合并重复商品，避免重复扣减时产生错误
    const mergedItems = Object.values(
      normalizedItems.reduce((acc: any, item: any) => {
        acc[item.product_id] = acc[item.product_id] || {
          product_id: item.product_id,
          quantity: 0,
        };

        acc[item.product_id].quantity += item.quantity;
        return acc;
      }, {})
    );

    const { data, error } = await supabaseAdmin.rpc(
      "create_order_with_stock",
      {
        p_customer_name: name.trim(),
        p_phone: phone.trim(),
        p_fulfillment_method: fulfillment_method,
        p_delivery_address: (delivery_address ?? "").trim(),
        p_items: mergedItems,
      }
    );

    if (error) {
      console.error("订单提交失败:", error);

      return NextResponse.json(
        { error: error.message || "订单提交失败" },
        { status: 400 }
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
