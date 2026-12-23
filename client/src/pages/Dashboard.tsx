import { useState, useEffect } from 'react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  stock_quantity: string;
}

export default function Dashboard() {
  const [productList, setProductList] = useState<Product[]>([]);

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: ''
  });

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetch('http://localhost:5001/api/products')
      .then(res => res.json())
      .then(data => {
        setProductList(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewProduct(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    fetch('http://localhost:5001/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('shopflow_token')}`
      },
      body: JSON.stringify(newProduct)
    })
      .then(res => {
        if (!res.ok) throw new Error("Ürün ekleme işlemi başarısız");
        return res.json();
      })
      .then(data => {
        console.log('Ürün başarıyla eklendi:', data);
        setProductList(prev => [data, ...prev]);
        setNewProduct({
          name: '',
          description: '',
          price: '',
          stock_quantity: ''
        });
        setShowForm(false);
      })
      .catch(err => console.error('Hata:', err));
  };

  const inputClassName =
    "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors";

  return (
    <main className="min-h-screen bg-slate-50 p-6 lg:p-10">

      {/* Sayfa Başlığı */}
      <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Mağazanızın genel durumunu görüntüleyin ve ürünlerinizi yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>

          Yeni Ürün Ekle
        </button>
      </header>

      {/* Yeni Ürün Ekle Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">

          <form
            onSubmit={handleSubmit}
            className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8"
          >

            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900">
                  Yeni Ürün Ekle
                </h3>

                <p className="text-slate-500 text-sm mt-1">
                  Mağazanıza eklemek istediğiniz ürünün bilgilerini girin.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Kapat"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="space-y-5">

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Ürün Adı
                </label>

                <input
                  name="name"
                  value={newProduct.name}
                  onChange={handleChange}
                  placeholder="Örn: Kablosuz Mouse"
                  className={inputClassName}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Açıklama
                </label>

                <input
                  name="description"
                  value={newProduct.description}
                  onChange={handleChange}
                  placeholder="Ürün özelliklerinden bahsedin..."
                  className={inputClassName}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Fiyat (TL)
                  </label>

                  <input
                    name="price"
                    type="number"
                    value={newProduct.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Stok Adedi
                  </label>

                  <input
                    name="stock_quantity"
                    type="number"
                    value={newProduct.stock_quantity}
                    onChange={handleChange}
                    placeholder="0"
                    className={inputClassName}
                  />
                </div>

              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex gap-3">

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-sm font-semibold py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Vazgeç
              </button>

              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Ürünü Kaydet
              </button>

            </div>
          </form>
        </div>
      )}

      {/* Genel Bakış */}
      <div className="mb-8">

        <h2 className="text-sm font-semibold text-slate-500 mb-4">
          Genel Bakış
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">

            <div className="flex items-center justify-between mb-4">

              <p className="text-slate-500 text-sm font-medium">
                Toplam Ürün
              </p>

              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <path d="m3 7 9-4 9 4v10l-9 4-9-4z" />
                  <path d="m3 7 9 4 9-4M12 11v10" />
                </svg>
              </div>

            </div>

            <h3 className="text-3xl font-bold tracking-tight text-slate-900">
              {productList.length}
            </h3>

            <p className="text-xs text-slate-400 mt-2">
              Mağazanızdaki kayıtlı ürünler
            </p>

          </div>
        </div>
      </div>

      {/* Son Eklenen Ürünler */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200">

        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Son Eklenen Ürünler
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Mağazanızdaki son ürün kayıtları.
          </p>
        </div>

        <div className="p-6">

          {loading ? (

            <p className="text-center text-sm text-slate-400 py-8">
              Yükleniyor...
            </p>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {productList.slice(0, 6).map((p) => (

                <div
                  key={p.id}
                  className="p-5 border border-slate-200 rounded-xl hover:border-indigo-200 hover:bg-indigo-50/20 transition-colors"
                >

                  <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-5 h-5"
                      aria-hidden="true"
                    >
                      <path d="M20 13.5 13.5 20a2 2 0 0 1-2.8 0L3 12.3V3h9.3l7.7 7.7a2 2 0 0 1 0 2.8Z" />
                      <circle cx="7.5" cy="7.5" r="1" />
                    </svg>
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900 mb-2">
                    {p.name}
                  </h4>

                  <p className="text-lg font-bold text-indigo-600">
                    {p.price} TL
                  </p>

                </div>

              ))}

            </div>

          )}

        </div>
      </section>
    </main>
  );
}