import { createBrowserRouter } from "react-router-dom";
import ErrorPage from "../Pages/ErrorPage/ErrorPage";
import PrivateRoute from "./PrivateRoute";

import Overview from "../Pages/Overview/Overview";
import Customers from "../Pages/Customers/Customers";
import Orders from "../Pages/Orders/Orders";
import Shipment from "../Pages/Shipment/Shipment";
import Payment from "../Pages/Payment/Payment";
import InvoiceGenerator from "../Pages/InvoiceGenerator/InvoiceGenerator";
import DashboardLayout from "../Layouts/DashboardLayout";
import Login from "../Pages/Login/Login";
import Reviews from "../Pages/Reviews/Reviews";
import Dropshipping from "../Pages/Dropshipping/Dropshipping";
import Errors from "../Pages/Errors/Errors";
import Settings from "../Pages/Settings/Settings";
import HomeSections from "../Pages/HomeSections/HomeSections";

const Routes = createBrowserRouter([
  {
    path: "/",
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    errorElement: <ErrorPage />,
    children: [
      { path: "/", element: <Overview /> },
      { path: "/customers", element: <Customers /> },
      { path: "/orders", element: <Orders /> },
      { path: "/shipment", element: <Shipment /> },
      { path: "/payment", element: <Payment /> },
      { path: "/invoice", element: <InvoiceGenerator /> },
      { path: "/reviews", element: <Reviews /> },
      { path: "/dropshipping", element: <Dropshipping /> },
      { path: "/errors", element: <Errors /> },
      { path: "/settings", element: <Settings /> },
      { path: "/home-sections", element: <HomeSections /> },
    ],
  },
  { path: "/login", element: <Login /> },
]);

export default Routes;
