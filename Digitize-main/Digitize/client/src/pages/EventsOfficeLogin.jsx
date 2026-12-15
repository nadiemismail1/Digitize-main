import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api"; // Corrected the import path based on other files

export default function EventsOfficeLogin() {
  const [email, setEmail] = useState("events@guc.edu.eg");
  const [password, setPassword] = useState("events123");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      // Attempt login via API
      const res = await api.post("/auth/login", { email, password });
      const { token, user } = res.data;

      // Check if the user has a valid admin-level role
      if (!user || (user.role !== "eventOffice" && user.role !== "admin")) {
        throw new Error("Access denied. Not an authorized user.");
      }

      // Use the login function from your auth context to set the user state globally
      await login(email, password);

      console.log("✅ Logged in as:", user);

      // **THE FIX: Navigate based on the user's role**
      if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "eventOffice") {
        navigate("/events-office");
      }

    } catch (err) {
      console.error("🟥 Login error:", err.response?.data || err.message);
      setError(err.response?.data?.message || err.message || "Login failed");
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-md">
      <h1 className="text-xl font-semibold mb-4 text-center">
        Admin & Events Office Login
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          className="w-full border rounded px-3 py-2"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full border rounded px-3 py-2"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <div className="text-red-600 text-sm bg-red-100 p-2 rounded">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-[#0b1224] text-white py-2 rounded hover:bg-[#151b30]"
        >
          Login
        </button>
      </form>
    </div>
  );
}