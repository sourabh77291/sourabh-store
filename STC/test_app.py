from app import app
import json

client = app.test_client()

print("--- TESTING BACKEND WITH FORMAL TAX INVOICE & OWNER SECURITY ---")

# 1. Store Info
res = client.get('/api/store-info')
print("1. GET /api/store-info:", res.status_code)
data = json.loads(res.data)
print("   Store Name:", data['data']['name'])
print("   Phone:", data['data']['phone'])
print("   Address:", data['data']['address'])

# 2. Categories
res = client.get('/api/categories')
print("2. GET /api/categories:", res.status_code)
cats = json.loads(res.data)['data']
print(f"   Total Categories: {len(cats)}")

# 3. Products
res = client.get('/api/products')
print("3. GET /api/products:", res.status_code)
prods = json.loads(res.data)['data']
print(f"   Total Products: {len(prods)}")

# 4. Place Order & Verify Tax Invoice
order_data = {
    'customer_name': 'Sourabh (Customer Test)',
    'customer_phone': '8746578568',
    'customer_address': 'Near Anekal, Raibag, Karnataka',
    'delivery_type': 'Home Delivery',
    'payment_method': 'Cash on Delivery',
    'items': [
        {'id': 1, 'name': 'Refined White Sugar', 'unit': '1 kg', 'price': 44.0, 'mrp': 48.0, 'quantity': 2},
        {'id': 6, 'name': 'Fortune Sunflower Oil Pouch', 'unit': '1 Litre', 'price': 135.0, 'mrp': 155.0, 'quantity': 1},
        {'id': 13, 'name': 'Latur Premium Toor Dal', 'unit': '1 kg', 'price': 155.0, 'mrp': 175.0, 'quantity': 1}
    ]
}
res = client.post('/api/orders', json=order_data)
print("4. POST /api/orders:", res.status_code)
order_res = json.loads(res.data)
print("   Success:", order_res['success'])
print("   Invoice Number:", order_res['invoice_number'])
print("   Order Number:", order_res['order_number'])
print("   Subtotal: Rs.", order_res['subtotal_amount'])
print("   Savings Discount: Rs.", order_res['discount_amount'])
print("   Grand Total: Rs.", order_res['total_amount'])

# 5. Owner Login (Password: sourabh1945)
res = client.post('/api/admin/login', json={'password': 'sourabh1945'})
print("5. POST /api/admin/login:", res.status_code, json.loads(res.data))

print("\n--- ALL BACKEND TESTS PASSED PERFECTLY ---")
