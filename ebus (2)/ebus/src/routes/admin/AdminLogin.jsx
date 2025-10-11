// src/routes/admin/AdminLogin.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import bcrypt from "bcryptjs";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Normalize email
      const emailLower = email.trim().toLowerCase();

      // Get admin document by email as doc ID
      const adminRef = doc(db, "system_admins", emailLower);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists()) {
        setError("Admin not found");
        setLoading(false);
        return;
      }

      const adminData = adminSnap.data();

      // Compare password with bcrypt hash
      const match = await bcrypt.compare(password, adminData.password);
      if (!match) {
        setError("Invalid password");
        setLoading(false);
        return;
      }

      // Successful login: store session in localStorage
      localStorage.setItem("adminEmail", emailLower);
      localStorage.setItem("adminName", adminData.name);

      // Redirect to admin dashboard
      navigate("/admin");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 flex items-center justify-center px-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-xl ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" />

        {/* Header */}
        <div className="relative flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l7 4v6c0 5-3 9-7 10-4-1-7-5-7-10V6l7-4z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Admin Login
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Secure access to operations dashboard
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-900/20 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="mt-5 space-y-3">
          <input
            type="email"
            placeholder="Email"
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-amber-500/30"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="flex items-stretch">
            <input
              type={show ? "text" : "password"}
              placeholder="Password"
              className="w-full rounded-l-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-amber-500/30"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="rounded-r-xl border border-l-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            className={`w-full rounded-xl px-4 py-2 text-white transition ${loading ? "bg-amber-400 cursor-not-allowed" : "bg-amber-600 hover:bg-amber-700"
              }`}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Footnote */}
        <p className="mt-4 text-center text-[11px] text-gray-500 dark:text-gray-400">
          Passwords are hashed using bcrypt and validated server‑side.
        </p>
      </div>
    </div>
  );
}
