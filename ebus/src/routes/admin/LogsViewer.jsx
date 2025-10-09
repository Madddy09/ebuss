import React, { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query, limit } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function LogsViewer() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "logs"), orderBy("ts", "desc"), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      setLogs(snap.docs.map((d) => d.data()));
    });
    return () => unsub();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">System Logs</h2>
      <table className="min-w-full text-xs md:text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th>Time</th>
            <th>User</th>
            <th>Action</th>
            <th>Entity</th>
            <th>Level</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((l, i) => (
            <tr key={i} className="border-b">
              <td>{new Date(l.ts).toLocaleString()}</td>
              <td>{l.actorUid}</td>
              <td>{l.action}</td>
              <td>{l.entity}</td>
              <td>{l.level}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
