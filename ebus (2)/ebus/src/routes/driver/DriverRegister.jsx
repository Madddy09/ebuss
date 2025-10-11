// src/routes/driver/DriverRegister.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";

export default function DriverRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1️⃣ Create user in Firebase Auth
      const { user } = await createUserWithEmailAndPassword(auth, email, password);

      // 2️⃣ Update display name (optional)
      if (name) {
        await updateProfile(user, { displayName: name });
      }

      // 3️⃣ Store driver info in Firestore
      await setDoc(doc(db, "drivers", user.uid), {
        uid: user.uid,
        email,
        name: name || null,
        vehicleNumber: vehicleNumber || null,
        role: "driver",
        createdAt: serverTimestamp(),
      });

      // 4️⃣ Send verification email (optional)
      try {
        await sendEmailVerification(user);
      } catch (verErr) {
        console.warn("Email verification not sent:", verErr);
      }

      // 5️⃣ Redirect to Driver Dashboard after successful registration
      navigate("/driver/dashboard");
    } catch (err) {
      console.error("Registration error:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Invalid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-900 dark:text-white">
          Driver Register
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-2 rounded mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Full name"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password (min 6 chars)"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Vehicle number (optional)"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value)}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Driver Account"}
          </button>
        </form>

        <p className="text-sm mt-3 text-center text-gray-600 dark:text-gray-300">
          Already have an account?{" "}
          <a className="text-blue-600 hover:underline" href="/driver/login">
            Login
          </a>
        </p>
      </div>
    </div>
  );
}
