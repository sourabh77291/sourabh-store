import sqlite3
import os
import werkzeug.security as security

DB_PATH = os.path.join(os.path.dirname(__file__), 'sourabh_store.db')

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # Create Store Info Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS store_info (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            tagline TEXT,
            phone TEXT NOT NULL,
            address TEXT NOT NULL,
            established_year TEXT NOT NULL,
            about_us TEXT NOT NULL,
            admin_password_hash TEXT NOT NULL,
            owner_name TEXT DEFAULT 'Sourabh (Owner)'
        )
    ''')

    # Create Categories Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            icon TEXT NOT NULL,
            display_order INTEGER DEFAULT 0
        )
    ''')

    # Create Products Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            unit TEXT NOT NULL,
            price REAL NOT NULL,
            mrp REAL,
            image_url TEXT,
            description TEXT,
            is_in_stock INTEGER DEFAULT 1,
            is_featured INTEGER DEFAULT 0,
            FOREIGN KEY (category_id) REFERENCES categories (id)
        )
    ''')

    # Create Orders Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_number TEXT NOT NULL UNIQUE,
            invoice_number TEXT,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            customer_address TEXT NOT NULL,
            delivery_type TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            items_json TEXT NOT NULL,
            subtotal_amount REAL DEFAULT 0,
            discount_amount REAL DEFAULT 0,
            delivery_charge REAL DEFAULT 0,
            total_amount REAL NOT NULL,
            status TEXT DEFAULT 'Confirmed',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Auto Migration Check for missing columns
    cursor.execute("PRAGMA table_info(orders)")
    columns = [row[1] for row in cursor.fetchall()]
    if 'invoice_number' not in columns:
        try: cursor.execute("ALTER TABLE orders ADD COLUMN invoice_number TEXT")
        except Exception: pass
    if 'subtotal_amount' not in columns:
        try: cursor.execute("ALTER TABLE orders ADD COLUMN subtotal_amount REAL DEFAULT 0")
        except Exception: pass
    if 'discount_amount' not in columns:
        try: cursor.execute("ALTER TABLE orders ADD COLUMN discount_amount REAL DEFAULT 0")
        except Exception: pass
    if 'delivery_charge' not in columns:
        try: cursor.execute("ALTER TABLE orders ADD COLUMN delivery_charge REAL DEFAULT 0")
        except Exception: pass

    cursor.execute("PRAGMA table_info(store_info)")
    s_cols = [row[1] for row in cursor.fetchall()]
    if 'owner_name' not in s_cols:
        try: cursor.execute("ALTER TABLE store_info ADD COLUMN owner_name TEXT DEFAULT 'Sourabh (Owner)'")
        except Exception: pass

    conn.commit()

    # Seed Initial Store Info if empty
    cursor.execute('SELECT COUNT(*) FROM store_info')
    if cursor.fetchone()[0] == 0:
        default_pwd_hash = security.generate_password_hash('sourabh1945')
        cursor.execute('''
            INSERT INTO store_info (name, tagline, phone, address, established_year, about_us, admin_password_hash, owner_name)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            'Sourabh Trading Company',
            'Wholesale & Premium Kirana Store • Estd. 1945',
            '8746578568',
            'Near Anekal, Raibag, Karnataka - 591317',
            'Since 1945',
            'Established in 1945, Sourabh Trading Company has been serving the families of Raibag and Anekal with uncompromised quality and honesty for over eight decades. We offer pure unadulterated edible oils, premium pulses & dals, traditional pooja essentials, hand-picked dry fruits, grade-A sugars, and trusted household detergents right at wholesale prices.',
            default_pwd_hash,
            'Sourabh'
        ))

    # Seed Categories if empty
    cursor.execute('SELECT COUNT(*) FROM categories')
    if cursor.fetchone()[0] == 0:
        categories_data = [
            ('Sugar & Sweeteners', '🍬', 1),
            ('Edible Oils & Ghee', '🛢️', 2),
            ('Pulses & Dals', '🌾', 3),
            ('Pooja Essentials', '🪔', 4),
            ('Dry Fruits & Nuts', '🥜', 5),
            ('Detergents & Cleaners', '🧼', 6),
            ('Daily Staples & Spices', '🧂', 7)
        ]
        cursor.executemany('''
            INSERT INTO categories (name, icon, display_order) VALUES (?, ?, ?)
        ''', categories_data)

    conn.commit()

    # SVG Image Data URIs for Clean Product Cards (No Bazaar / Supermarket Photos)
    sugar_svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23ecfdf5'/><circle cx='200' cy='140' r='70' fill='%2310b981' opacity='0.15'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' font-size='64'>🍬</text><text x='50%' y='70%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='20' fill='%23064e3b'>Pure Sugar &amp; Sweeteners</text></svg>"
    oil_svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23fef3c7'/><circle cx='200' cy='140' r='70' fill='%23f59e0b' opacity='0.2'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' font-size='64'>🛢️</text><text x='50%' y='70%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='20' fill='%2392400e'>100% Pure Edible Oil &amp; Ghee</text></svg>"
    dal_svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23fef8ed'/><circle cx='200' cy='140' r='70' fill='%23d97706' opacity='0.15'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' font-size='64'>🌾</text><text x='50%' y='70%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='20' fill='%2378350f'>Latur Pulses &amp; Premium Dals</text></svg>"
    pooja_svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23fff1f2'/><circle cx='200' cy='140' r='70' fill='%23f43f5e' opacity='0.15'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' font-size='64'>🪔</text><text x='50%' y='70%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='20' fill='%239f1239'>Traditional Pooja Items</text></svg>"
    nuts_svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23fdf4ff'/><circle cx='200' cy='140' r='70' fill='%23c084fc' opacity='0.15'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' font-size='64'>🥜</text><text x='50%' y='70%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='20' fill='%236b21a8'>Hand-picked Dry Fruits</text></svg>"
    detergent_svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23f0f9ff'/><circle cx='200' cy='140' r='70' fill='%230284c7' opacity='0.15'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' font-size='64'>🧼</text><text x='50%' y='70%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='20' fill='%23075985'>Detergents &amp; Cleaners</text></svg>"
    staple_svg = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='100%' height='100%' fill='%23f7fee7'/><circle cx='200' cy='140' r='70' fill='%2365a30d' opacity='0.15'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' font-size='64'>🧂</text><text x='50%' y='70%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='bold' font-size='20' fill='%233f6212'>Daily Staples &amp; Spices</text></svg>"

    # Seed Products if empty
    cursor.execute('SELECT COUNT(*) FROM products')
    if cursor.fetchone()[0] == 0:
        cursor.execute('SELECT id, name FROM categories')
        cat_map = {row['name']: row['id'] for row in cursor.fetchall()}

        products_data = [
            # 1. Sugar & Sweeteners
            (cat_map['Sugar & Sweeteners'], 'Refined White Sugar (Premium Grade-A)', '1 kg', 44.0, 48.0, sugar_svg, 'Sparkling white pure refined sugar for tea, coffee, and sweets.', 1, 1),
            (cat_map['Sugar & Sweeteners'], 'Organic Jaggery (Gur Block)', '1 kg', 60.0, 70.0, sugar_svg, '100% natural chemical-free Kolhapur jaggery.', 1, 1),
            (cat_map['Sugar & Sweeteners'], 'Pure Jaggery Powder (Gud Powder)', '500 g', 38.0, 45.0, sugar_svg, 'Easy-to-use granulated jaggery powder for daily beverages.', 1, 0),
            (cat_map['Sugar & Sweeteners'], 'Mishri / Sugar Candy (Thread Mishri)', '250 g', 30.0, 35.0, sugar_svg, 'Traditional Dhaga Mishri ideal for pooja prasad and soothing digestion.', 1, 0),
            (cat_map['Sugar & Sweeteners'], 'Brown Raw Sugar (Khandsari)', '1 kg', 75.0, 85.0, sugar_svg, 'Unrefined natural brown sugar rich in essential minerals.', 1, 0),

            # 2. Edible Oils & Ghee
            (cat_map['Edible Oils & Ghee'], 'Fortune Sunlite Sunflower Oil Pouch', '1 Litre', 135.0, 155.0, oil_svg, 'Refined light sunflower oil rich in Vitamin E & Omega-6.', 1, 1),
            (cat_map['Edible Oils & Ghee'], 'Pure Filtered Groundnut Oil (Shengdana Tel)', '1 Litre', 185.0, 205.0, oil_svg, 'Aromatic cold pressed filtered peanut oil for authentic taste.', 1, 1),
            (cat_map['Edible Oils & Ghee'], 'Kachi Ghani Pure Mustard Oil (Rai Tel)', '1 Litre', 150.0, 170.0, oil_svg, 'Pungent pure mustard oil perfect for pickles and tadka.', 1, 0),
            (cat_map['Edible Oils & Ghee'], 'Parachute 100% Pure Coconut Oil', '500 ml', 145.0, 160.0, oil_svg, 'Edible grade pure coconut oil.', 1, 0),
            (cat_map['Edible Oils & Ghee'], 'Pure Sesame / Til Oil (Gingelly)', '500 ml', 165.0, 185.0, oil_svg, 'Natural sesame oil for traditional South Indian cooking and deepam.', 1, 0),
            (cat_map['Edible Oils & Ghee'], 'Nandini Pure Cow Ghee Jar', '500 ml', 315.0, 340.0, oil_svg, 'Rich granular aromatic pure cow ghee with golden hue.', 1, 1),
            (cat_map['Edible Oils & Ghee'], 'Deepam Pure Pooja Oil Jar', '1 Litre', 110.0, 130.0, oil_svg, 'Special 5-oil blend for long burning lamps & divine aroma.', 1, 0),

            # 3. Pulses & Dals
            (cat_map['Pulses & Dals'], 'Latur Premium Toor Dal (Arhar Dal)', '1 kg', 155.0, 175.0, dal_svg, 'Unpolished fat-free protein rich yellow toor dal.', 1, 1),
            (cat_map['Pulses & Dals'], 'Yellow Moong Dal (Split Skinless)', '1 kg', 115.0, 130.0, dal_svg, 'Easy-to-digest light yellow moong dal for khichdi & curries.', 1, 1),
            (cat_map['Pulses & Dals'], 'Green Whole Moong (Sabut Moong)', '1 kg', 120.0, 140.0, dal_svg, 'High fiber green gram for sprouts and rich gravies.', 1, 0),
            (cat_map['Pulses & Dals'], 'Chana Dal (Bengal Gram)', '1 kg', 92.0, 105.0, dal_svg, 'Cleaned crisp chana dal for vada, puran poli & cooking.', 1, 0),
            (cat_map['Pulses & Dals'], 'Fried Gram / Putani (Hutgadle)', '500 g', 55.0, 65.0, dal_svg, 'Crispy roasted chana for chutneys, snacks & sweets.', 1, 0),
            (cat_map['Pulses & Dals'], 'Urad Dal White Whole (Gotta)', '1 kg', 140.0, 160.0, dal_svg, 'Premium white urad gotta for soft fluffy idlis & crisp dosas.', 1, 1),
            (cat_map['Pulses & Dals'], 'Red Masoor Dal (Split Red Lentils)', '1 kg', 95.0, 110.0, dal_svg, 'Fast cooking protein packed red lentils.', 1, 0),
            (cat_map['Pulses & Dals'], 'Kabuli Chana (Big White Chickpeas)', '1 kg', 145.0, 165.0, dal_svg, 'Bold sized white garbanzo beans for delicious chole.', 1, 0),
            (cat_map['Pulses & Dals'], 'Rajma Chitra (Kidney Beans)', '1 kg', 150.0, 170.0, dal_svg, 'Soft cooking speckled kidney beans for North Indian Rajma.', 1, 0),

            # 4. Pooja Essentials
            (cat_map['Pooja Essentials'], 'Bhimseni Pure Camphor (Kapur)', '100 g', 120.0, 140.0, pooja_svg, '100% pure organic camphor flakes for divine aarti & fresh scent.', 1, 1),
            (cat_map['Pooja Essentials'], 'Cycle Brand Pure Agarbatti (Sandalwood)', 'Standard Pack (250g)', 85.0, 95.0, pooja_svg, 'Long lasting natural fragrant incense sticks.', 1, 1),
            (cat_map['Pooja Essentials'], 'Pure Temple Kumkum & Haldi Set', '100 g Set', 40.0, 50.0, pooja_svg, 'Skin-friendly traditional turmeric and deep red kumkum.', 1, 0),
            (cat_map['Pooja Essentials'], 'Cotton Wicks Round (Phool Batti)', '100 pcs Pack', 25.0, 30.0, pooja_svg, 'Handmade pure white cotton wicks for oil lamps.', 1, 0),
            (cat_map['Pooja Essentials'], 'Cotton Wicks Long (Lambi Batti)', '100 pcs Pack', 25.0, 30.0, pooja_svg, 'Durable long wicks for deepam & brass lamps.', 1, 0),
            (cat_map['Pooja Essentials'], 'Natural Dhoop Cones (Guggul & Loban)', 'Pack of 30', 50.0, 60.0, pooja_svg, 'Pure herbal dhoop for purifying home atmosphere.', 1, 0),
            (cat_map['Pooja Essentials'], 'Safety Matchbox Bundle (Aim / Homelite)', 'Pack of 10', 20.0, 25.0, pooja_svg, 'Sturdy wooden safety matches.', 1, 0),

            # 5. Dry Fruits & Nuts
            (cat_map['Dry Fruits & Nuts'], 'California Almonds (Badam Giri)', '500 g', 390.0, 450.0, nuts_svg, 'Crunchy, jumbo size fresh California almonds.', 1, 1),
            (cat_map['Dry Fruits & Nuts'], 'Whole Cashews W240 (Kaju)', '500 g', 440.0, 520.0, nuts_svg, 'Premium white whole cashews for snacks and sweets.', 1, 1),
            (cat_map['Dry Fruits & Nuts'], 'Green Seedless Raisins (Kismis)', '500 g', 160.0, 190.0, nuts_svg, 'Sweet, juicy long green raisins.', 1, 0),
            (cat_map['Dry Fruits & Nuts'], 'Pistachios Roasted & Salted (Pista)', '250 g', 320.0, 380.0, nuts_svg, 'Lightly salted cracked inshell pistachios.', 1, 0),
            (cat_map['Dry Fruits & Nuts'], 'Walnut Kernels (Chilean Akhrot)', '250 g', 340.0, 400.0, nuts_svg, 'Brain-healthy crispy Chilean walnut halves.', 1, 0),
            (cat_map['Dry Fruits & Nuts'], 'Black Arabian Dates (Khajur)', '500 g', 180.0, 220.0, nuts_svg, 'Soft naturally sweet seedless dates.', 1, 0),
            (cat_map['Dry Fruits & Nuts'], 'Green Cardamom (Hari Elaichi Bold)', '100 g', 290.0, 350.0, nuts_svg, '8mm bold highly aromatic Idukki cardamom.', 1, 1),

            # 6. Detergents & Cleaners
            (cat_map['Detergents & Cleaners'], 'Surf Excel Easy Wash Detergent Powder', '1 kg', 140.0, 150.0, detergent_svg, 'Removes tough stains in just 1 stroke.', 1, 1),
            (cat_map['Detergents & Cleaners'], 'Ariel Complete Washing Powder', '1 kg', 165.0, 180.0, detergent_svg, 'Superior cleaning technology for front & top load.', 1, 0),
            (cat_map['Detergents & Cleaners'], 'Tide Plus Double Power Jasmine & Rose', '1 kg', 125.0, 135.0, detergent_svg, 'Extra whiteness and refreshing floral fragrance.', 1, 0),
            (cat_map['Detergents & Cleaners'], 'Rin Washing Bar Soap (Pack of 4)', '4 x 250 g', 95.0, 110.0, detergent_svg, 'Dazzling brightness bar soap for collar and cuffs.', 1, 0),
            (cat_map['Detergents & Cleaners'], 'Wheel Active 2 in 1 Detergent Powder', '1 kg', 72.0, 80.0, detergent_svg, 'Budget friendly lemon & green tea scent powder.', 1, 0),
            (cat_map['Detergents & Cleaners'], 'Vim Dishwash Bar Tub', '500 g', 48.0, 55.0, detergent_svg, 'Power of 100 lemons to remove grease easily.', 1, 1),
            (cat_map['Detergents & Cleaners'], 'Vim Lemon Dishwash Gel Bottle', '500 ml', 115.0, 130.0, detergent_svg, 'Leaves no residue on stainless steel & glass items.', 1, 0),
            (cat_map['Detergents & Cleaners'], 'Comfort After-Wash Fabric Conditioner', '430 ml', 120.0, 135.0, detergent_svg, 'Unbeatable shine & long lasting freshness.', 1, 0),
            (cat_map['Detergents & Cleaners'], 'Harpic Power Plus Toilet Cleaner Original', '500 ml', 98.0, 105.0, detergent_svg, 'Disinfectant toilet cleaner removes 99.9% germs.', 1, 0),

            # 7. Daily Staples & Spices
            (cat_map['Daily Staples & Spices'], 'Aashirvaad Shuddh Chakki Atta', '5 kg', 225.0, 250.0, staple_svg, '100% pure wheat flour ground with traditional stones.', 1, 1),
            (cat_map['Daily Staples & Spices'], 'Sona Masoori Raw Rice (Old Stock)', '10 kg', 560.0, 620.0, staple_svg, 'Aromatic light weight steam rice for daily meals.', 1, 1),
            (cat_map['Daily Staples & Spices'], 'Tata Salt Vacuum Evaporated Iodized Salt', '1 kg', 28.0, 30.0, staple_svg, 'Desh Ka Namak with proper iodine level.', 1, 0),
            (cat_map['Daily Staples & Spices'], 'Everest Tikhalal Chilli Powder', '200 g', 65.0, 75.0, staple_svg, 'Rich red color and natural spice pungency.', 1, 0),
            (cat_map['Daily Staples & Spices'], 'Pure Haldi Powder (Sangli Turmeric)', '200 g', 45.0, 55.0, staple_svg, 'High curcumin organic farm fresh turmeric powder.', 1, 0)
        ]

        cursor.executemany('''
            INSERT INTO products (category_id, name, unit, price, mrp, image_url, description, is_in_stock, is_featured)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', products_data)
    else:
        # Update any old image URLs that pointed to unsplash photos to clean SVG data
        cursor.execute("UPDATE products SET image_url = ? WHERE image_url LIKE '%unsplash%' AND category_id = 1", (sugar_svg,))
        cursor.execute("UPDATE products SET image_url = ? WHERE image_url LIKE '%unsplash%' AND category_id = 2", (oil_svg,))
        cursor.execute("UPDATE products SET image_url = ? WHERE image_url LIKE '%unsplash%' AND category_id = 3", (dal_svg,))
        cursor.execute("UPDATE products SET image_url = ? WHERE image_url LIKE '%unsplash%' AND category_id = 4", (pooja_svg,))
        cursor.execute("UPDATE products SET image_url = ? WHERE image_url LIKE '%unsplash%' AND category_id = 5", (nuts_svg,))
        cursor.execute("UPDATE products SET image_url = ? WHERE image_url LIKE '%unsplash%' AND category_id = 6", (detergent_svg,))
        cursor.execute("UPDATE products SET image_url = ? WHERE image_url LIKE '%unsplash%' AND category_id = 7", (staple_svg,))

    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
    print("Database ready with SVG Product Badges (No stock photos)!")
