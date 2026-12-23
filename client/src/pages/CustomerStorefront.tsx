import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  stock_quantity: number;
}

export default function CustomerStorefront() {
  const [productList, setProductList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function getProducts() {
      try {
        const result = await fetch("http://localhost:5001/api/products");

        if (!result.ok) {
          throw new Error("Ürünler yüklenemedi.");
        }

        const data = await result.json();
        setProductList(data);

      } catch (error) {
        console.error("Bir hata oluştu:", error);
        setError(true);

      } finally {
        setLoading(false);
      }
    }

    getProducts();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">

        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl bg-slate-900 px-6 py-10 sm:px-10 lg:px-12 lg:py-14">

          <div className="relative z-10 max-w-xl">

            <p className="text-sm font-medium text-indigo-300 mb-4">
              Shopflow Mağaza
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
              İhtiyacınız olan ürünler,
              <span className="block text-indigo-300">
                tek bir yerde.
              </span>
            </h1>

            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
              Ürünlerimizi inceleyin, sepetinizi oluşturun ve alışverişinizi tamamlayın.
            </p>

            <a
              href="#products"
              className="inline-flex items-center gap-2 mt-7 bg-white hover:bg-slate-100 text-slate-900 px-5 py-3 rounded-lg text-sm font-semibold transition-colors"
            >
              Ürünleri İncele

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </a>

          </div>

          {/* Dekoratif geometrik alan */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute right-0 top-0 h-full w-2/5 overflow-hidden"
          >
            <div className="absolute -right-20 -top-32 w-96 h-96 rounded-full border border-slate-700" />
            <div className="absolute -right-8 -top-20 w-72 h-72 rounded-full border border-slate-700" />
            <div className="absolute right-20 top-16 w-36 h-36 rounded-3xl bg-indigo-500/20 rotate-12" />
            <div className="absolute right-40 top-32 w-28 h-28 rounded-2xl border border-indigo-400/30 -rotate-12" />
          </div>

        </section>

        {/* Ürün Kataloğu */}
        <section id="products" className="mt-12 scroll-mt-28">

          <div className="flex items-end justify-between gap-4 mb-6">

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Tüm Ürünler
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Mağazamızdaki ürünleri keşfedin.
              </p>
            </div>

            {!loading && !error && (
              <span className="text-sm text-slate-500 shrink-0">
                {productList.length} ürün
              </span>
            )}

          </div>

          {loading ? (

            <div className="flex items-center justify-center py-24">
              <div
                role="status"
                aria-label="Ürünler yükleniyor"
                className="w-9 h-9 rounded-full border-2 border-indigo-100 border-t-indigo-600 animate-spin"
              />
            </div>

          ) : error ? (

            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <h3 className="font-semibold text-slate-900">
                Ürünler yüklenemedi
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Lütfen daha sonra tekrar deneyin.
              </p>
            </div>

          ) : productList.length === 0 ? (

            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
              <h3 className="font-semibold text-slate-900">
                Henüz ürün bulunmuyor
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Yeni ürünler eklendiğinde burada görüntülenecektir.
              </p>
            </div>

          ) : (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">

              {productList.map((product) => (
                <ProductCard
                  key={product.id}
                  item={product}
                />
              ))}

            </div>

          )}

        </section>
      </div>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">

          <span className="text-sm font-semibold text-slate-900">
            Shopflow
          </span>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Shopflow.
          </p>

        </div>

      </footer>

    </main>
  );
}