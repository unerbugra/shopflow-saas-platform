import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

function formatPrice(price: number) {
  return price.toLocaleString("tr-TR", {
    style: "currency",
    currency: "TRY"
  });
}

export default function Cart() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    refreshCart
  } = useCart();

  const { token } = useAuth();
  const navigate = useNavigate();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutSuccess, setCheckoutSuccess] = useState("");

  const checkoutPendingRef = useRef(false);

  const totalPrice = cart.reduce(
    (acc, curr) =>
      acc + Number(curr.item.price) * curr.quantity,
    0
  );

  const totalQuantity = cart.reduce(
    (acc, curr) => acc + curr.quantity,
    0
  );

  async function handleCheckout() {
    if (
      !token ||
      cart.length === 0 ||
      checkoutPendingRef.current
    ) {
      return;
    }

    checkoutPendingRef.current = true;
    setIsCheckingOut(true);
    setCheckoutError("");
    setCheckoutSuccess("");

    let orderCreated = false;

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Sipariş oluşturulamadı."
        );
      }

      orderCreated = true;

      setCheckoutSuccess(
        `Siparişiniz başarıyla oluşturuldu! Sipariş numarası: #${data.order_id}`
      );

      await refreshCart();

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Beklenmeyen bir hata oluştu.";

      if (orderCreated) {
        console.error("Sipariş sonrası işlem hatası:", error);
      } else {
        setCheckoutError(message);
      }

    } finally {
      checkoutPendingRef.current = false;
      setIsCheckingOut(false);
    }
  }

  function handleContinueShopping() {
    navigate("/");
  }

  return (
    <main className="min-h-[calc(100vh-80px)] bg-slate-50">

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">

        {/* Back Navigation */}
        <button
          type="button"
          onClick={handleContinueShopping}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
        >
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
            <path d="M19 12H5m7-7-7 7 7 7" />
          </svg>

          Mağazaya Dön
        </button>

        {/* Header */}
        <div className="mt-6 mb-8">

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Alışveriş Sepetim
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {totalQuantity > 0
              ? `Sepetinizde ${totalQuantity} adet ürün bulunuyor.`
              : "Sepetinizde henüz ürün bulunmuyor."}
          </p>

        </div>

        {/* Checkout Error */}
        {checkoutError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="w-5 h-5 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4m0 4h.01" />
            </svg>

            <div>
              <p className="text-sm font-semibold">
                Sipariş oluşturulamadı
              </p>

              <p className="mt-1 text-sm">
                {checkoutError}
              </p>
            </div>

          </div>
        )}

        {/* Checkout Success */}
        {checkoutSuccess && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 3 3 5-6" />
            </svg>

            <div>
              <p className="text-sm font-semibold">
                Siparişiniz alındı
              </p>

              <p className="mt-1 text-sm">
                {checkoutSuccess}
              </p>
            </div>

          </div>
        )}

        {cart.length === 0 ? (

          /* Empty Cart */
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-10 h-10"
                aria-hidden="true"
              >
                <path d="M3 3h2l2.5 12h11L21 7H6" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

            </div>

            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
              {checkoutSuccess
                ? "Alışverişiniz tamamlandı"
                : "Sepetiniz şu anda boş"}
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
              {checkoutSuccess
                ? "Mağazaya dönerek diğer ürünlerimizi inceleyebilirsiniz."
                : "Mağazamızdaki ürünleri keşfedin ve beğendiğiniz ürünleri sepetinize ekleyin."}
            </p>

            <button
              type="button"
              onClick={handleContinueShopping}
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Alışverişe Devam Et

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
                <path d="M5 12h14m-7-7 7 7-7 7" />
              </svg>

            </button>

          </section>

        ) : (

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">

            {/* Product List */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* List Header */}
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 sm:px-6 py-5">

                <h2 className="text-lg font-semibold text-slate-900">
                  Sepetinizdeki Ürünler
                </h2>

                <span className="text-sm text-slate-500">
                  {cart.length} farklı ürün
                </span>

              </div>

              {/* Column Labels */}
              <div className="hidden xl:grid grid-cols-[minmax(0,1fr)_112px_120px_32px] gap-5 border-b border-slate-100 bg-slate-50 px-6 py-3 text-xs font-medium text-slate-500">

                <span>Ürün</span>
                <span className="text-center">Adet</span>
                <span className="text-right">Toplam</span>
                <span />

              </div>

              {/* Product Rows */}
              <div className="divide-y divide-slate-100">

                {cart.map(cartItem => {

                  const product = cartItem.item;
                  const unitPrice = Number(product.price);
                  const lineTotal = unitPrice * cartItem.quantity;

                  return (
                    <div
                      key={product.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-6 py-6 xl:grid-cols-[minmax(0,1fr)_112px_120px_32px] xl:gap-5"
                    >

                      {/* Product Information */}
                      <div className="col-span-2 flex min-w-0 items-center gap-4 xl:col-span-1">

                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100">

                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-10 h-10 text-slate-400"
                            aria-hidden="true"
                          >
                            <path d="m3 7 9-4 9 4v10l-9 4-9-4z" />
                            <path d="m3 7 9 4 9-4M12 11v10M7.5 5l9 4" />
                          </svg>

                        </div>

                        <div className="min-w-0">

                          <h3 className="text-sm sm:text-base font-semibold leading-snug text-slate-900 break-words">
                            {product.name}
                          </h3>

                          <p className="mt-1 line-clamp-2 text-xs sm:text-sm text-slate-500 break-words">
                            {product.description}
                          </p>

                          <p className="mt-2 text-sm font-medium text-slate-700">
                            {formatPrice(unitPrice)}
                            <span className="ml-1 text-xs font-normal text-slate-400">
                              / adet
                            </span>
                          </p>

                        </div>

                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center justify-start xl:justify-center">

                        <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200">

                          <button
                            type="button"
                            onClick={() => {
                              void decreaseQuantity(product.id);
                            }}
                            disabled={isCheckingOut}
                            aria-label={`${product.name} adedini azalt`}
                            className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              className="w-4 h-4"
                              aria-hidden="true"
                            >
                              <path d="M5 12h14" />
                            </svg>
                          </button>

                          <span className="flex h-9 min-w-9 items-center justify-center border-x border-slate-200 px-2 text-sm font-semibold text-slate-900">
                            {cartItem.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              void increaseQuantity(product.id);
                            }}
                            disabled={isCheckingOut}
                            aria-label={`${product.name} adedini artır`}
                            className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              className="w-4 h-4"
                              aria-hidden="true"
                            >
                              <path d="M5 12h14M12 5v14" />
                            </svg>
                          </button>

                        </div>

                      </div>

                      {/* Line Total */}
                      <div className="text-right">

                        <p className="text-base font-semibold text-slate-900 break-words">
                          {formatPrice(lineTotal)}
                        </p>

                      </div>

                      {/* Remove Product */}
                      <button
                        type="button"
                        onClick={() => {
                          void removeFromCart(product.id);
                        }}
                        disabled={isCheckingOut}
                        aria-label={`${product.name} ürününü kaldır`}
                        title="Ürünü kaldır"
                        className="col-span-2 flex w-fit items-center gap-2 rounded-lg p-2 text-xs font-medium text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer xl:col-span-1"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-4 h-4"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
                        </svg>

                        <span className="xl:hidden">
                          Kaldır
                        </span>

                      </button>

                    </div>
                  );
                })}

              </div>

              {/* List Footer */}
              <div className="border-t border-slate-200 px-5 sm:px-6 py-5">

                <button
                  type="button"
                  onClick={handleContinueShopping}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
                >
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
                    <path d="M19 12H5m7-7-7 7 7 7" />
                  </svg>

                  Alışverişe Devam Et
                </button>

              </div>

            </section>

            {/* Order Summary */}
            <aside className="lg:sticky lg:top-28">

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-200 px-6 py-5">

                  <h2 className="text-lg font-semibold text-slate-900">
                    Sipariş Özeti
                  </h2>

                </div>

                <div className="p-6">

                  <div className="space-y-4 text-sm">

                    <div className="flex items-center justify-between gap-3">

                      <span className="text-slate-500">
                        Ürün adedi
                      </span>

                      <span className="font-medium text-slate-900">
                        {totalQuantity}
                      </span>

                    </div>

                    <div className="flex items-center justify-between gap-3">

                      <span className="text-slate-500">
                        Ara toplam
                      </span>

                      <span className="font-medium text-slate-900">
                        {formatPrice(totalPrice)}
                      </span>

                    </div>

                    <div className="flex items-center justify-between gap-3">

                      <span className="text-slate-500">
                        Kargo
                      </span>

                      <span className="font-medium text-emerald-700">
                        Ücretsiz
                      </span>

                    </div>

                  </div>

                  <div className="my-6 border-t border-slate-200" />

                  {/* Total */}
                  <div className="flex items-start justify-between gap-3">

                    <span className="font-semibold text-slate-900">
                      Toplam
                    </span>

                    <div className="text-right">

                      <p className="text-2xl font-bold tracking-tight text-slate-900 break-words">
                        {formatPrice(totalPrice)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Vergiler dahil
                      </p>

                    </div>

                  </div>

                  {/* Checkout Button */}
                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={
                      isCheckingOut ||
                      cart.length === 0 ||
                      !token ||
                      Boolean(checkoutSuccess)
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
                  >

                    {isCheckingOut ? (

                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                        Sipariş Oluşturuluyor...
                      </>

                    ) : (

                      <>
                        Siparişi Tamamla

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
                          <path d="M5 12h14m-7-7 7 7-7 7" />
                        </svg>
                      </>

                    )}

                  </button>

                </div>

              </div>

            </aside>

          </div>

        )}

      </div>

    </main>
  );
}