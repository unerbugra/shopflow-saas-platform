
import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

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
  phone: string;
  address: string;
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
}

const OrderDetails = ({ orderId }: OrderDetailsProps) => {
  const { token, loading: authLoading } = useAuth();

  const [orderDetails, setOrderDetails] =
    useState<OrderDetailsData | null>(null);

  useEffect(() => {
    setOrderDetails(null);

    if (authLoading) return;
    if (!token) return;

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
        }
      } catch (error) {
        if (axios.isCancel(error) || controller.signal.aborted) return;

        console.error(
          "Sipariş detayları getirilirken hata oluştu:",
          error
        );
      }
    };

    fetchOrderDetails();

    return () => {
      controller.abort();
    };
  }, [orderId, token, authLoading]);

  return (
    <div>
      Sipariş ID: {orderId}
    </div>
  );
};

export default OrderDetails;
