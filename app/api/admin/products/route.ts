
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
  console.error("Admin products error:", error);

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
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "商品 ID 不正确" },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return NextResponse.json(
          { error: "商品名称不能为空" },
          { status: 400 }
        );
      }
      updates.name = body.name.trim();
    }

    if (body.name_en !== undefined) {
      updates.name_en = String(body.name_en).trim();
    }
    if (body.name_ar !== undefined) {
  updates.name_ar = String(body.name_ar).trim();
}
    if (body.category !== undefined) {
  if (typeof body.category !== "string" || !body.category.trim()) {
    return NextResponse.json(
      { error: "商品分类不能为空" },
      { status: 400 }
    );
  }

  updates.category = body.category.trim();
}
if (body.image_url !== undefined) {
  if (
    typeof body.image_url !== "string" ||
    body.image_url.length > 2000
  ) {
    return NextResponse.json(
      { error: "商品图片地址不正确" },
      { status: 400 }
    );
  }

  updates.image_url = body.image_url.trim();
}
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json(
          { error: "商品价格不正确" },
          { status: 400 }
        );
      }
      updates.price = price;
    }

    if (body.stock_quantity !== undefined) {
      const stock = Number(body.stock_quantity);
      if (!Number.isInteger(stock) || stock < 0) {
        return NextResponse.json(
          { error: "库存数量不正确" },
          { status: 400 }
        );
      }
      updates.stock_quantity = stock;
    }

    if (body.is_active !== undefined) {
      if (typeof body.is_active !== "boolean") {
        return NextResponse.json(
          { error: "商品状态不正确" },
          { status: 400 }
        );
      }
      updates.is_active = body.is_active;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "没有提供需要修改的内容" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("products")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: "修改商品失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      product: data
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}
export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(COOKIE_NAME)?.value;

    if (!verifyAdminToken(token)) {
      return NextResponse.json(
        { error: "请先登录管理员账号" },
        { status: 401 }
      );
    }

    const body = await req.json();

    if (!body.name || !body.category) {
      return NextResponse.json(
        { error: "商品名称和分类不能为空" },
        { status: 400 }
      );
    }

    const price = Number(body.price ?? 0);
    const stock = Number(body.stock_quantity ?? 0);

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "商品价格不正确" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "库存数量不正确" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("products")
      .insert({
        name: String(body.name).trim(),
        name_en: String(body.name_en ?? "").trim(),
        category: String(body.category).trim(),
        price,
        unit: String(body.unit ?? "个").trim(),
        emoji: String(body.emoji ?? "🛒"),
        tag: String(body.tag ?? "").trim(),
        stock_quantity: stock,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error("Add product error:", error);
      return NextResponse.json(
        { error: "新增商品失败", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      product: data
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}
