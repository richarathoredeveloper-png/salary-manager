import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DataGrid } from "@mui/x-data-grid";
import { Box, Button, IconButton, TextField, Typography, Alert } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  listEmployees, createEmployee, updateEmployee, deleteEmployee,
} from "../api/employees";
import EmployeeForm from "../components/EmployeeForm";
import ConfirmDialog from "../components/ConfirmDialog";

export default function EmployeesPage() {
  const queryClient = useQueryClient();

  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const { data, isLoading, error } = useQuery({
    queryKey: ["employees", paginationModel, search],
    queryFn: () =>
      listEmployees({
        page: paginationModel.page + 1, // Rails pages start at 1, DataGrid at 0
        perPage: paginationModel.pageSize,
        search,
      }),
    keepPreviousData: true,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["employees"] });

  const saveMutation = useMutation({
    mutationFn: (values) =>
      editing ? updateEmployee(editing.id, values) : createEmployee(values),
    onSuccess: () => {
      setFormOpen(false);
      setServerErrors({});
      refresh();
    },
    onError: (err) => setServerErrors(err.errors || {}),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteEmployee(id),
    onSuccess: () => {
      setToDelete(null);
      refresh();
    },
  });

  const openAdd = () => { setEditing(null); setServerErrors({}); setFormOpen(true); };
  const openEdit = (row) => { setEditing(row); setServerErrors({}); setFormOpen(true); };

  const columns = [
    { field: "full_name", headerName: "Name", flex: 1, minWidth: 160 },
    { field: "job_title", headerName: "Job title", flex: 1, minWidth: 150 },
    { field: "department", headerName: "Department", width: 130 },
    { field: "country", headerName: "Country", width: 140 },
    {
      field: "salary", headerName: "Salary", width: 130,
      valueFormatter: (value) => Number(value).toLocaleString(),
    },
    { field: "currency", headerName: "Cur.", width: 70 },
    {
      field: "actions", headerName: "", width: 100, sortable: false,
      renderCell: ({ row }) => (
        <>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="edit">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => setToDelete(row)} aria-label="delete">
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

      <TextField
        label="Search by name" size="small" value={search} sx={{ mb: 2 }}
        onChange={(e) => {
          setSearch(e.target.value);
          setPaginationModel((m) => ({ ...m, page: 0 }));
        }}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load employees.</Alert>}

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