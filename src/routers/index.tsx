import {
  DefaultLayout,
  AccountLayout,
  AdminLayout,
  RootLayout,
} from "@layouts";
import {
  BookingManagement,
  DashboardPage,
  HomePage,
  LoginPage,
  PromotionManagement,
  ReviewManagement,
  RoomsManagement,
  RoomTypesManagement,
  RoomDetail,
  BookingPage,
  ProfilePage,
  MyBookingPage,
  BookingDetailPage,
  BookingInvoicePage,
  MyReviewPage,
  ReviewDetailPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  NotFoundPage,
  EmployeeManagement,
  AdminProfilePage,
  FrontDeskPage,
  HouseKeepingPage,
  ShiftManagementPage,
  ServiceManagementPage,
  SearchPage,
  PaymentPage,
  AdminNotFoundPage,
  SettingsPage,
  RoomCalendarPage,
  MaintenancePage,
  GuestRequestsPage,
  GuestsPage,
  GuestDetailPage,
  CashierPage,
  PricingPage,
  AuditLogPage,
  AttendancePage,
  ReportsPage,
  InvoicePrintPage,
} from "@pages";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { CustomerRoute, AdminRoute, StaffRoute } from "./ProtectedRoute";
import HeaderOnlyLayout from "@layouts/header-only";
import PublicGate, { UnProtectedRoute } from "./UnProtectedRoute";
import { BookingManagementProvider } from "@context/booking-management";

const paths = [
  {
    element: <RootLayout />,
    children: [
      {
        element: <PublicGate />,
        children: [
          {
            element: <DefaultLayout />,
            children: [
              {
                path: "/",
                element: <HomePage />,
              },
              {
                path: "/room-detail/:id",
                element: <RoomDetail />,
              },
              {
                path: "/booking",
                element: <BookingPage />,
              },
              {
                path: "/search",
                element: <SearchPage />,
              },
              {
                path: "/payment",
                element: <PaymentPage />,
              },
            ],
          },
          {
            element: <CustomerRoute />,
            path: "/account",
            children: [
              {
                element: <AccountLayout />,
                children: [
                  {
                    index: true,
                    element: <Navigate to="profile" replace />,
                  },
                  {
                    path: "profile",
                    element: <ProfilePage />,
                  },
                  {
                    path: "bookings",
                    element: <MyBookingPage />,
                  },
                  {
                    path: "bookings/:id",
                    element: <BookingDetailPage />,
                  },
                  {
                    path: "bookings/:id/invoice",
                    element: <BookingInvoicePage />,
                  },
                  {
                    path: "reviews",
                    element: <MyReviewPage />,
                  },
                  {
                    path: "reviews/:id",
                    element: <ReviewDetailPage />,
                  },
                ],
              },
            ],
          },
        ],
      },

      {
        element: <UnProtectedRoute />,
        children: [
          {
            element: <HeaderOnlyLayout />,
            children: [
              {
                path: "/login",
                element: <LoginPage />,
              },
              {
                path: "/register",
                element: <RegisterPage />,
              },
              {
                path: "/forgot-password",
                element: <ForgotPasswordPage />,
              },
              {
                path: "/reset-password",
                element: <ResetPasswordPage />,
              },
            ],
          },
        ],
      },
      {
        path: "/manager",
        element: <StaffRoute roles={["RECEPTIONIST", "HOUSEKEEPING"]} />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                path: "profile",
                element: <AdminProfilePage />,
              },
              {
                element: <StaffRoute roles={["RECEPTIONIST"]} />,
                children: [
                  {
                    path: "bookings",
                    element: (
                      <BookingManagementProvider>
                        <BookingManagement />
                      </BookingManagementProvider>
                    ),
                  },
                  {
                    path: "room-calendar",
                    element: <RoomCalendarPage />,
                  },
                  {
                    path: "front-desk",
                    element: <FrontDeskPage />,
                  },
                  {
                    path: "reviews",
                    element: <ReviewManagement />,
                  },
                ],
              },

              {
                path: "housekeeping-tasks",
                element: <HouseKeepingPage />,
              },

              {
                element: <StaffRoute roles={["MANAGER", "RECEPTIONIST", "HOUSEKEEPING"]} />,
                children: [
                  { path: "attendance", element: <AttendancePage /> },
                  {
                    path: "maintenance",
                    element: <MaintenancePage />,
                  },
                  { path: "guest-requests", element: <GuestRequestsPage /> },
                ],
              },

              {
                element: <StaffRoute roles={["MANAGER", "RECEPTIONIST"]} />,
                children: [
                  { path: "guests", element: <GuestsPage /> },
                  { path: "guests/:id", element: <GuestDetailPage /> },
                  { path: "cashier", element: <CashierPage /> },
                  { path: "invoices/:id/print", element: <InvoicePrintPage /> },
                  { path: "pricing", element: <PricingPage /> },
                ],
              },

              {
                path: "shifts",
                element: <ShiftManagementPage />,
              },

              {
                element: <AdminRoute />,
                children: [
                  {
                    path: "rooms",
                    element: <RoomsManagement />,
                  },
                  {
                    path: "room-types",
                    element: <RoomTypesManagement />,
                  },
                  {
                    path: "dashboard",
                    element: <DashboardPage />,
                  },
                  {
                    path: "employees",
                    element: <EmployeeManagement />,
                  },
                  {
                    path: "promotions",
                    element: <PromotionManagement />,
                  },
                  {
                    path: "services",
                    element: <ServiceManagementPage />,
                  },
                  {
                    path: "settings",
                    element: <SettingsPage />,
                  },
                  {
                    path: "audit-logs",
                    element: <AuditLogPage />,
                  },
                  {
                    path: "reports",
                    element: <ReportsPage />,
                  },
                ],
              },
              {
                path: "*",
                element: <AdminNotFoundPage />,
              },
            ],
          },
        ],
      },
      {
        element: <DefaultLayout />,
        children: [
          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },
    ],
  },
];

const router = createBrowserRouter(paths);
export default router;
