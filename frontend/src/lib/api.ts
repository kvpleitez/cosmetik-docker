const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  stock: number;
  image: string | null;
  is_active: boolean;
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`, {
    next: {
      revalidate: 60,
      tags: ["products"],
    },
  });

  if (!response.ok) {
    throw new Error("No se pudieron obtener los productos");
  }

  const result = await response.json();

  return result.data;
}
