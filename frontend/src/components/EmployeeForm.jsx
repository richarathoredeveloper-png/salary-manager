import { useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Stack,
} from "@mui/material";

const EMPTY = {
  full_name: "", job_title: "", country: "", salary: "", currency: "USD",
  department: "", email: "", employment_type: "full_time", hire_date: "",
};

const EMPLOYMENT_TYPES = ["full_time", "part_time", "contract"];

export default function EmployeeForm({ open, employee, serverErrors, saving, onSubmit, onClose }) {
  const [values, setValues] = useState(EMPTY);

  // Reset the form each time it opens (blank for add, filled for edit)
  useEffect(() => {
    if (open) setValues(employee ? { ...EMPTY, ...employee } : EMPTY);
  }, [open, employee]);

  const handleChange = (field) => (e) =>
    setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const fieldProps = (field, label, extra = {}) => ({
    label,
    value: values[field] ?? "",
    onChange: handleChange(field),
    error: Boolean(serverErrors?.[field]),
    helperText: serverErrors?.[field]?.join(", "),
    size: "small",
    fullWidth: true,
    ...extra,
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{employee ? "Edit employee" : "Add employee"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField {...fieldProps("full_name", "Full name")} />
          <TextField {...fieldProps("email", "Email")} />
          <TextField {...fieldProps("job_title", "Job title")} />
          <TextField {...fieldProps("department", "Department")} />
          <TextField {...fieldProps("country", "Country")} />
          <Stack direction="row" spacing={2}>
            <TextField {...fieldProps("salary", "Salary", { type: "number" })} />
            <TextField {...fieldProps("currency", "Currency")} />
          </Stack>
          <TextField {...fieldProps("employment_type", "Employment type", { select: true })}>
            {EMPLOYMENT_TYPES.map((t) => (
              <MenuItem key={t} value={t}>{t.replace("_", " ")}</MenuItem>
            ))}
          </TextField>
          <TextField
            {...fieldProps("hire_date", "Hire date", {
              type: "date",
              InputLabelProps: { shrink: true },
            })}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={saving} onClick={() => onSubmit(values)}>
          {saving ? "Saving..." : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}