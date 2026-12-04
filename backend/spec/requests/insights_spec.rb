require "rails_helper"

RSpec.describe "Insights API" do
  before do
    create(:employee, country: "India", job_title: "Engineer", salary: 100)
    create(:employee, country: "India", job_title: "Engineer", salary: 300)
    create(:employee, country: "India", job_title: "Designer", salary: 200)
    create(:employee, country: "Germany", job_title: "Engineer", salary: 999)
  end

  it "lists countries" do
    get "/api/v1/insights/countries"
    expect(response.parsed_body).to eq(%w[Germany India])
  end

  it "returns a country summary" do
    get "/api/v1/insights/country_summary", params: { country: "India" }
    expect(response.parsed_body).to include("count" => 3, "min" => 100.0, "max" => 300.0,
                                            "average" => 200.0, "median" => 200.0)
  end

  it "returns 400 when country is missing" do
    get "/api/v1/insights/country_summary"
    expect(response).to have_http_status(:bad_request)
  end

  it "returns the job title average" do
    get "/api/v1/insights/job_title_average", params: { country: "India", job_title: "Engineer" }
    expect(response.parsed_body).to include("average" => 200.0, "count" => 2)
  end

  it "returns 400 when job_title is missing" do
    get "/api/v1/insights/job_title_average", params: { country: "India" }
    expect(response).to have_http_status(:bad_request)
  end

  it "returns the overview, job title spread, department stats and salary bands" do
    get "/api/v1/insights/overview"
    expect(response.parsed_body.size).to eq(2)

    get "/api/v1/insights/by_job_title", params: { country: "India" }
    expect(response.parsed_body.map { |r| r["job_title"] }).to eq(%w[Designer Engineer])

    get "/api/v1/insights/by_department", params: { country: "India" }
    expect(response.parsed_body.first).to include("department", "count", "average")

    get "/api/v1/insights/salary_bands", params: { country: "India", buckets: 2 }
    expect(response.parsed_body.map { |b| b["count"] }).to eq([2, 1])
  end

  it "serves form metadata" do
    get "/api/v1/meta"
    expect(response.parsed_body).to include("countries" => CountryCatalog.names, "job_titles" => %w[Designer Engineer])
  end
end