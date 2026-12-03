import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box, Card, CardContent, Grid, MenuItem, TextField, Typography,
} from "@mui/material";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  getCountries, getJobTitles, getCountrySummary, getJobTitleAverage, getByJobTitle,
} from "../api/insights";

const fmt = (n) => (n == null ? "-" : Number(n).toLocaleString());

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

export default function InsightsPage() {
  const [country, setCountry] = useState("");
  const [jobTitle, setJobTitle] = useState("");

  const countries = useQuery({ queryKey: ["countries"], queryFn: getCountries });

  const summary = useQuery({
    queryKey: ["summary", country],
    queryFn: () => getCountrySummary(country),
    enabled: Boolean(country),
  });

  const titles = useQuery({
    queryKey: ["titles", country],
    queryFn: () => getJobTitles(country),
    enabled: Boolean(country),
  });

  const titleAverage = useQuery({
    queryKey: ["titleAvg", country, jobTitle],
    queryFn: () => getJobTitleAverage(country, jobTitle),
    enabled: Boolean(country && jobTitle),
  });

  const byTitle = useQuery({
    queryKey: ["byTitle", country],
    queryFn: () => getByJobTitle(country),
    enabled: Boolean(country),
  });

  const currency = summary.data?.currency ?? "";

  return (
    <>
      <Typography variant="h5" gutterBottom>Salary insights</Typography>

      <TextField
        select label="Country" size="small" value={country} sx={{ minWidth: 220, mb: 3 }}
        onChange={(e) => { setCountry(e.target.value); setJobTitle(""); }}
      >
        {(countries.data ?? []).map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
      </TextField>

      {!country && <Typography color="text.secondary">Pick a country to see insights.</Typography>}

      {country && summary.data && (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6} md={2.4}><StatCard label="Employees" value={fmt(summary.data.count)} /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label={`Minimum (${currency})`} value={fmt(summary.data.min)} /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label={`Maximum (${currency})`} value={fmt(summary.data.max)} /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label={`Average (${currency})`} value={fmt(summary.data.average)} /></Grid>
            <Grid item xs={6} md={2.4}><StatCard label={`Median (${currency})`} value={fmt(summary.data.median)} /></Grid>
          </Grid>

          <Typography variant="h6" gutterBottom>Average by job title</Typography>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 3 }}>
            <TextField
              select label="Job title" size="small" value={jobTitle} sx={{ minWidth: 260 }}
              onChange={(e) => setJobTitle(e.target.value)}
            >
              {(titles.data ?? []).map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            {titleAverage.data && (
              <Typography>
                Average: <strong>{fmt(titleAverage.data.average)} {currency}</strong>
                {" "}({titleAverage.data.count} employees)
              </Typography>
            )}
          </Box>

          <Typography variant="h6" gutterBottom>Average salary by job title</Typography>
          <Box sx={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byTitle.data ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="job_title" interval={0} angle={-20} textAnchor="end" height={70} />
                <YAxis />
                <Tooltip formatter={(v) => fmt(v)} />
                <Bar dataKey="average" fill="#1976d2" />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </>
      )}
    </>
  );
}