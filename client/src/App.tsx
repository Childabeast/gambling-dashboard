import { Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ToastHost } from "./components/shared/ToastHost";
import Dashboard from "./routes/Dashboard";
import Transactions from "./routes/Transactions";
import People from "./routes/People";
import Games from "./routes/Games";
import Settings from "./routes/Settings";

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/people" element={<People />} />
          <Route path="/games" element={<Games />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
      <ToastHost />
    </>
  );
}
