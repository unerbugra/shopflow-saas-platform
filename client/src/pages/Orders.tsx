
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import OrderDetails from "../components/OrderDetails";

type Order = {
  id: number;
  customer_id: number;
  order_date: string;
  total_amount: string;
  status: string;
};

type Filter = "all" | "pending" | "processing" | "completed" | "cancelled";

const statusConfig: Record<
  string,
  { label: string; classes: string; dot: string }
> = {
  pending: {
    label: "Beklemede",
    classes: "bg-amber-50 text-amber-700 ring-amber-200/70",
    dot: "bg-amber-500",
  },
  processing: {
    label: "Hazırlanıyor",
    classes: "bg-violet-50 text-violet-700 ring-violet-200/70",
    dot: "bg-violet-500",
  },
  completed: {
    label: "Tamamlandı",
    classes: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "İptal Edildi",
    classes: "bg-rose-50 text-rose-700 ring-rose-200/70",
    dot: "bg-rose-500",
  },
};

const formatMoney = (value: string) =>
  new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });

export default function Orders() {
  const { token, loading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const handleOrderUpdated = (updatedOrder: Order) => {
  setOrders((previous) => {
    return previous.map((order) => {
      if (order.id === updatedOrder.id) {
        return updatedOrder;
      }

      return order;
    });
  });
};

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setOrders([]);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadOrders() {
      setLoading(true);
      setError(null);
      setOrders([]);

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/admin/orders`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!controller.signal.aborted) {
          setOrders(response.data.data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            axios.isAxiosError(err)
              ? err.response?.data?.message || err.message
              : "Bilinmeyen bir hata oluştu."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => controller.abort();
  }, [token, authLoading]);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, order) => sum + Number(order.total_amount),
      0
    );

    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      completed: orders.filter((o) => o.status === "completed").length,
      totalRevenue,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        filter === "all" || order.status === filter;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        String(order.id).includes(query) ||
        String(order.customer_id).includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "Tüm Siparişler" },
    { key: "pending", label: "Bekleyen" },
    { key: "processing", label: "Hazırlanan" },
    { key: "completed", label: "Tamamlanan" },
    { key: "cancelled", label: "İptal Edilen" },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7FC] px-5 py-8 text-slate-900 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-violet-600" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-600">
                Shopflow / Yönetim Paneli
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#211B35] sm:text-4xl">
              Sipariş Yönetimi
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Mağazana gelen siparişleri tek bir yerden takip et.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-violet-100 bg-white px-4 py-3 shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-medium text-slate-600">
              Sipariş paneli
            </span>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Toplam Sipariş",
              value: stats.total.toString(),
              icon: "◈",
              subtitle: "Tüm zamanlar",
              dark: true,
            },
            {
              label: "Bekleyen Sipariş",
              value: stats.pending.toString(),
              icon: "◷",
              subtitle: "İşlem bekliyor",
              dark: false,
            },
            {
              label: "Tamamlanan",
              value: stats.completed.toString(),
              icon: "✓",
              subtitle: "Tamamlanan siparişler",
              dark: false,
            },
            {
              label: "Toplam Sipariş Tutarı",
              value: formatMoney(stats.totalRevenue.toString()),
              icon: "↗",
              subtitle: "Tüm siparişlerin toplamı",
              dark: false,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                stat.dark
                  ? "border-violet-800 bg-gradient-to-br from-[#4C1D95] to-[#6D28D9] text-white"
                  : "border-[#EDE9F4] bg-white text-[#211B35]"
              }`}
            >
              {stat.dark && (
                <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border-[25px] border-white/5" />
              )}

              <div className="relative flex items-start justify-between">
                <span
                  className={`text-xs font-medium ${
                    stat.dark ? "text-violet-200" : "text-slate-500"
                  }`}
                >
                  {stat.label}
                </span>

                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${
                    stat.dark
                      ? "bg-white/15 text-white"
                      : "bg-violet-50 text-violet-600"
                  }`}
                >
                  {stat.icon}
                </span>
              </div>

              <p className="relative mt-4 break-words text-3xl font-bold tracking-tight">
                {loading || authLoading ? "—" : stat.value}
              </p>

              <p
                className={`relative mt-2 text-xs ${
                  stat.dark ? "text-violet-200" : "text-slate-400"
                }`}
              >
                {stat.subtitle}
              </p>
            </div>
          ))}
        </div>

        {/* ORDERS TABLE */}
        <div className="overflow-hidden rounded-2xl border border-[#EDE9F4] bg-white shadow-sm">

          {/* TABLE HEADER */}
          <div className="flex flex-col justify-between gap-5 border-b border-slate-100 px-6 py-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#211B35]">
                Siparişler
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {orders.length} sipariş kaydı
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <svg
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Sipariş veya müşteri ID ara..."
                className="w-full rounded-xl border border-slate-200 bg-[#FAFAFD] py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>
          </div>

          {/* FILTER TABS */}
          <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-5 pt-3">
            {filters.map((item) => (
              <button
                key={item.key}
                onClick={() => setFilter(item.key)}
                className={`relative shrink-0 px-4 pb-4 pt-2 text-xs font-semibold transition-colors ${
                  filter === item.key
                    ? "text-violet-700"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                {item.label}

                {filter === item.key && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-violet-600" />
                )}
              </button>
            ))}
          </div>

          {/* LOADING */}
          {authLoading || loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-violet-100 border-t-violet-600" />
              <p className="mt-5 text-sm font-medium text-slate-500">
                Siparişler yükleniyor...
              </p>
            </div>
          ) : error ? (
            /* ERROR */
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl text-rose-500">
                !
              </div>
              <h3 className="text-base font-bold text-slate-800">
                Siparişler yüklenemedi
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                {error}
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            /* EMPTY STATE */
            <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl text-violet-500">
                ◈
              </div>
              <h3 className="text-base font-bold text-[#211B35]">
                {orders.length === 0
                  ? "Henüz sipariş bulunmuyor"
                  : "Aramanla eşleşen sipariş yok"}
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
                {orders.length === 0
                  ? "Yeni siparişler geldiğinde burada görüntülenecek."
                  : "Farklı bir arama veya filtre seçerek tekrar deneyebilirsin."}
              </p>

              {orders.length > 0 && (
                <button
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                  className="mt-5 rounded-lg bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  Filtreleri temizle
                </button>
              )}
            </div>
          ) : (
            /* TABLE */
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#FAF9FD]">
                    {[
                      "SİPARİŞ",
                      "MÜŞTERİ",
                      "TARİH",
                      "TUTAR",
                      "DURUM",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-6 py-4 text-[10px] font-bold tracking-[0.12em] text-slate-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => {
                    const status =
                      statusConfig[order.status] || {
                        label: order.status,
                        classes:
                          "bg-slate-50 text-slate-600 ring-slate-200",
                        dot: "bg-slate-400",
                      };

                    return (
                      <tr
                        key={order.id}
                        onClick={() => {
                          setSelectedOrderId(order.id);
                        }}
                        className="group cursor-pointer transition-colors hover:bg-violet-50/40"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-sm font-bold text-violet-600">
                              #
                            </div>

                            <div>
                              <p className="text-sm font-bold text-[#211B35]">
                                #{String(order.id).padStart(5, "0")}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                Sipariş kaydı
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-purple-200 text-[11px] font-bold text-violet-700">
                              {order.customer_id}
                            </div>
                            <span className="text-sm font-medium text-slate-700">
                              Müşteri #{order.customer_id}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-sm font-medium text-slate-700">
                            {formatDate(order.order_date)}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {formatTime(order.order_date)}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span className="text-sm font-bold text-[#211B35]">
                            {formatMoney(order.total_amount)}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset ${status.classes}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                            />
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TABLE FOOTER */}
          {!loading && !authLoading && !error && (
            <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-[#FDFCFf] px-6 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-400">
                Toplam{" "}
                <span className="font-semibold text-slate-700">
                  {orders.length}
                </span>{" "}
                kayıttan{" "}
                <span className="font-semibold text-violet-700">
                  {filteredOrders.length}
                </span>{" "}
                tanesi gösteriliyor
              </p>

              <span className="text-[11px] text-slate-400">
                Shopflow · Sipariş Yönetimi
              </span>
            </div>
          )}
        </div>

        {/* BOTTOM */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
          Shopflow Admin Dashboard
        </div>
      </div>

      {/* ORDER DETAILS DRAWER */}
          {selectedOrderId !== null && (
      <OrderDetails
        key={selectedOrderId}
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        onOrderUpdated={handleOrderUpdated}
      />
    )}
    </div>
  );
}
