import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

/** The list of orders as it was left: the link to an order carries its filters (screens/orders-screen.tsx). */
export function useOrdersList() {
  const state: { list?: string } | null = useLocation().state;
  return { pathname: "/orders", search: state?.list };
}

export function OrderCrumbs({ children }: { children: ReactNode }) {
  const list = useOrdersList();
  return (
    <nav className="crumbs">
      <Link to={list}>Orders</Link> / {children}
    </nav>
  );
}
