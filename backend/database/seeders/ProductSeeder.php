<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Serum Vitamina C',
                'description' => 'Tratamiento facial con vitamina C para complementar tu rutina de cuidado de la piel.',
                'price' => 39.99,
                'stock' => 18,
                'image' => '/images/products/serum-vitamina-c.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Crema Hidratante',
                'description' => 'Crema facial hidratante para nutrir y mantener la piel suave durante el día.',
                'price' => 19.99,
                'stock' => 29,
                'image' => '/images/products/crema-hidratante.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Limpiador Facial',
                'description' => 'Limpiador facial suave que elimina impurezas y ayuda a mantener la piel fresca.',
                'price' => 29.99,
                'stock' => 13,
                'image' => '/images/products/limpiador-facial.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Protector Solar SPF 50',
                'description' => 'Protector solar facial SPF 50 para ayudar a proteger la piel de los rayos UVA y UVB.',
                'price' => 24.99,
                'stock' => 7,
                'image' => '/images/products/protector-solar.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Kit de Cuidado Facial',
                'description' => 'Set de cuidado facial que reúne productos esenciales para una rutina completa de belleza.',
                'price' => 34.99,
                'stock' => 12,
                'image' => '/images/products/kit-cuidado-facial.jpg',
                'is_active' => true,
            ],
        ];

        foreach ($products as $product) {
            Product::updateOrCreate(
                ['name' => $product['name']],
                $product
            );
        }
    }
}
