import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { useSessionBootstrap } from "./hooks/useSessionBootstrap";

function App() {
  useSessionBootstrap();

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
