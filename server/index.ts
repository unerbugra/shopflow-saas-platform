import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, query } from './db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { NextFunction } from 'express';
import { data } from 'autoprefixer';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET; 

if (!JWT_SECRET) {
  console.error("KRİTİK HATA: JWT_SECRET .env dosyasında tanımlanmamış!");
  process.exit(1);
}

app.use(cors());
app.use(express.json());

interface Product {
  id: number;
  name: string;
  description: string;
  price: string; 
  stock_quantity: number;
  created_at: string;
}

interface TokenPayload {
  id: number; 
  email: string;
  role: string;
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; 

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET as string) as TokenPayload;
    (req as any).user = decoded; 
    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: 'Invalid or expired token' });
  }
};

const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if ((req as any).user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: "Bu işlem için yetkiniz bulunmamaktadır."
    });
  }

  next();
};

const validateProductId = (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    return res.status(400).json({
      success: false,
      message: "Geçersiz ürün ID."
    });
  }

  next();
};

const validateProductInput = (req: Request, res: Response, next: NextFunction) => {
  const { name, description, price, stock_quantity } = req.body ?? {};

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Geçerli bir ürün adı giriniz."
    });
  }

  if (typeof description !== 'string') {
    return res.status(400).json({
      success: false,
      message: "Geçersiz ürün açıklaması."
    });
  }

  if (
    (typeof price !== 'number' && typeof price !== 'string') ||
    String(price).trim() === '' ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Geçersiz ürün fiyatı."
    });
  }

  if (
    (typeof stock_quantity !== 'number' && typeof stock_quantity !== 'string') ||
    String(stock_quantity).trim() === '' ||
    !Number.isSafeInteger(Number(stock_quantity)) ||
    Number(stock_quantity) < 0 ||
    Number(stock_quantity) > 2147483647
  ) {
    return res.status(400).json({
      success: false,
      message: "Geçersiz stok miktarı."
    });
  }

  next();
};

  app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM products');
    const products: Product[] = result.rows;
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sunucu hatası" });
  }
});

