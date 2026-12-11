import { ClientThemeProvider } from "@components/client-ui";
import { Header } from "@components";
import { Outlet } from "react-router-dom";
const HeaderOnlyLayout = () => {
  return (
    <ClientThemeProvider>
      <Header />
      <Outlet />
    </ClientThemeProvider>
  );
};
export default HeaderOnlyLayout;
