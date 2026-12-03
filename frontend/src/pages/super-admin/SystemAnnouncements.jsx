import { useState, useEffect } from "react";
import api from "../../services/api";

export default function SystemAnnouncements() {
  const [form, setForm] = useState({ title: "", message: "" });
  const [history, setHistory] = useState([]);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState(null);

  const loadHistory = () => {
    api.get("/system-announcements").then(({ data }) => setHistory(data.data.announcements || []));
  };

  useEffect(() => { loadHistory(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!confirm("Are you sure you want to email this to ALL school admins?")) return;
    
    setSending(true);
    setMsg(null);
    try {
      const { data } = await api.post("/system-announcements", form);
      setMsg({ type: "success", text: data.message });
      setForm({ title: "", message: "" });
      loadHistory();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to send" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">System Announcements</h1>
      <p className="text-sm text-slate-500 mb-6">Send an email to all school administrators across the platform.</p>

      {msg && (
        <div className={`p-3 rounded-lg mb-6 text-sm ${msg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {msg.text}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="font-semibold text-slate-700 mb-4">New Announcement</h2>
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="text-sm text-slate-600">Subject</span>
              <input required className="mt-1 w-full border rounded-lg p-2"
                placeholder="e.g. Scheduled Maintenance"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-sm text-slate-600">Message</span>
              <textarea required rows="6" className="mt-1 w-full border rounded-lg p-2"
                placeholder="Write your message here..."
                value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <button type="submit" disabled={sending}
              className="w-full bg-blue-700 text-white px-4 py-2 rounded-lg disabled:opacity-50 font-medium">
              {sending ? "Sending Emails..." : "Send to All School Admins"}
            </button>
          </form>
        </div>

        {/* History */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="font-semibold text-slate-700 mb-4">Recent Announcements</h2>
          {history.length === 0 ? (
            <p className="text-sm text-slate-400">No announcements sent yet.</p>
          ) : (
            <ul className="divide-y">
              {history.map((h) => (
                <li key={h._id} className="py-3">
                  <div className="font-medium text-slate-800">{h.title}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    Sent to {h.recipientCount} admins on {new Date(h.createdAt).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