app.get('/api/products/:id', validateProductId, async (req: Request, res: Response) => {
    const productId = req.params.id;
  try {
    const result = await query('SELECT * FROM products WHERE id = $1', [productId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Ürün bulunamadı." });
    }
    const product: Product = result.rows[0];
    res.json(product);
  } catch (error: any) {
    console.error("Hata:", error.message);
    res.status(500).json({ success: false, message: "Sunucu hatası" });
  }
});

app.post('/api/products', authMiddleware, adminMiddleware, validateProductInput, async (req: Request, res: Response) => {
    const { name, description, price, stock_quantity } = req.body;
  try {
    const result = await query(
      'INSERT INTO products (name, description, price, stock_quantity) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description, price, stock_quantity]
    );
    const product: Product = result.rows[0];
    res.status(201).json(product);
  } catch (error: any) {
    console.error("Hata:", error.message);
    res.status(500).json({ success: false, message: "Sunucu hatası" });
  }
});

app.put('/api/products/:id', authMiddleware, adminMiddleware, validateProductId, validateProductInput, async (req: Request, res: Response) => {
    const productId = req.params.id;
  const { name, description, price, stock_quantity } = req.body;
  try {
    const result = await query(
      'UPDATE products SET name = $1, description = $2, price = $3, stock_quantity = $4 WHERE id = $5 RETURNING *',
      [name, description, price, stock_quantity, productId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Ürün bulunamadı." });
    }
    const updatedProduct: Product = result.rows[0];
    res.json(updatedProduct);
  } catch (error: any) {
    console.error("Hata:", error.message);
    res.status(500).json({ success: false, message: "Sunucu hatası" });
  }
});

app.delete('/api/products/:id', authMiddleware, adminMiddleware, validateProductId, async (req: Request, res: Response) => {
      const productId = req.params.id;
  try {
    const result = await query('DELETE FROM products WHERE id = $1 RETURNING *', [productId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Ürün bulunamadı." });
    }
    res.json({ success: true, message: "Ürün başarıyla silindi." });
  } catch (error: any) {
    console.error("Hata:", error.message);
    res.status(500).json({ success: false, message: "Sunucu hatası" });
  }
});


app.get('/api/cart', authMiddleware, async (req: Request, res: Response) => {

  try {

    const customerId = (req as any).user.id;

    const result = await query(
      `
      SELECT
        ci.product_id,
        ci.quantity,
        p.id,
        p.name,
        p.description,
        p.price,
        p.stock_quantity
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.customer_id = $1
      `,
      [customerId]
    );

    return res.status(200).json(result.rows);

  } catch (error) {

    console.error("Sepet getirme hatası:", error);

    return res.status(500).json({
      success: false,
      message: "Sepet yüklenirken bir hata oluştu."
    });

  }

});

app.post('/api/cart/items', authMiddleware, async (req: Request, res: Response) => {
  try {
    const customerId = (req as any).user.id;
    const { product_id, quantity } = req.body;

    // 1. Gelen verileri doğrula
    if (
      !Number.isSafeInteger(product_id) ||
      product_id <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz ürün ID'si veya miktar."
      });
    }

    const productResult = await query(
      'SELECT id, stock_quantity FROM products WHERE id = $1',
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Ürün bulunamadı."
      });
    }

    const stock = productResult.rows[0].stock_quantity;

    if (stock === 0) {
      return res.status(400).json({
        success: false,
        message: "Ürün stokta bulunmuyor."
      });
    }


const cartResult = await query(
  `
  INSERT INTO cart_items (customer_id, product_id, quantity)
  SELECT $1::integer, $2::integer, $3::integer
  WHERE $3::integer <= $4::integer

  ON CONFLICT (customer_id, product_id)
  DO UPDATE SET
    quantity = cart_items.quantity + EXCLUDED.quantity
  WHERE cart_items.quantity + EXCLUDED.quantity <= $4::integer

  RETURNING *;
  `,
  [customerId, product_id, quantity, stock]
);

// Başarısız işlem
if (cartResult.rows.length === 0) {
  return res.status(400).json({
    success: false,
    message: "Sepete eklemek istediğiniz miktar mevcut stoğu aşıyor."
  });
}

// Başarılı işlem
return res.status(200).json({
  success: true,
  message: "Ürün sepete eklendi.",
  cartItem: cartResult.rows[0]
});


  } catch (error) {
    console.error("Sepete ekleme hatası:", error);
    return res.status(500).json({
      success: false,
      message: "Ürün sepete eklenirken hata oluştu."
    });
  }
});
app.patch('/api/cart/items/:productId', authMiddleware, async (req: Request, res: Response) => {
  try {
    // 1. Kullanıcı ID, ürün ID ve yeni miktarı al
    const customerId = (req as any).user.id;
    const productId = Number(req.params.productId);
    const { quantity } = req.body;

    // 2. Gelen verileri doğrula
    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz ürün ID'si veya miktar."
      });
    }

    // 3. Ürünün stok bilgisini getir
    const productResult = await query(
      'SELECT stock_quantity FROM products WHERE id = $1',
      [productId]
    );

    // 4. Ürün mevcut mu?
    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Ürün bulunamadı."
      });
    }

    // 5. Stok kontrolü
    const stock = productResult.rows[0].stock_quantity;

    if (quantity > stock) {
      return res.status(400).json({
        success: false,
        message: "İstenen miktar mevcut stoğu aşıyor."
      });
    }

    // 6. Sepetteki ürün miktarını güncelle
    const cartResult = await query(
      `
      UPDATE cart_items
      SET quantity = $1
      WHERE customer_id = $2
        AND product_id = $3
      RETURNING *;
      `,
      [quantity, customerId, productId]
    );

    // 7. Ürün kullanıcının sepetinde mevcut mu?
    if (cartResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Ürün sepetinizde bulunamadı."
      });
    }

    // 8. Başarılı yanıt
    return res.status(200).json({
      success: true,
      message: "Sepetteki ürün miktarı güncellendi.",
      cartItem: cartResult.rows[0]
    });

  } catch (error) {
    console.error("Sepet miktarı güncelleme hatası:", error);

    return res.status(500).json({
      success: false,
      message: "Sepet miktarı güncellenirken hata oluştu."
    });
  }
});

