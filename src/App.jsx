import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./Register";
import Login from "./Login";
import Expense from "./Expense";
import AddPeople from "./AddPeople";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/expense" element={<Expense />} />
        <Route path="/addpeople" element={<AddPeople />} />


      </Routes>
    </Router>
  );
}

export default App;
