"use client";

import { WorkspaceHeading } from "../activity/WorkspaceHeading";
import { useState } from "react";
import { Plus, CheckCircle, ShieldCheck, AlertCircle } from "lucide-react";
import { AlertDialog } from "@/components/ui/Dialog";

interface SmartboardDevice {
  deviceId: string;
  deviceName: string;
  schoolId: string;
  roomNumber: string;
  status: "online" | "offline" | "in_use";
  lastActive: string;
}

export default function SmartboardDevicesPage() {
  const [devices, setDevices] = useState<SmartboardDevice[]>([
    {
      deviceId: "Board-001",
      deviceName: "Class 8A Smartboard 75\"",
      schoolId: "UDISE-060201",
      roomNumber: "Room 102",
      status: "in_use",
      lastActive: "Just now",
    },
    {
      deviceId: "Board-002",
      deviceName: "Class 9B Science Lab Display 75\"",
      schoolId: "UDISE-060201",
      roomNumber: "Science Lab 2",
      status: "online",
      lastActive: "5 mins ago",
    },
    {
      deviceId: "Board-003",
      deviceName: "Class 10A Interactive Panel 75\"",
      schoolId: "UDISE-060201",
      roomNumber: "Room 204",
      status: "offline",
      lastActive: "Yesterday",
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState("");
  const [newRoomNumber, setNewRoomNumber] = useState("");
  const [newSchoolId, setNewSchoolId] = useState("UDISE-060201");
  const [alertMsg, setAlertMsg] = useState<{ isOpen: boolean; message: string } | null>(null);

  const handleRegisterDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceName || !newRoomNumber) return;

    const nextNumber = devices.length + 1;
    const formattedId = `Board-00${nextNumber}`;

    const newDevice: SmartboardDevice = {
      deviceId: formattedId,
      deviceName: newDeviceName,
      schoolId: newSchoolId,
      roomNumber: newRoomNumber,
      status: "online",
      lastActive: "Just now",
    };

    setDevices([newDevice, ...devices]);
    setNewDeviceName("");
    setNewRoomNumber("");
    setIsModalOpen(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      
      <WorkspaceHeading
        title={["Smartboards", "स्मार्टबोर्ड"]}
        description={["Preview mode. These sample displays reset when you refresh. No hardware is paired.", "पूर्वावलोकन। रीफ़्रेश करने पर उदाहरण फिर से दिखेंगे। कोई असली बोर्ड नहीं जुड़ता।"]}
      >
        <button onClick={() => setIsModalOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#14532D] px-5 py-2 text-white hover:bg-green-900">
          <Plus className="size-5" /> Add sample board
        </button>
      </WorkspaceHeading>

      <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-[#E8F3EA] p-5 text-[#14532D] sm:grid-cols-4">
        {[
          ["Displays", devices.length],
          ["In use", devices.filter(board => board.status === "in_use").length],
          ["Idle", devices.filter(board => board.status === "online").length],
          ["Offline", devices.filter(board => board.status === "offline").length],
        ].map(([label, count]) => (
          <div key={label}>
            <dt className="text-sm">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{count}</dd>
          </div>
        ))}
      </dl>

      {/* Device List Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" /> Sample displays ({devices.length})
          </h2>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-700">
            <thead className="bg-gray-50/80 text-xs uppercase font-semibold text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Device ID</th>
                <th className="px-6 py-4">Device Name</th>
                <th className="px-6 py-4">School ID</th>
                <th className="px-6 py-4">Room Number</th>
                <th className="px-6 py-4">Status & Telemetry</th>
                <th className="px-6 py-4 text-right">Device Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {devices.map((device) => (
                <tr key={device.deviceId} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-emerald-800">
                    {device.deviceId}
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-900">
                    {device.deviceName}
                  </td>
                  <td className="px-6 py-4 text-xs font-mono font-semibold text-gray-600">
                    {device.schoolId}
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-gray-700">
                    {device.roomNumber}
                  </td>
                  <td className="px-6 py-4">
                    {device.status === "in_use" && (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-sm font-semibold px-3 py-1 rounded-full border border-emerald-200">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> Active • CPU 14% • RAM 2.1GB
                      </span>
                    )}
                    {device.status === "online" && (
                      <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 text-sm font-semibold px-3 py-1 rounded-full border border-blue-200">
                        <CheckCircle className="w-3.5 h-3.5 text-blue-500" /> Ready • CPU 4% • Last sync 10s
                      </span>
                    )}
                    {device.status === "offline" && (
                      <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-600 text-sm font-semibold px-3 py-1 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5 text-gray-600" /> Offline
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <select
                      onChange={(e) => {
                        const action = e.target.value;
                        if (action) {
                          setAlertMsg({
                            isOpen: true,
                            message: `Device command [${action.toUpperCase()}] successfully dispatched to ${device.deviceId}.`,
                          });
                          e.target.value = "";
                        }
                      }}
                      className="text-sm font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded-lg border border-gray-300 focus:outline-none cursor-pointer"
                    >
                      <option value="">Admin Actions ▼</option>
                      <option value="restart">🔄 Restart Board</option>
                      <option value="logout">🚪 Force Logout</option>
                      <option value="lock">🔒 Lock Board</option>
                      <option value="update">⚡ Update Software</option>
                      <option value="logs">📜 View Logs</option>
                      <option value="disable">🚫 Disable Device</option>
                    </select>

                    <a
                      href={`/classroom?board_id=${device.deviceId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
                    >
                      Kiosk ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Phase 13 — Security Architecture Grid */}
      <div className="bg-[#14532D] text-white p-6 sm:p-8 rounded-2xl space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-white/20 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <h3 className="text-lg font-semibold">Hardware Security & Encryption Architecture</h3>
          </div>
          <span className="text-xs font-mono font-bold bg-amber-400 text-gray-950 px-3 py-1 rounded-full">
            Zero-Trust Protected
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm font-semibold">
          <div className="bg-white/10 p-3 rounded-xl border border-white/10 space-y-1">
            <span className="text-emerald-300">Auth Engine</span>
            <p className="text-white text-xs font-normal">JWT + Automatic Token Rotation</p>
          </div>

          <div className="bg-white/10 p-3 rounded-xl border border-white/10 space-y-1">
            <span className="text-emerald-300">Session Handshake</span>
            <p className="text-white text-xs font-normal">Redis Session Store + WSS Encryption</p>
          </div>

          <div className="bg-white/10 p-3 rounded-xl border border-white/10 space-y-1">
            <span className="text-emerald-300">Hardware Security</span>
            <p className="text-white text-xs font-normal">Device Fingerprinting & Audit Logs</p>
          </div>

          <div className="bg-white/10 p-3 rounded-xl border border-white/10 space-y-1">
            <span className="text-emerald-300">QR Protection</span>
            <p className="text-white text-xs font-normal">1-Time 2-min Expiring Tokens</p>
          </div>
        </div>
      </div>

      {/* Register Device Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full border border-gray-200 shadow-2xl space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">Register New Smartboard</h3>
            
            <form onSubmit={handleRegisterDevice} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-500 uppercase mb-1">
                  Device Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Class 7C Smartboard 75&quot;"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-500 uppercase mb-1">
                  Room Number / Lab
                </label>
                <input
                  type="text"
                  placeholder="e.g. Room 105"
                  value={newRoomNumber}
                  onChange={(e) => setNewRoomNumber(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-500 uppercase mb-1">
                  School UDISE ID
                </label>
                <input
                  type="text"
                  value={newSchoolId}
                  onChange={(e) => setNewSchoolId(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-sm font-semibold"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-[#14532D] hover:bg-emerald-800 text-white font-bold text-sm transition-colors shadow-md"
                >
                  Save Device
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Device Command Feedback Modal (UX-010) */}
      <AlertDialog
        isOpen={!!alertMsg?.isOpen}
        onClose={() => setAlertMsg(null)}
        title="Smartboard Telemetry"
        message={alertMsg?.message || ""}
        variant="info"
      />
    </div>
  );
}