app.delete('/api/cart/items/:productId', authMiddleware, async (req: Request, res: Response) => {
  try {
    // 1. Kullanıcı ve ürün ID'sini al
    const customerId = (req as any).user.id;
    const productId = Number(req.params.productId);

    // 2. Ürün ID'sini doğrula
    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz ürün ID'si."
      });
    }

    // 3. Ürünü kullanıcının sepetinden sil
    const cartResult = await query(
      `
      DELETE FROM cart_items
      WHERE customer_id = $1
        AND product_id = $2
      RETURNING *;
      `,
      [customerId, productId]
    );

    // 4. Sepette böyle bir ürün var mıydı?
    if (cartResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Ürün sepetinizde bulunamadı."
      });
    }

    // 5. Başarılı yanıt
    return res.status(200).json({
      success: true,
      message: "Ürün sepetten kaldırıldı.",
      deletedItem: cartResult.rows[0]
    });

  } catch (error) {
    console.error("Sepetten ürün silme hatası:", error);

    return res.status(500).json({
      success: false,
      message: "Ürün sepetten kaldırılırken hata oluştu."
    });
  }
});



app.post('/api/orders', authMiddleware, async (req: Request, res: Response) => {
  const customerId = (req as any).user.id;

  // Transaction boyunca tek PostgreSQL bağlantısı
  const client = await pool.connect().catch(error => {
    console.error("Veritabanı bağlantı hatası:", error);
    return null;
  });

  if (!client) {
    return res.status(500).json({
      success: false,
      message: "Veritabanına bağlanılamadı."
    });
  }

  try {
    await client.query('BEGIN');

    // 1. Kullanıcının sepetini getir ve satırları kilitle
    const cartResult = await client.query(
      `
      SELECT product_id, quantity
      FROM cart_items
      WHERE customer_id = $1
      ORDER BY product_id
      FOR UPDATE;
      `,
      [customerId]
    );

    const cartItems = cartResult.rows;

    if (cartItems.length === 0) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        success: false,
        message: "Sepetiniz boş."
      });
    }

    // 2. Ürünleri sıralı şekilde kilitle ve güncel bilgilerini al
    const products = [];

    for (const cartItem of cartItems) {
      const productResult = await client.query(
        `
        SELECT id, name, price, stock_quantity
        FROM products
        WHERE id = $1
        FOR UPDATE;
        `,
        [cartItem.product_id]
      );

      if (productResult.rows.length === 0) {
        await client.query('ROLLBACK');

        return res.status(404).json({
          success: false,
          message: `Ürün ID ${cartItem.product_id} bulunamadı.`
        });
      }

      const product = productResult.rows[0];

      if (product.stock_quantity < cartItem.quantity) {
        await client.query('ROLLBACK');

        return res.status(400).json({
          success: false,
          message: `${product.name} için yeterli stok yok.`
        });
      }

      products.push({
        product_id: product.id,
        quantity: cartItem.quantity,
        unit_price: product.price
      });
    }

    // 3. Toplam tutarı PostgreSQL NUMERIC aritmetiğiyle hesapla
      const totalResult = await client.query(
      `
        SELECT SUM(item.quantity * item.unit_price) AS total_amount
        FROM jsonb_to_recordset($1::jsonb)
        AS item(quantity integer, unit_price numeric);
      `,
      [JSON.stringify(products)]
    );

    const totalAmount = totalResult.rows[0].total_amount;

    // 4. Sipariş kaydını oluştur
    const orderResult = await client.query(
      `
      INSERT INTO orders (customer_id, total_amount, status)
      VALUES ($1, $2, $3)
      RETURNING id;
      `,
      [customerId, totalAmount, 'pending']
    );

    const orderId = orderResult.rows[0].id;

    // 5. Sipariş kalemlerini kaydet ve stokları azalt
    for (const product of products) {
      await client.query(
        `
        INSERT INTO order_items
          (order_id, product_id, quantity, unit_price)
        VALUES ($1, $2, $3, $4);
        `,
        [
          orderId,
          product.product_id,
          product.quantity,
          product.unit_price
        ]
      );

      await client.query(
        `
        UPDATE products
        SET stock_quantity = stock_quantity - $1
        WHERE id = $2;
        `,
        [product.quantity, product.product_id]
      );
    }

    // 6. Yalnızca siparişe dahil edilen ürünleri sepetten sil
      await client.query(
  `
        DELETE FROM cart_items
        WHERE customer_id = $1
        AND product_id = ANY($2::integer[]);
  `,
      [customerId, products.map(product => product.product_id)]
    );

    // 7. Tüm işlemleri kalıcı hale getir
    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: "Sipariş başarıyla oluşturuldu.",
      order_id: orderId
    });

  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error("Rollback hatası:", rollbackError);
    }

    console.error("Sipariş oluşturma hatası:", error);

    return res.status(500).json({
      success: false,
      message: "Sipariş oluşturulurken bir hata oluştu."
    });

  } finally {
    // Bağlantıyı havuza geri bırak
    client.release();
  }
});


