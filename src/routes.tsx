import { Navigate, type RouteObject } from "react-router";

import { App } from "./app";
import { CoffeesScreen } from "./screens/coffees-screen";
import { NewOrderScreen } from "./screens/new-order-screen";
import { NotFoundScreen } from "./screens/not-found-screen";
import { OrderScreen } from "./screens/order-screen";
import { OrdersScreen } from "./screens/orders-screen";
import { SalesScreen } from "./screens/sales-screen";

export const routes: RouteObject[] = [
  {
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/coffees" replace /> },
      { path: "/coffees/:id?", element: <CoffeesScreen /> }, // the id, or "new", opens the side sheet
      { path: "/orders", element: <OrdersScreen /> },
      { path: "/orders/new", element: <NewOrderScreen /> },
      { path: "/orders/:id/:item?", element: <OrderScreen /> },
      { path: "/sales", element: <SalesScreen /> },
      { path: "*", element: <NotFoundScreen /> },
    ],
  },
];
