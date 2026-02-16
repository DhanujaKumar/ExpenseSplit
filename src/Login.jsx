import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/login",
        { email, password }
      );

      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/expense");

    } catch (error) {
      setErrorMessage("Invalid email or password");
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        Split Expense
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2>Login</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit">Login</button>
          </form>

          {errorMessage && (
            <p className="error-message">{errorMessage}</p>
          )}

          <p style={{ marginTop: "15px", textAlign: "center" }}>
            Don't have an account?{" "}
            <Link
              to="/register"
              style={{ color: "#667eea", fontWeight: "bold" }}
            >
              Create User
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