app.get('/api/admin/orders', authMiddleware, async (req: Request, res: Response) => {

  const userRole = (req as any).user.role;

  if (userRole !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Bu işlem için yetkiniz bulunmamaktadır."
    });
  }

  try {
    const orderResult = await query(
      `
      SELECT *
      FROM orders
      ORDER BY order_date DESC, id DESC;      `
    );

    const orders = orderResult.rows;

    return res.status(200).json({
      success: true,
      data: orders
    });

  } catch (error) {
    console.error("Sipariş listeleme hatası:", error);

    return res.status(500).json({
      success: false,
      message: "Siparişler getirilirken bir hata oluştu."
    });
  }

});

app.get('/api/admin/orders/:id', authMiddleware, async (req: Request, res: Response) => {

  const orderId = Number(req.params.id);
  const userRole = (req as any).user.role;

  if (userRole !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Bu işlem için yetkiniz bulunmamaktadır."
    });
  }

  if (
    !Number.isInteger(orderId) ||
    orderId <= 0 ||
    orderId > 2147483647
  ) {
    return res.status(400).json({
      success: false,
      message: "Geçersiz sipariş ID'si."
    });
  }

  try {

    const orderResult = await query(
      'SELECT * FROM orders WHERE id = $1',
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Sipariş bulunamadı."
      });
    }

    const customerId = orderResult.rows[0].customer_id;

    const customerResult = await query(
      'SELECT id, first_name, last_name, email, phone, address FROM customers WHERE id = $1',
      [customerId]
    );

    if (customerResult.rows.length === 0) {
      return res.status(500).json({
        success: false,
        message: "Siparişe ait müşteri bilgileri bulunamadı."
      });
    }

    const orderItemsResult = await query(
      `SELECT
        order_items.product_id,
        products.name,
        order_items.quantity,
        order_items.unit_price
      FROM order_items
      INNER JOIN products ON order_items.product_id = products.id
      WHERE order_items.order_id = $1`,
      [orderId]
    );

    return res.status(200).json({
      success: true,
      data: {
        order: orderResult.rows[0],
        customer: customerResult.rows[0],
        items: orderItemsResult.rows
      }
    });

  } catch (error) {

    console.error("Sipariş detayları getirilirken hata oluştu:", error);

    return res.status(500).json({
      success: false,
      message: "Sipariş detayları getirilirken bir hata oluştu."
    });

  }

});

