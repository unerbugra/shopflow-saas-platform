import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useMutation } from "@tanstack/react-query";

interface Order {
  id: number;
  customer_id: number;
  order_date: string;
  total_amount: string;
  status: string;
}

interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  address: string | null;
}

interface OrderItem {
  product_id: number;
  name: string;
  quantity: number;
  unit_price: string;
}

interface OrderDetailsData {
  order: Order;
  customer: Customer;
  items: OrderItem[];
}

interface OrderDetailsResponse {
  success: boolean;
  data: OrderDetailsData;
}

interface OrderDetailsProps {
  orderId: number;
  onClose: () => void;
  onOrderUpdated: (updatedOrder: Order) => void;
}

const statusConfig: Record<
  string,
  { label: string; classes: string }
> = {
  pending: {
    label: "Beklemede",
    classes: "bg-amber-50 text-amber-700 ring-amber-200/70",
  },
  processing: {
    label: "Hazırlanıyor",
    classes: "bg-violet-50 text-violet-700 ring-violet-200/70",
  },
  completed: {
    label: "Tamamlandı",
    classes: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  },
  cancelled: {
    label: "İptal Edildi",
    classes: "bg-rose-50 text-rose-700 ring-rose-200/70",
  },
};

const formatMoney = (amount: string | number) => {
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const OrderDetails = ({
  orderId,
  onClose,
  onOrderUpdated
}: OrderDetailsProps) => {
  const { token, loading: authLoading } = useAuth();

  const [orderDetails, setOrderDetails] =
    useState<OrderDetailsData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_URL}/api/admin/orders/${orderId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      return response.data.data;
    },

    onSuccess: (updatedOrder) => {
      setOrderDetails((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          order: updatedOrder
        };
      });

      onOrderUpdated(updatedOrder);
    },
  });

  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // FETCH ORDER DETAILS
  useEffect(() => {
    setOrderDetails(null);
    setError(null);
    setLoading(true);

    if (authLoading) return;

    if (!token) {
      setError("Oturumunuz bulunamadı. Lütfen tekrar giriş yapın.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchOrderDetails = async () => {
      try {
        const response = await axios.get<OrderDetailsResponse>(
          `${import.meta.env.VITE_API_URL}/api/admin/orders/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setOrderDetails(response.data.data);
          setSelectedStatus(response.data.data.order.status);
        }
      } catch (error) {
        if (
          axios.isCancel(error) ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error(
          "Sipariş detayları getirilirken hata oluştu:",
          error
        );

        if (axios.isAxiosError(error)) {
          setError(
            error.response?.data?.message ||
              "Sipariş detayları yüklenemedi."
          );
        } else {
          setError("Beklenmeyen bir hata oluştu.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrderDetails();

    return () => {
      controller.abort();
    };
  }, [orderId, token, authLoading, retryCount]);

  // DRAWER KEYBOARD CONTROLS AND SCROLL LOCK
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements =
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
        );

      if (!focusableElements?.length) return;

      const first = focusableElements[0];
      const last =
        focusableElements[focusableElements.length - 1];

      if (
        !drawerRef.current?.contains(document.activeElement)
      ) {
        event.preventDefault();

        if (event.shiftKey) {
          last.focus();
        } else {
          first.focus();
        }

        return;
      }

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, []);

  const status = orderDetails
    ? statusConfig[orderDetails.order.status] || {
        label: orderDetails.order.status,
        classes: "bg-slate-50 text-slate-600 ring-slate-200",
      }
    : null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">

      {/* BACKDROP */}
      <div
        className="absolute inset-0 bg-[#211B35]/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* DRAWER */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-details-title"
        className="relative flex h-full w-full max-w-[580px] flex-col border-l border-violet-100 bg-white shadow-2xl"
      >

        {/* HEADER */}
        <header className="shrink-0 border-b border-slate-100 px-6 py-6 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet-600">
                Sipariş detayları
              </p>

              <h2
                id="order-details-title"
                className="mt-2 text-3xl font-bold tracking-tight text-[#211B35]"
              >
                #{String(orderId).padStart(5, "0")}
              </h2>

              <p className="mt-1.5 text-sm text-slate-400">
                {orderDetails
                  ? formatDate(orderDetails.order.order_date)
                  : "Sipariş kaydı"}
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Sipariş detaylarını kapat"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600 focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  d="M6 6l12 12M18 6L6 18"
                />
              </svg>
            </button>
          </div>

          {status && (
            <span
              className={`mt-4 inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${status.classes}`}
            >
              {status.label}
            </span>
          )}
        </header>

        {/* SCROLLABLE CONTENT */}
        <div
          className="min-h-0 flex-1 overflow-y-auto bg-[#FAF9FC] px-6 py-6 sm:px-8"
          aria-busy={loading}
        >

          {/* LOADING */}
          {loading && (
            <div role="status" className="space-y-5">
              <span className="sr-only">
                Sipariş detayları yükleniyor.
              </span>

              <div className="animate-pulse space-y-5">
                <div className="h-32 rounded-2xl bg-violet-100/70" />
                <div className="h-5 w-36 rounded bg-slate-200" />
                <div className="h-48 rounded-2xl bg-slate-100" />
                <div className="h-5 w-40 rounded bg-slate-200" />
                <div className="h-36 rounded-2xl bg-slate-100" />
              </div>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-500">
                !
              </div>

              <h3 className="mt-4 text-lg font-bold text-[#211B35]">
                Bir hata oluştu
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRetryCount((previous) => previous + 1)
                }
                className="mt-6 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Tekrar dene
              </button>
            </div>
          )}

          {/* ORDER DETAILS */}
          {!loading && !error && orderDetails && (
            <div className="space-y-7">

              {/* TOTAL AMOUNT */}
              <section className="overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-purple-100/60 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-500">
                  Toplam sipariş tutarı
                </p>

                <p className="mt-2 text-4xl font-bold tracking-tight text-violet-700">
                  {formatMoney(
                    orderDetails.order.total_amount
                  )}
                </p>

                <p className="mt-3 text-xs font-medium text-violet-500">
                  {orderDetails.items.reduce(
                    (total, item) => total + item.quantity,
                    0
                  )}{" "}
                  adet ürün
                </p>
              </section>

              {/* ORDER STATUS MANAGEMENT */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="mb-5 text-base font-semibold text-slate-900">
                  Sipariş durumunu güncelle
                </h3>

                <label
                  htmlFor="order-status"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Yeni sipariş durumu
                </label>

                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  id="order-status"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition-colors focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                >
                  <option value="pending">Beklemede</option>
                  <option value="processing">Hazırlanıyor</option>
                  <option value="completed">Tamamlandı</option>
                  <option value="cancelled">İptal Edildi</option>
                </select>

                <button
                  onClick={() => updateStatusMutation.mutate(selectedStatus)}
                  disabled={updateStatusMutation.isPending}
                  type="button"
                  className="mt-4 w-full rounded-lg bg-violet-700 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updateStatusMutation.isPending
                    ? "Kaydediliyor..."
                    : "Durumu güncelle"}
                </button>

                {updateStatusMutation.isError && (
                  <p role="alert" className="mt-3 text-sm text-red-600">
                    Bir hata oluştu.
                  </p>
                )}

                {updateStatusMutation.isSuccess && (
                  <p role="status" className="mt-3 text-sm text-emerald-700">
                    Başarıyla kaydedildi!
                  </p>
                )}
              </section>

              {/* CUSTOMER INFORMATION */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-[#211B35]">
                  Müşteri bilgileri
                </h3>

                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                  <div className="flex items-center gap-4 border-b border-slate-100 p-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-purple-200 text-sm font-bold text-violet-700">
                      {orderDetails.customer.first_name
                        ?.charAt(0)
                        .toUpperCase()}
                      {orderDetails.customer.last_name
                        ?.charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="font-bold text-[#211B35]">
                        {orderDetails.customer.first_name}{" "}
                        {orderDetails.customer.last_name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Müşteri #{orderDetails.customer.id}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 px-5">
                    <div className="py-4">
                      <p className="text-xs font-medium text-slate-400">
                        E-posta
                      </p>
                      <p className="mt-1 break-all text-sm font-medium text-slate-700">
                        {orderDetails.customer.email}
                      </p>
                    </div>

                    <div className="py-4">
                      <p className="text-xs font-medium text-slate-400">
                        Telefon
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {orderDetails.customer.phone ||
                          "Belirtilmemiş"}
                      </p>
                    </div>

                    <div className="py-4">
                      <p className="text-xs font-medium text-slate-400">
                        Adres
                      </p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium leading-relaxed text-slate-700">
                        {orderDetails.customer.address ||
                          "Adres belirtilmemiş"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* ORDER ITEMS */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#211B35]">
                    Siparişteki ürünler
                  </h3>

                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-600">
                    {orderDetails.items.length} ürün kalemi
                  </span>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">

                  {orderDetails.items.length === 0 ? (
                    <p className="p-6 text-center text-sm text-slate-400">
                      Bu siparişte ürün bulunamadı.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {orderDetails.items.map((item, index) => (
                        <div
                          key={`${item.product_id}-${index}`}
                          className="flex items-center gap-3 p-4 sm:p-5"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-violet-500">
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 3 3 7.5v9l9 4.5 9-4.5v-9L12 3ZM3 7.5l9 4.5 9-4.5M12 12v9M7.5 5.25l9 4.5"
                              />
                            </svg>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-bold text-[#211B35]">
                              {item.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {item.quantity} adet ×{" "}
                              {formatMoney(item.unit_price)}
                            </p>

                            <p className="mt-1 text-[10px] text-slate-400">
                              Ürün #{item.product_id}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-bold text-[#211B35]">
                            {formatMoney(
                              Number(item.unit_price) *
                                item.quantity
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 p-5">
                    <span className="text-sm font-semibold text-slate-600">
                      Sipariş toplamı
                    </span>

                    <span className="text-lg font-bold text-violet-700">
                      {formatMoney(
                        orderDetails.order.total_amount
                      )}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <footer className="shrink-0 border-t border-slate-100 bg-white px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-violet-500"
          >
            Kapat
          </button>
        </footer>
      </aside>
    </div>,
    document.body
  );
};

export default OrderDetails;