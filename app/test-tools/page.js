"use client";

import { useState } from "react";
import axios from "axios";

export default function TestToolsPage() {
  const [message, setMessage] = useState("");

  const resetQuota = async () => {
    setMessage("Resetting quota...");
    const res = await axios.post("/api/webhook/reset-quota", {
      event_key: `quota-reset-${Date.now()}`,
    });
    setMessage(res.data.message);
  };

  const callWebhookMultipleTimes = async () => {
    setMessage("Calling webhook multiple times...");
    const results = await Promise.all([
      axios.post("/api/webhook/reset-quota", { event_key: "duplicate-test-1" }),
      axios.post("/api/webhook/reset-quota", { event_key: "duplicate-test-1" }),
      axios.post("/api/webhook/reset-quota", { event_key: "duplicate-test-1" }),
    ]);

    setMessage(results.map((r) => r.data.message).join(" | "));
  };

  const generate10Leads = async () => {
    setMessage("Generating 10 leads...");

    const requests = Array.from({ length: 10 }).map((_, index) =>
      axios.post("/api/leads", {
        name: `Test Customer ${Date.now()}-${index}`,
        phone: `9${Date.now().toString().slice(-7)}${index}${Math.floor(Math.random() * 9)}`,
        city: "Hyderabad",
        service_id: (index % 3) + 1,
        description: "Generated from test tools",
      })
    );

    const results = await Promise.allSettled(requests);

    const successCount = results.filter((r) => r.status === "fulfilled").length;
    const failCount = results.filter((r) => r.status === "rejected").length;

    setMessage(`Generated leads: ${successCount} success, ${failCount} failed`);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 text-black">
      <div className="mx-auto max-w-xl rounded bg-white p-6 shadow">
        <h1 className="mb-6 text-2xl font-bold">Test Tools</h1>

        <div className="space-y-4">
          <button
            onClick={resetQuota}
            className="w-full rounded bg-green-600 p-3 text-white"
          >
            Reset Provider Quota to 10
          </button>

          <button
            onClick={callWebhookMultipleTimes}
            className="w-full rounded bg-yellow-600 p-3 text-white"
          >
            Call Webhook Multiple Times
          </button>

          <button
            onClick={generate10Leads}
            className="w-full rounded bg-blue-600 p-3 text-white"
          >
            Generate 10 Leads Instantly
          </button>
        </div>

        {message && (
          <p className="mt-4 rounded bg-gray-100 p-3 font-medium">{message}</p>
        )}
      </div>
    </div>
  );
}