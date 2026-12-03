import { request } from "./client";

const q = (params) => new URLSearchParams(params).toString();

export const getCountries = () => request("/insights/countries");
export const getJobTitles = (country) => request(`/insights/job_titles?${q({ country })}`);
export const getCountrySummary = (country) =>
  request(`/insights/country_summary?${q({ country })}`);
export const getJobTitleAverage = (country, jobTitle) =>
  request(`/insights/job_title_average?${q({ country, job_title: jobTitle })}`);
export const getByJobTitle = (country) => request(`/insights/by_job_title?${q({ country })}`);