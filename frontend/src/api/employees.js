import { request } from "./client";

export const listEmployees = ({ page, perPage, search, country }) => {
  const params = new URLSearchParams({ page, per_page: perPage });
  if (search) params.set("search", search);
  if (country) params.set("country", country);
  return request(`/employees?${params}`);
};

export const createEmployee = (employee) =>
  request("/employees", { method: "POST", body: JSON.stringify({ employee }) });

export const updateEmployee = (id, employee) =>
  request(`/employees/${id}`, { method: "PATCH", body: JSON.stringify({ employee }) });

export const deleteEmployee = (id) => request(`/employees/${id}`, { method: "DELETE" });