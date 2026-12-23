import { useState, useEffect } from 'react';
import ProductDetailModal from '../components/ProductDetailModal';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  stock_quantity: string;
}

export default function Products() {
  const [productList, setProductList] = useState<Product[]>([]);

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: ''
  });

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [, setDeletingProductId] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log("Submitted Name:", newProduct.name);

    const isEditing = editingProductId !== null;

    const url = isEditing
      ? `http://localhost:5001/api/products/${editingProductId}`
      : 'http://localhost:5001/api/products';

    const method = isEditing ? 'PUT' : 'POST';

    fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('shopflow_token')}`
      },
      body: JSON.stringify(newProduct)
    })
      .then(res => {
        if (!res.ok) throw new Error("İşlem başarısız");
        return res.json();
      })
      .then(data => {
        if (isEditing) {
          console.log('Ürün başarıyla güncellendi:', data);
          setProductList(prev =>
            prev.map(p => p.id === editingProductId ? data : p)
          );
        } else {
          console.log('Ürün başarıyla eklendi:', data);
          setProductList(prev => [data, ...prev]);
        }

        setNewProduct({
          name: '',
          description: '',
          price: '',
          stock_quantity: ''
        });

        setEditingProductId(null);
        setShowForm(false);
      })
      .catch(err => console.error('Hata:', err));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewProduct(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleEdit = (product: Product) => {
    console.log("Edit product:", product);

    setEditingProductId(product.id);
    setShowForm(true);

    setNewProduct({
      ...newProduct,
      name: product.name,
      description: product.description,
      price: product.price,
      stock_quantity: product.stock_quantity
    });
  };

  const handleDelete = (id: number) => {
    console.log("Delete product with ID:", id);

    setDeletingProductId(id);

    fetch(`http://localhost:5001/api/products/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('shopflow_token')}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error("Silme işlemi başarısız");
        return res.json();
      })
      .then(data => {
        console.log('Ürün başarıyla silindi:', data);

        setProductList(prevProducts =>
          prevProducts.filter(product => product.id !== id)
        );

        setDeletingProductId(null);
      })
      .catch(err => {
        console.error('Hata:', err);
        setDeletingProductId(null);
      });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/products');

        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        const json = await response.json();
        setProductList(json);
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProductId(null);

    setNewProduct({
      name: '',
      description: '',
      price: '',
      stock_quantity: ''
    });
  };

  const inputClassName =
    "w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors";

  return (
    <main className="min-h-screen bg-slate-50 p-6 lg:p-10">

      {/* Sayfa Başlığı */}
      <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Tüm Ürünler
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Toplam{' '}
            <span className="font-semibold text-indigo-600">
              {productList.length}
            </span>{' '}
            adet ürün listeleniyor.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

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

        </div>
      </header>

      {/* Ürün Ekleme ve Düzenleme Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">

          <form
            onSubmit={handleSubmit}
            className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8"
          >

            <div className="flex items-start justify-between gap-4 mb-6">

              <div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900">
                  {editingProductId !== null
                    ? 'Ürünü Düzenle'
                    : 'Yeni Ürün Ekle'}
                </h3>

                <p className="text-slate-500 text-sm mt-1">
                  {editingProductId !== null
                    ? 'Ürünün mevcut bilgilerini güncelleyin.'
                    : 'Mağazanıza eklemek istediğiniz ürünün bilgilerini girin.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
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
                onClick={handleCloseForm}
                className="flex-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-sm font-semibold py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Vazgeç
              </button>

              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                {editingProductId !== null
                  ? 'Değişiklikleri Kaydet'
                  : 'Ürünü Kaydet'}
              </button>

            </div>
          </form>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-9 w-9 border-2 border-indigo-100 border-t-indigo-600" />
        </div>
      ) : (

        /* Ürün Kartları */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">

          {productList.map((product: Product) => (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group flex flex-col justify-between cursor-pointer"
            >

              <div>

                <div className="flex justify-between items-start mb-5">

                  <div className="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-6 h-6"
                      aria-hidden="true"
                    >
                      <path d="m3 7 9-4 9 4v10l-9 4-9-4z" />
                      <path d="m3 7 9 4 9-4M12 11v10M7.5 5l9 4" />
                    </svg>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      Number(product.stock_quantity) > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {Number(product.stock_quantity) > 0
                      ? 'Stokta'
                      : 'Tükendi'}
                  </span>

                </div>

                <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                  {product.name}
                </h3>

                <p className="text-slate-500 text-sm mt-2 line-clamp-2 min-h-[40px]">
                  {product.description || 'Açıklama belirtilmemiş.'}
                </p>

              </div>

              <div className="mt-6">

                <div className="flex justify-between items-end gap-2 mb-5">

                  <div>
                    <p className="text-slate-500 text-xs font-medium">
                      Birim Fiyat
                    </p>

                    <p className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
                      {product.price}{' '}
                      <span className="text-sm font-medium text-slate-500">
                        TL
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-slate-500 text-xs font-medium">
                      Stok
                    </p>

                    <p className="text-sm font-semibold text-slate-700 mt-1">
                      {product.stock_quantity} Adet
                    </p>
                  </div>

                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(product);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 text-slate-600 text-sm font-medium py-2 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <path d="m14 5 5 5M4 20l4-1 12-12a2 2 0 0 0-4-4L4 15z" />
                    </svg>

                    Düzenle
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(product.id);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 text-red-500 text-sm font-medium py-2 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
                    </svg>

                    Sil
                  </button>

                </div>
              </div>
            </div>
          ))}

        </div>
      )}

      {/* Empty State */}
      {!loading && productList.length === 0 && (
        <div className="bg-white rounded-2xl p-16 text-center border border-dashed border-slate-300">

          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-8 h-8"
              aria-hidden="true"
            >
              <path d="m3 7 9-4 9 4v10l-9 4-9-4z" />
              <path d="m3 7 9 4 9-4M12 11v10" />
            </svg>
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Henüz ürün eklenmemiş
          </h2>

          <p className="text-sm text-slate-500 mt-2">
            Satış yapmaya başlamak için ilk ürününüzü ekleyin.
          </p>

        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

    </main>
  );
}