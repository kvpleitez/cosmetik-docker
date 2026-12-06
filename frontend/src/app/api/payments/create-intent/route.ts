import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Debes iniciar sesión para realizar el pago.",
        },
        { status: 401 }
      );
    }

    const { order_id } = await request.json();

    if (!order_id || !Number.isInteger(Number(order_id))) {
      return NextResponse.json(
        {
          success: false,
          message: "El identificador de la orden no es válido.",
        },
        { status: 422 }
      );
    }

    const response = await fetch(
      `${API_URL}/payments/create-intent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_id: Number(order_id),
        }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "No se pudo conectar con el servidor de pagos.",
      },
      { status: 500 }
    );
  }
}
