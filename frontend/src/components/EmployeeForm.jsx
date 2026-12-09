import { useState, useEffect } from "react";
import {
  Alert, Autocomplete, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, MenuItem, Stack, TextField,
} from "@mui/material";

const EMPTY = {
  full_name: "", email: "", job_title: "", department: "",
  country: "", salary: "", employment_type: "full_time", hire_date: "",
};

// Used when the /meta request has not loaded or has failed.
const FALLBACK_META = {
  countries: ["United States", "India", "United Kingdom", "Germany"],
  employment_types: ["full_time", "part_time", "contract"],
  job_titles: [],
  departments: [],
};

const label = (value) => value.replace("_", " ");

// Only send the fields the form owns (not id, timestamps, currency...).
const toFormValues = (employee) =>
  Object.fromEntries(Object.keys(EMPTY).map((key) => [key, employee?.[key] ?? EMPTY[key]]));

export default function EmployeeForm({
  open, employee, meta, serverErrors, saving, onSubmit, onClose,
}) {
  const [values, setValues] = useState(EMPTY);

  const countries = meta?.countries?.length ? meta.countries : FALLBACK_META.countries;
  const employmentTypes = meta?.employment_types?.length
    ? meta.employment_types
    : FALLBACK_META.employment_types;
  const jobTitles = meta?.job_titles ?? FALLBACK_META.job_titles;
  const departments = meta?.departments ?? FALLBACK_META.departments;

  useEffect(() => {
    if (open) setValues(toFormValues(employee));
  }, [open, employee]);

  const setField = (field, value) => setValues((prev) => ({ ...prev, [field]: value }));

  const errorProps = (field) => ({
    error: Boolean(serverErrors?.[field]),
    helperText: serverErrors?.[field]?.join(", "),
  });

  const textField = (field, text, extra = {}) => (
    <TextField
      label={text} size="small" fullWidth value={values[field]}
      onChange={(e) => setField(field, e.target.value)}
      {...errorProps(field)} {...extra}
    />
  );

  // Suggests existing values but still lets HR type a new one.
  const suggestField = (field, text, options) => (
    <Autocomplete
      freeSolo options={options} inputValue={values[field]}
      onInputChange={(_, input) => setField(field, input)}
      renderInput={(params) => (
        <TextField {...params} label={text} size="small" {...errorProps(field)} />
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
          {suggestField("job_title", "Job title", jobTitles)}
          {suggestField("department", "Department", departments)}

          <TextField
            select label="Country" size="small" fullWidth value={values.country}
            onChange={(e) => setField("country", e.target.value)}
            {...errorProps("country")}
            helperText={serverErrors?.country?.join(", ") ?? "Currency is set from the country"}
          >
            {countries.map((c) => (
              <MenuItem key={c} value={c}>{c}</MenuItem>
            ))}
          </TextField>

          {textField("salary", "Salary (local currency)", { type: "number" })}

          <TextField
            select label="Employment type" size="small" fullWidth value={values.employment_type}
            onChange={(e) => setField("employment_type", e.target.value)}
            {...errorProps("employment_type")}
          >
            {employmentTypes.map((t) => (
              <MenuItem key={t} value={t}>{label(t)}</MenuItem>
            ))}
          </TextField>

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