import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Board from "./pages/Board";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Pipeline from "./pages/Pipeline";
import Status from "./pages/Status";
import TaskDetail from "./pages/TaskDetail";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="board" element={<Board />} />
        <Route path="tasks/:id" element={<TaskDetail />} />
        <Route path="pipeline" element={<Pipeline />} />
        <Route path="status" element={<Status />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
