"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function DashboardPage() {
  const [providers, setProviders] = useState([]);

  const fetchDashboard = async () => {
    const res = await axios.get("/api/dashboard");
    setProviders(res.data.providers);
  };

  useEffect(() => {
    fetchDashboard();

    const interval = setInterval(fetchDashboard, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6 text-black">
      <h1 className="mb-6 text-3xl font-bold">Provider Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {providers.map((provider) => (
          <div key={provider.id} className="rounded bg-white p-4 shadow">
            <h2 className="text-xl font-bold">{provider.name}</h2>
            <p>Remaining Quota: {provider.remaining_quota}</p>
            <p>Leads Received: {provider.leads_received}</p>

            <h3 className="mt-3 font-semibold">Assigned Leads:</h3>

            {provider.leads.length === 0 ? (
              <p className="text-sm text-gray-500">No leads yet</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {provider.leads.map((lead) => (
                  <li key={lead.id} className="rounded bg-gray-100 p-2 text-sm">
                    <strong>{lead.name}</strong>
                    <br />
                    Phone: {lead.phone}
                    <br />
                    City: {lead.city}
                    <br />
                    Service: {lead.service_name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}