app.patch('/api/admin/orders/:id/status', authMiddleware, async (req: Request, res: Response) => {

  const { status } = req.body ?? {};
  const orderId = Number(req.params.id);
  const userRole = (req as any).user.role;

  if (userRole !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Bu işlem için yetkiniz bulunmamaktadır."
    });
  }

  if (
    !Number.isInteger(orderId) ||
    orderId <= 0 ||
    orderId > 2147483647
  ) {
    return res.status(400).json({
      success: false,
      message: "Geçersiz sipariş ID'si."
    });
  }

  const allowedStatuses = [
    "pending",
    "processing",
    "completed",
    "cancelled"
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Geçersiz sipariş durumu."
    });
  }

  try {

    const updateResult = await query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, orderId]
    );

    if (updateResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Sipariş bulunamadı."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sipariş durumu başarıyla güncellendi.",
      data: updateResult.rows[0]
    });

  } catch (error) {

    console.error("Sipariş durumu güncellenirken hata oluştu:", error);

    return res.status(500).json({
      success: false,
      message: "Sipariş durumu güncellenirken bir hata oluştu."
    });

  }

});



app.post('/api/auth/register', async (req: Request, res: Response) => {  
  const { first_name, last_name, email, password, phone, address } = req.body ?? {};

if (
  typeof first_name !== 'string' || !first_name.trim() ||
  typeof last_name !== 'string' || !last_name.trim() ||
  typeof email !== 'string' || !email.trim() ||
  typeof password !== 'string' || !password.trim()
) {
  return res.status(400).json({
    success: false,
    message: "Lütfen gerekli alanları doğru şekilde doldurun."
  });
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  return res.status(400).json({
    success: false,
    message: "Geçerli bir email adresi giriniz."
  });
}

if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
  return res.status(400).json({
    success: false,
    message: "Şifre en az 8 karakter ve en fazla 72 byte olmalıdır."
  });
}

if (
  (phone != null && typeof phone !== 'string') ||
  (address != null && typeof address !== 'string')
) {
  return res.status(400).json({
    success: false,
    message: "Geçersiz telefon veya adres bilgisi."
  });
}

  try {
    const emailCheck = await query('SELECT EXISTS(SELECT 1 FROM customers WHERE email = $1)', [email]);

    if (emailCheck.rows[0].exists === true) {
      return res.status(400).json({ success: false, message: "Bu email zaten kullanılıyor." });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const query1 = `
      INSERT INTO customers (first_name, last_name, email, password_hash, phone, address) 
      VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING id, email, role
    `;
    const result = await query(query1, [first_name, last_name, email, hashedPassword, phone, address]);
    const newUser = result.rows[0];

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role }, 
      JWT_SECRET as string, 
      { expiresIn: '1h' }
    );

    return res.status(201).json({ 
      success: true, 
      message: 'Kayıt başarıyla tamamlandı şef!',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

if (
  typeof email !== 'string' || !email.trim() ||
  typeof password !== 'string' || !password.trim()
) {
  return res.status(400).json({
    success: false,
    message: "Lütfen geçerli email ve şifre girin."
  });
}

  try {
    const userCheck = await query('SELECT * FROM customers WHERE email = $1', [email]);

    if (userCheck.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = userCheck.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role }, 
      JWT_SECRET as string, 
      { expiresIn: '1h' }
    );

    return res.status(200).json({ 
      success: true, 
      message: 'Login successful!', 
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  
  } catch (error) {
    console.error('Error during login:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.get('/api/auth/verify', authMiddleware, (req: any, res: any) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user 
    });
  } catch (error) {
    console.error('Verify endpoint hatası şef:', error);
    res.status(500).json({ success: false, message: 'Sunucu hatası!' });
  }
});

app.listen(PORT, () => {
  console.log(`Server ${PORT} portunda TS ile canavar gibi çalışıyor...`);
});