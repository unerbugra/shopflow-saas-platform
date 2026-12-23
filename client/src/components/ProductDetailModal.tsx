import Modal from 'react-modal';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  stock_quantity: string;
}

export default function ProductDetailModal(props: {
  product: Product | null;
  onClose: () => void;
}) {
  return (
    <Modal
      isOpen={props.product !== null}
      onRequestClose={() => props.onClose()}
      contentLabel="Ürün Detayları"
      className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8 outline-none max-h-[90vh] overflow-y-auto"
      overlayClassName="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      {props.product && (
        <div className="flex flex-col">

          {/* Üst Başlık Alanı */}
          <div className="flex justify-between items-start gap-4 mb-6 border-b border-slate-100 pb-6">

            <div className="flex items-start gap-4">

              <div className="w-12 h-12 shrink-0 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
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

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Ürün Detayları
                </p>

                <h2 className="text-xl font-bold tracking-tight text-slate-900 mt-1">
                  {props.product.name}
                </h2>
              </div>

            </div>

            <button
              type="button"
              onClick={() => props.onClose()}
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

          {/* Ürün Bilgileri */}
          <div className="space-y-6">

            {/* Açıklama */}
            <div>
              <h4 className="text-sm font-semibold text-slate-700">
                Açıklama
              </h4>

              <p className="text-slate-600 mt-2 text-sm leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                {props.product.description ||
                  'Bu ürün için bir açıklama belirtilmemiş.'}
              </p>
            </div>

            {/* Fiyat ve Stok */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">

                <h4 className="text-sm font-medium text-indigo-600">
                  Birim Fiyat
                </h4>

                <p className="text-2xl font-bold tracking-tight text-slate-900 mt-2">
                  {props.product.price}{' '}
                  <span className="text-sm font-medium text-slate-500">
                    TL
                  </span>
                </p>

              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">

                <h4 className="text-sm font-medium text-slate-500">
                  Stok Durumu
                </h4>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-2">

                  <p className="text-2xl font-bold tracking-tight text-slate-900">
                    {props.product.stock_quantity}{' '}
                    <span className="text-sm font-medium text-slate-500">
                      Adet
                    </span>
                  </p>

                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      Number(props.product.stock_quantity) > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {Number(props.product.stock_quantity) > 0
                      ? 'Stokta'
                      : 'Tükendi'}
                  </span>

                </div>
              </div>

            </div>
          </div>

          {/* Alt Kapatma Butonu */}
          <div className="mt-8 pt-6 border-t border-slate-100">

            <button
              type="button"
              onClick={() => props.onClose()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              Kapat
            </button>

          </div>

        </div>
      )}
    </Modal>
  );
}