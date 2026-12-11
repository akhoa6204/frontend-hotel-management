import { ClientThemeProvider } from "@components/client-ui";
import { Footer, Header } from "@components";
import { Outlet } from "react-router-dom";
const DefaultLayout = () => {
  return (
    <ClientThemeProvider>
      <Header />
      <Outlet />
      <Footer />
    </ClientThemeProvider>
  );
};
export default DefaultLayout;
