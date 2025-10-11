// src/routes/admin/DriversCRUD.jsx
import React, { useEffect, useMemo, useState } from "react";
import { auth, db, serverTimestamp } from "../../lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";

export default function DriversCRUD() {
  const [drivers, setDrivers] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  // Fetch all drivers (no permission checks)
  const fetchDrivers = async () => {
    setError("");
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "drivers"));
      setDrivers(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    } catch (err) {
      setError("Failed to load drivers.");
      setDrivers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  // Create Driver (open access)
  const createDriver = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      await addDoc(collection(db, "drivers"), {
        uid: res.user.uid,
        email,
        role: "driver",
        createdAt: serverTimestamp(),
      });
      setEmail("");
      setPassword("");
      fetchDrivers();
    } catch (err) {
      setError(err.message || "Error creating driver.");
    } finally {
      setLoading(false);
    }
  };

  // Update Driver (open access)
  const handleUpdate = async (driverId) => {
    setError("");
    setLoading(true);
    try {
      const driverRef = doc(db, "drivers", driverId);
      await updateDoc(driverRef, { email });
      setEditingId(null);
      setEmail("");
      setPassword("");
      fetchDrivers();
    } catch (err) {
      setError("Failed to update driver.");
    } finally {
      setLoading(false);
    }
  };

  // Delete Driver (open access)
  const handleDelete = async (driverId) => {
    if (!window.confirm("Are you sure you want to delete this driver?")) return;
    setLoading(true);
    setError("");
    try {
      await deleteDoc(doc(db, "drivers", driverId));
      fetchDrivers();
    } catch (err) {
      setError("Failed to delete driver.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drivers.filter(
      (d) =>
        !q ||
        (d.email || "").toLowerCase().includes(q) ||
        (d.uid || "").toLowerCase().includes(q)
    );
  }, [drivers, query]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-white/70 p-6 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800/60 dark:ring-gray-700">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Manage Drivers
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Add driver accounts, edit emails, and remove records.
          </p>
        </div>

        {/* Create form */}
        <form
          onSubmit={createDriver}
          className="grid gap-3 rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800 dark:ring-gray-700 md:grid-cols-[1fr_1fr_auto]"
        >
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Driver Email"
            className="h-11 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-emerald-500/30"
            type="email"
            required
          />
          <div className="flex items-stretch">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              type="password"
              className="h-11 w-full rounded-l-xl border border-gray-300 bg-white px-3 text-sm focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-emerald-500/30"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className={`rounded-r-xl px-4 text-sm text-white transition ${loading ? "bg-emerald-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700"
                }`}
            >
              {loading ? "Adding..." : "Add Driver"}
            </button>
          </div>
        </form>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-900/20 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by email or UID"
            className="h-10 w-72 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
          />
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] text-gray-700 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700">
              Total: {drivers.length}
            </span>
            <button
              onClick={fetchDrivers}
              className="h-10 rounded-xl bg-blue-600 px-4 text-sm text-white shadow hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm dark:bg-gray-800 dark:ring-gray-700">
          {loading ? (
            <div className="p-6 text-sm text-gray-600 dark:text-gray-300">Loading...</div>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                <tr>
                  <Th>Email</Th>
                  <Th>UID</Th>
                  <Th>Created At</Th>
                  <Th>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-gray-400">
                      No drivers found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((driver) => (
                    <tr key={driver.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <Td>
                        {editingId === driver.id ? (
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded border border-gray-300 px-2 py-1 dark:border-gray-700 dark:bg-gray-900"
                          />
                        ) : (
                          driver.email
                        )}
                      </Td>
                      <Td mono>{driver.uid}</Td>
                      <Td>
                        {driver.createdAt?.seconds
                          ? new Date(driver.createdAt.seconds * 1000).toLocaleString()
                          : "—"}
                      </Td>
                      <Td>
                        {editingId === driver.id ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleUpdate(driver.id)}
                              className="rounded-lg bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-700"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEmail("");
                              }}
                              className="rounded-lg bg-gray-200 px-3 py-1 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => {
                                setEditingId(driver.id);
                                setEmail(driver.email);
                              }}
                              className="rounded-lg px-3 py-1 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50 dark:text-blue-300 dark:ring-blue-800 dark:hover:bg-blue-900/20"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(driver.id)}
                              className="rounded-lg px-3 py-1 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50 dark:text-rose-300 dark:ring-rose-800 dark:hover:bg-rose-900/20"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function Th({ children }) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
      {children}
    </th>
  );
}

function Td({ children, mono = false }) {
  return (
    <td className={`px-4 py-3 align-middle ${mono ? "font-mono text-xs" : ""}`}>
      {children}
    </td>
  );
}
