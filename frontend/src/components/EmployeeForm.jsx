import { useState, useEffect } from "react";
import {
  Alert, Autocomplete, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, MenuItem, Stack, TextField,
} from "@mui/material";

const EMPTY = {
  full_name: "", email: "", job_title: "", department: "",
  country: "", salary: "", employment_type: "full_time", hire_date: "",
};

const NO_META = {
  countries: [], job_titles: [], departments: [],
  employment_types: ["full_time", "part_time", "contract"],
};

// Only send the fields the form owns (not id, timestamps, currency...).
const toFormValues = (employee) =>
  Object.fromEntries(Object.keys(EMPTY).map((key) => [key, employee?.[key] ?? EMPTY[key]]));

export default function EmployeeForm({
  open, employee, meta = NO_META, serverErrors, saving, onSubmit, onClose,
}) {
  const [values, setValues] = useState(EMPTY);

  useEffect(() => {
    if (open) setValues(toFormValues(employee));
  }, [open, employee]);

  const setField = (field, value) => setValues((prev) => ({ ...prev, [field]: value }));
  const errorProps = (field) => ({
    error: Boolean(serverErrors?.[field]),
    helperText: serverErrors?.[field]?.join(", "),
  });

  const textField = (field, label, extra = {}) => (
    <TextField
      label={label} size="small" fullWidth value={values[field]}
      onChange={(e) => setField(field, e.target.value)}
      {...errorProps(field)} {...extra}
    />
  );

  // Suggests existing values but still lets HR type a new one.
  const suggestField = (field, label, options) => (
    <Autocomplete
      freeSolo options={options} inputValue={values[field]}
      onInputChange={(_, text) => setField(field, text)}
      renderInput={(params) => (
        <TextField {...params} label={label} size="small" {...errorProps(field)} />
      )}
    />
  );

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{employee ? "Edit employee" : "Add employee"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {serverErrors?.base && <Alert severity="error">{serverErrors.base.join(", ")}</Alert>}
          {textField("full_name", "Full name")}
          {textField("email", "Email")}
          {suggestField("job_title", "Job title", meta.job_titles)}
          {suggestField("department", "Department", meta.departments)}
          {textField("country", "Country", { select: true, helperText: serverErrors?.country?.join(", ") ?? "Currency is set from the country" })}
          {textField("salary", "Salary (local currency)", { type: "number" })}
          {textField("employment_type", "Employment type", { select: true })}
          {textField("hire_date", "Hire date", { type: "date", InputLabelProps: { shrink: true } })}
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