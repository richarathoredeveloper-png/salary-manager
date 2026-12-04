import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Alert, Box, Card, CardContent, LinearProgress, MenuItem, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  getCountries, getOverview, getJobTitles, getCountrySummary,
  getJobTitleAverage, getByJobTitle, getByDepartment, getSalaryBands,
} from "../api/insights";

const fmt = (n) => (n == null ? "-" : Number(n).toLocaleString());
const compact = (n) => new Intl.NumberFormat("en", { notation: "compact" }).format(n);

function StatCard({ label, value }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Typography variant="h5">{value}</Typography>
      </CardContent>
    </Card>
  );
}

function SimpleChart({ data, xKey, yKey, color = "#1976d2" }) {
  return (
    <Box sx={{ height: 320 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} interval={0} angle={-20} textAnchor="end" height={70} />
          <YAxis tickFormatter={compact} />
          <Tooltip formatter={(v) => fmt(v)} />
          <Bar dataKey={yKey} fill={color} />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}

export default function InsightsPage() {
  const [country, setCountry] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const on = { enabled: Boolean(country) };

  const countries = useQuery({ queryKey: ["countries"], queryFn: getCountries });
  const overview = useQuery({ queryKey: ["overview"], queryFn: getOverview });
  const summary = useQuery({ queryKey: ["summary", country], queryFn: () => getCountrySummary(country), ...on });
  const titles = useQuery({ queryKey: ["titles", country], queryFn: () => getJobTitles(country), ...on });
  const byTitle = useQuery({ queryKey: ["byTitle", country], queryFn: () => getByJobTitle(country), ...on });
  const byDept = useQuery({ queryKey: ["byDept", country], queryFn: () => getByDepartment(country), ...on });
  const bands = useQuery({ queryKey: ["bands", country], queryFn: () => getSalaryBands(country), ...on });
  const titleAverage = useQuery({
    queryKey: ["titleAvg", country, jobTitle],
    queryFn: () => getJobTitleAverage(country, jobTitle),
    enabled: Boolean(country && jobTitle),
  });

  const currency = summary.data?.currency ?? "";
  const bandData = (bands.data ?? []).map((b) => ({ ...b, label: `${compact(b.from)}-${compact(b.to)}` }));

  return (
    <>
      <Typography variant="h5" gutterBottom>Salary insights</Typography>

      <Typography variant="h6" gutterBottom>All countries</Typography>
      {overview.isError && <Alert severity="error">Could not load the overview.</Alert>}
      {overview.isLoading && <LinearProgress />}
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Country</TableCell><TableCell align="right">Employees</TableCell>
              <TableCell align="right">Average salary</TableCell><TableCell>Currency</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(overview.data ?? []).map((row) => (
              <TableRow key={row.country}>
                <TableCell>{row.country}</TableCell>
                <TableCell align="right">{fmt(row.count)}</TableCell>
                <TableCell align="right">{fmt(row.average)}</TableCell>
                <TableCell>{row.currency}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: -3, mb: 3 }}>
        Salaries are in each country's local currency and are never converted or mixed.
      </Typography>

      <Typography variant="h6" gutterBottom>Drill into a country</Typography>
      <TextField
        select label="Country" size="small" value={country} sx={{ minWidth: 220, mb: 3 }}
        onChange={(e) => { setCountry(e.target.value); setJobTitle(""); }}
      >
        {(countries.data ?? []).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
      </TextField>

      {!country && <Typography color="text.secondary">Pick a country to see its insights.</Typography>}
      {country && summary.isLoading && <LinearProgress />}
      {country && summary.isError && <Alert severity="error">Could not load insights.</Alert>}

      {country && summary.data && (
        <>
          <Box sx={{ display: "grid", gap: 2, mb: 4, gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
            <StatCard label="Employees" value={fmt(summary.data.count)} />
            <StatCard label={`Minimum (${currency})`} value={fmt(summary.data.min)} />
            <StatCard label={`Maximum (${currency})`} value={fmt(summary.data.max)} />
            <StatCard label={`Average (${currency})`} value={fmt(summary.data.average)} />
            <StatCard label={`Median (${currency})`} value={fmt(summary.data.median)} />
          </Box>

          <Typography variant="h6" gutterBottom>Average for a job title</Typography>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 4, flexWrap: "wrap" }}>
            <TextField
              select label="Job title" size="small" value={jobTitle} sx={{ minWidth: 260 }}
              onChange={(e) => setJobTitle(e.target.value)}
            >
              {(titles.data ?? []).map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            {titleAverage.data && (
              <Typography>
                Average: <strong>{fmt(titleAverage.data.average)} {currency}</strong>{" "}
                ({titleAverage.data.count} employees)
              </Typography>
            )}
          </Box>

          <Typography variant="h6" gutterBottom>Salary distribution</Typography>
          <SimpleChart data={bandData} xKey="label" yKey="count" color="#2e7d32" />

          <Typography variant="h6" sx={{ mt: 4 }} gutterBottom>Pay spread by job title</Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 4 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Job title</TableCell><TableCell align="right">Employees</TableCell>
                  <TableCell align="right">Min</TableCell><TableCell align="right">Average</TableCell>
                  <TableCell align="right">Max</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(byTitle.data ?? []).map((r) => (
                  <TableRow key={r.job_title}>
                    <TableCell>{r.job_title}</TableCell>
                    <TableCell align="right">{fmt(r.count)}</TableCell>
                    <TableCell align="right">{fmt(r.min)}</TableCell>
                    <TableCell align="right">{fmt(r.average)}</TableCell>
                    <TableCell align="right">{fmt(r.max)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Typography variant="h6" gutterBottom>Average salary by department</Typography>
          <SimpleChart data={byDept.data ?? []} xKey="department" yKey="average" color="#ed6c02" />
        </>
      )}
    </>
  );
}