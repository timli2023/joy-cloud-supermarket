
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function authorized(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

function unauthorized() {
  return NextResponse.json(
    { error: "请先登录管理员账号" },
    { status: 401 }
  );
}

// 读取分类
export async function GET(req: NextRequest) {
  if (!authorized(req)) return unauthorized();

  try {
    const { data, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: "读取分类失败", details: error.message },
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

// 新增分类
export async function POST(req: NextRequest) {
  if (!authorized(req)) return unauthorized();

  try {
    const body = await req.json();

    const value = String(body.value ?? "").trim();
    const name_zh = String(body.name_zh ?? "").trim();
    const name_en = String(body.name_en ?? "").trim();
    const name_ar = String(body.name_ar ?? "").trim();

    if (!value || !name_zh || !name_en || !name_ar) {
      return NextResponse.json(
        { error: "请填写分类值和三种语言名称" },
        { status: 400 }
      );
    }

    const { data: last } = await supabaseAdmin
      .from("categories")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data, error } = await supabaseAdmin
      .from("categories")
      .insert({
        value,
        name_zh,
        name_en,
        name_ar,
        sort_order: (last?.sort_order ?? 0) + 1,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "新增分类失败，分类值可能已经存在", details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, category: data });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}

// 修改分类
export async function PATCH(req: NextRequest) {
  if (!authorized(req)) return unauthorized();

  try {
    const body = await req.json();
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "分类 ID 不正确" },
        { status: 400 }
      );
    }

    const value = String(body.value ?? "").trim();
    const name_zh = String(body.name_zh ?? "").trim();
    const name_en = String(body.name_en ?? "").trim();
    const name_ar = String(body.name_ar ?? "").trim();

    if (!value || !name_zh || !name_en || !name_ar) {
      return NextResponse.json(
        { error: "请填写完整的分类信息" },
        { status: 400 }
      );
    }

    const { data: oldCategory, error: readError } = await supabaseAdmin
      .from("categories")
      .select("value")
      .eq("id", id)
      .single();

    if (readError || !oldCategory) {
      return NextResponse.json(
        { error: "找不到这个分类" },
        { status: 404 }
      );
    }

    // 分类值被商品使用时，不允许直接修改
    if (oldCategory.value !== value) {
      const { count, error: countError } = await supabaseAdmin
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("category", oldCategory.value);

      if (countError) {
        return NextResponse.json(
          { error: "检查商品分类失败" },
          { status: 500 }
        );
      }

      if ((count ?? 0) > 0) {
        return NextResponse.json(
          { error: "这个分类已有商品使用，不能修改分类值。可以修改三种语言名称。" },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabaseAdmin
      .from("categories")
      .update({ value, name_zh, name_en, name_ar })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "修改分类失败", details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, category: data });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}

// 删除分类：如果仍有商品使用，则禁止删除
export async function DELETE(req: NextRequest) {
  if (!authorized(req)) return unauthorized();

  try {
    const body = await req.json();
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "分类 ID 不正确" },
        { status: 400 }
      );
    }

    const { data: category, error: readError } = await supabaseAdmin
      .from("categories")
      .select("value")
      .eq("id", id)
      .single();

    if (readError || !category) {
      return NextResponse.json(
        { error: "找不到这个分类" },
        { status: 404 }
      );
    }

    const { count, error: countError } = await supabaseAdmin
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category", category.value);

    if (countError) {
      return NextResponse.json(
        { error: "检查商品失败，暂时不能删除" },
        { status: 500 }
      );
    }

    if ((count ?? 0) > 0) {
      return NextResponse.json(
        { error: `这个分类还有 ${count} 个商品，不能删除。请先调整这些商品的分类。` },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("categories")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: "删除分类失败", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}

// 调整分类顺序
export async function PUT(req: NextRequest) {
  if (!authorized(req)) return unauthorized();

  try {
    const body = await req.json();
    const items = body.items;

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: "排序数据不正确" },
        { status: 400 }
      );
    }

    for (let i = 0; i < items.length; i++) {
      const id = Number(items[i].id);

      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json(
          { error: "分类 ID 不正确" },
          { status: 400 }
        );
      }

      const { error } = await supabaseAdmin
        .from("categories")
        .update({ sort_order: i + 1 })
        .eq("id", id);

      if (error) {
        return NextResponse.json(
          { error: "更新分类顺序失败", details: error.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "服务器发生错误" },
      { status: 500 }
    );
  }
}
