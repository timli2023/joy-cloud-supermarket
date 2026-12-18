import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHmac } from "crypto";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();

    const adminPassword = process.env.ADMIN_PASSWORD;
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!adminPassword || !secret) {
      return NextResponse.json(
        { error: "服务器登录配置缺失" },
        { status: 500 }
      );
    }

    if (password !== adminPassword) {
      return NextResponse.json(
        { error: "管理员密码错误" },
        { status: 401 }
      );
    }

    const token = randomBytes(32).toString("hex");
    const signature = createHmac("sha256", secret)
      .update(token)
      .digest("hex");

    const response = NextResponse.json({
      success: true,
      message: "登录成功"
    });

    response.cookies.set("joy_admin_session", `${token}.${signature}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "登录请求失败" },
      { status: 400 }
    );
  }
}
