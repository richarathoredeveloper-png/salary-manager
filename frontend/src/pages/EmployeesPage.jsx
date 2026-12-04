import { useState } from "react";
import {
  useQuery, useMutation, useQueryClient, keepPreviousData,
} from "@tanstack/react-query";
import { DataGrid } from "@mui/x-data-grid";
import { Alert, Box, Button, IconButton, MenuItem, TextField, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  listEmployees, createEmployee, updateEmployee, deleteEmployee,
} from "../api/employees";
import { getMeta } from "../api/meta";
import EmployeeForm from "../components/EmployeeForm";
import ConfirmDialog from "../components/ConfirmDialog";
import useDebouncedValue from "../hooks/useDebouncedValue";

export default function EmployeesPage() {
  const queryClient = useQueryClient();

  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [searchInput, setSearchInput] = useState("");
  const [country, setCountry] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const search = useDebouncedValue(searchInput, 300);
  const resetPage = () => setPaginationModel((m) => ({ ...m, page: 0 }));

  const meta = useQuery({ queryKey: ["meta"], queryFn: getMeta });

  const { data, isLoading, error } = useQuery({
    queryKey: ["employees", paginationModel, search, country],
    queryFn: () =>
      listEmployees({
        page: paginationModel.page + 1, // Rails pages start at 1, DataGrid at 0
        perPage: paginationModel.pageSize,
        search,
        country,
      }),
    placeholderData: keepPreviousData,
  });

  // Employee changes affect the list, the form suggestions and every insight.
  const refresh = () => queryClient.invalidateQueries();

  const saveMutation = useMutation({
    mutationFn: (values) =>
      editing ? updateEmployee(editing.id, values) : createEmployee(values),
    onSuccess: () => { setFormOpen(false); setServerErrors({}); refresh(); },
    onError: (err) =>
      setServerErrors(
        err.status === 422 ? err.errors : { base: ["Could not save. Please try again."] }
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteEmployee(id),
    onSuccess: () => { setToDelete(null); refresh(); },
  });

  const openAdd = () => { setEditing(null); setServerErrors({}); setFormOpen(true); };
  const openEdit = (row) => { setEditing(row); setServerErrors({}); setFormOpen(true); };

  const columns = [
    { field: "full_name", headerName: "Name", flex: 1, minWidth: 160 },
    { field: "email", headerName: "Email", flex: 1, minWidth: 200 },
    { field: "job_title", headerName: "Job title", flex: 1, minWidth: 150 },
    { field: "department", headerName: "Department", width: 130 },
    { field: "country", headerName: "Country", width: 140 },
    {
      field: "salary", headerName: "Salary", width: 120, type: "number",
      valueFormatter: (value) => Number(value).toLocaleString(),
    },
    { field: "currency", headerName: "Cur.", width: 70 },
    { field: "employment_type", headerName: "Type", width: 110,
      valueFormatter: (value) => String(value).replace("_", " ") },
    { field: "hire_date", headerName: "Hired", width: 110 },
    {
      field: "actions", headerName: "", width: 100, sortable: false,
      renderCell: ({ row }) => (
        <>
          <IconButton size="small" aria-label="edit" onClick={() => openEdit(row)}>
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" aria-label="delete" onClick={() => setToDelete(row)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h5">Employees</Typography>
        <Button variant="contained" onClick={openAdd}>Add employee</Button>
      </Box>

      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
        <TextField
          label="Search by name" size="small" value={searchInput}
          onChange={(e) => { setSearchInput(e.target.value); resetPage(); }}
        />
        <TextField
          select label="Country" size="small" value={country} sx={{ minWidth: 180 }}
          onChange={(e) => { setCountry(e.target.value); resetPage(); }}
        >
          <MenuItem value="">All countries</MenuItem>
          {(meta.data?.countries ?? []).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load employees. Is the API running?</Alert>}
      {deleteMutation.isError && <Alert severity="error" sx={{ mb: 2 }}>Could not delete the employee.</Alert>}

      <DataGrid
        rows={data?.data ?? []}
        columns={columns}
        rowCount={data?.meta.total ?? 0}
        loading={isLoading}
        paginationMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[10, 25, 50, 100]}
        disableRowSelectionOnClick
        autoHeight
      />

      <EmployeeForm
        open={formOpen}
        employee={editing}
        meta={meta.data}
        serverErrors={serverErrors}
        saving={saveMutation.isPending}
        onSubmit={(values) => saveMutation.mutate(values)}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete ${toDelete?.full_name}? This cannot be undone.`}
        onConfirm={() => deleteMutation.mutate(toDelete.id)}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}