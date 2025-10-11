import React, { useState } from "react";
import { db, auth } from "../../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function PostBus() {
  const navigate = useNavigate();

  const [busName, setBusName] = useState("");
  const [busType, setBusType] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [details, setDetails] = useState("");
  const [seatsTotal, setSeatsTotal] = useState("");
  const [fare, setFare] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false); // <-- new

  const isValidPhone = (p) => {
    if (!p) return false;
    const cleaned = p.replace(/[\s()-]/g, "");
    return /^\+?\d{7,15}$/.test(cleaned);
  };

  const resetForm = () => {
    setBusName("");
    setBusType("");
    setContactName("");
    setContactPhone("");
    setDetails("");
    setSeatsTotal("");
    setFare("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const user = auth.currentUser;
    if (!user) {
      setMessage({ type: "error", text: "Please log in as a driver to post your bus." });
      return;
    }

    if (!busName.trim() || !busType.trim()) {
      setMessage({ type: "error", text: "Please fill the Bus Name and Bus Type." });
      return;
    }

    if (!isValidPhone(contactPhone)) {
      setMessage({ type: "error", text: "Please enter a valid contact phone number." });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: busName.trim(),
        type: busType.trim(),
        contactName: contactName.trim() || null,
        contactPhone: contactPhone.trim(),
        details: details.trim() || null,
        seatsTotal: seatsTotal ? Number(seatsTotal) : null,
        fare: fare ? Number(fare) : null,
        driverId: user.uid,
        status: "pending",
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "buses"), payload);

      // Show popup success modal instead of inline message
      setShowSuccessModal(true);

      // Redirect after delay
      setTimeout(() => {
        resetForm();
        setShowSuccessModal(false);
        navigate("/driver/dashboard");
      }, 2000);
    } catch (err) {
      console.error("Error posting bus:", err);
      setMessage({ type: "error", text: "❌ Failed to post bus. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ✅ Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center border border-gray-200">
            <div className="text-4xl mb-3">✅</div>
            <h3 className="text-xl font-semibold mb-2">Bus Posted Successfully!</h3>
            <p className="text-gray-600 text-sm">
              Redirecting to your dashboard...
            </p>
          </div>
        </div>
      )}

      {/* Main Page */}
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-800 p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 📝 Form Section */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
            <h2 className="text-2xl font-semibold mb-3">Post Your Bus</h2>
            <p className="text-sm text-gray-500 mb-4">
              Drivers and travel agencies can submit complete bus details for admin verification.
            </p>

            {message && (
              <div
                role="status"
                className={`mb-4 px-4 py-3 rounded-md border ${
                  message.type === "success"
                    ? "bg-green-50 border-green-200 text-green-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Bus Name <span className="text-red-500">*</span>
                </label>
                <input
                  value={busName}
                  onChange={(e) => setBusName(e.target.value)}
                  placeholder="e.g. Sunrise Express"
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:ring-2 focus:ring-gray-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Bus Type <span className="text-red-500">*</span>
                </label>
                <input
                  value={busType}
                  onChange={(e) => setBusType(e.target.value)}
                  placeholder="e.g. AC Sleeper, Non-AC Seater"
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:ring-2 focus:ring-gray-300 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Contact Name
                  </label>
                  <input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Driver or agency contact"
                    className="w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:ring-2 focus:ring-gray-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Contact Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:ring-2 focus:ring-gray-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Total Seats
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={seatsTotal}
                    onChange={(e) => setSeatsTotal(e.target.value)}
                    placeholder="40"
                    className="w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:ring-2 focus:ring-gray-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Approx Fare (per seat)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={fare}
                    onChange={(e) => setFare(e.target.value)}
                    placeholder="e.g. 499"
                    className="w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:ring-2 focus:ring-gray-300 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Additional Details
                </label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe amenities, timings, or route info..."
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50 focus:ring-2 focus:ring-gray-300 focus:outline-none h-28"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-5">
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-4 py-2 rounded-md text-white font-medium shadow transition ${
                    loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-neutral-800 hover:bg-neutral-900"
                  }`}
                >
                  {loading ? "Posting..." : "Post Bus"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition"
                >
                  Reset
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/driver/dashboard")}
                  className="ml-auto px-3 py-2 rounded-md text-sm border border-gray-300 hover:bg-gray-100 transition"
                >
                  Back to Dashboard
                </button>
              </div>
            </form>
          </div>

          {/* 👁️ Preview Section */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-3">Preview</h3>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <h4 className="text-xl font-bold mb-1">{busName || "Bus Name"}</h4>
              <p className="text-sm text-gray-600 mb-2">{busType || "Bus Type"}</p>

              <div className="text-sm text-gray-700 space-y-1">
                <p>
                  <strong>Contact:</strong> {contactName || "Contact Name"} —{" "}
                  {contactPhone || "Phone"}
                </p>
                <p>
                  <strong>Seats:</strong> {seatsTotal || "—"}
                </p>
                <p>
                  <strong>Fare:</strong> {fare ? `₹${fare}` : "—"}
                </p>
                <p className="mt-2">
                  {details || "No additional details provided."}
                </p>
              </div>

              <div className="mt-4 flex gap-2">
                <span className="inline-block bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">
                  Pending
                </span>
                <span className="inline-block bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs">
                  Driver Posted
                </span>
              </div>
            </div>

            <div className="mt-6 text-sm text-gray-500">
              <p>
                After posting, admin will verify and publish your bus.  
                You’ll be redirected to your dashboard upon success.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
