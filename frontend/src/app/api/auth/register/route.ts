import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, password_confirmation } =
      await request.json();

    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
        password_confirmation,
      }),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: data.message || "No se pudo completar el registro.",
          errors: data.errors || null,
        },
        { status: response.status }
      );
    }

    // Obtener el token para iniciar sesión automáticamente
    const loginResponse = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const loginData = await loginResponse.json();

    if (!loginResponse.ok || !loginData.token) {
      return NextResponse.json({
        success: true,
        message: "Cuenta creada. Ya puedes iniciar sesión.",
        user: data.user,
      });
    }

    const result = NextResponse.json({
      success: true,
      message: data.message,
      user: loginData.user,
    });

    result.cookies.set("auth_token", loginData.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return result;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Error al conectar con el servidor.",
      },
      { status: 500 }
    );
  }
}
