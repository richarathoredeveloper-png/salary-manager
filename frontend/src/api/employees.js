import { request } from "./client";

export const listEmployees = ({ page, perPage, search }) =>
  request(
    `/employees?page=${page}&per_page=${perPage}&search=${encodeURIComponent(search)}`
  );

export const createEmployee = (employee) =>
  request("/employees", { method: "POST", body: JSON.stringify({ employee }) });

export const updateEmployee = (id, employee) =>
  request(`/employees/${id}`, { method: "PATCH", body: JSON.stringify({ employee }) });

export const deleteEmployee = (id) =>
  request(`/employees/${id}`, { method: "DELETE" });