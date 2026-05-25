"use client";

import { useState } from "react";
import axios from "axios";

export default function RequestServicePage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    city: "",
    service_id: "1",
    description: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Submitting...");

    try {
      const res = await axios.post("/api/leads", {
        ...form,
        service_id: Number(form.service_id),
      });

      setMessage(
        `Success! Lead assigned to providers: ${res.data.assignedProviders.join(", ")}`
      );

      setForm({
        name: "",
        phone: "",
        city: "",
        service_id: "1",
        description: "",
      });
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 text-black">
      <div className="mx-auto max-w-xl rounded bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-bold text-black">Request a Service</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full rounded border p-3"
          />

          <input
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            required
            className="w-full rounded border p-3"
          />

          <input
            name="city"
            placeholder="City"
            value={form.city}
            onChange={handleChange}
            required
            className="w-full rounded border p-3"
          />

          <select
            name="service_id"
            value={form.service_id}
            onChange={handleChange}
            className="w-full rounded border p-3"
          >
            <option value="1">Service 1</option>
            <option value="2">Service 2</option>
            <option value="3">Service 3</option>
          </select>

          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            className="w-full rounded border p-3"
          />

          <button className="w-full rounded bg-blue-600 p-3 text-white">
            Submit Lead
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded bg-gray-100 p-3 font-medium">{message}</p>
        )}
      </div>
    </div>
  );
}