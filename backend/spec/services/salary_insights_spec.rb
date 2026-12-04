require "rails_helper"

RSpec.describe SalaryInsights do
  subject(:insights) { described_class.new }

  before do
    create(:employee, country: "India",   job_title: "Engineer", department: "Engineering", salary: 100)
    create(:employee, country: "India",   job_title: "Engineer", department: "Engineering", salary: 300)
    create(:employee, country: "India",   job_title: "Designer", department: "Design",      salary: 200)
    create(:employee, country: "Germany", job_title: "Engineer", department: "Engineering", salary: 999)
  end

  it "lists countries alphabetically" do
    expect(insights.countries).to eq(%w[Germany India])
  end

  it "summarises a country" do
    expect(insights.country_summary("India"))
      .to include(count: 3, min: 100.0, max: 300.0, average: 200.0, median: 200.0, currency: "INR")
  end

  it "returns nil statistics for a country with no employees" do
    expect(insights.country_summary("United States")).to include(count: 0, min: nil, average: nil)
  end

  it "averages a job title within a country only" do
    result = insights.job_title_average(country: "India", job_title: "Engineer")
    expect(result).to include(average: 200.0, count: 2)
  end

  it "gives an overview of every country" do
    india = insights.overview.find { |row| row[:country] == "India" }
    expect(india).to include(count: 3, average: 200.0, currency: "INR")
    expect(insights.overview.size).to eq(2)
  end

  it "reports pay spread by job title, ties broken alphabetically" do
    rows = insights.by_job_title("India")
    expect(rows.map { |r| r[:job_title] }).to eq(%w[Designer Engineer])
    expect(rows.last).to include(count: 2, min: 100.0, max: 300.0, average: 200.0)
  end

  it "groups employees without a department as Unassigned" do
    create(:employee, country: "India", department: nil, salary: 600)
    expect(insights.by_department("India").map { |r| r[:department] }).to include("Unassigned")
  end

  describe "#salary_bands" do
    it "splits salaries into equal-width bands covering every employee" do
      bands = insights.salary_bands("India", buckets: 2)
      expect(bands.map { |b| b[:count] }).to eq([2, 1])
    end

    it "never loses or invents employees" do
      expect(insights.salary_bands("India").sum { |b| b[:count] }).to eq(3)
    end

    it "returns no bands for an empty country" do
      expect(insights.salary_bands("United States")).to eq([])
    end
  end
end