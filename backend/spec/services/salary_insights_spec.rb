require "rails_helper"

RSpec.describe SalaryInsights do
  before do
    create(:employee, country: "India", job_title: "Engineer", salary: 100)
    create(:employee, country: "India", job_title: "Engineer", salary: 300)
    create(:employee, country: "India", job_title: "Designer", salary: 200)
    create(:employee, country: "Germany", job_title: "Engineer", salary: 999)
  end

  it "summarises a country" do
    result = described_class.new.country_summary("India")
    expect(result).to include(count: 3, min: 100.0, max: 300.0, average: 200.0, median: 200.0)
  end

  it "averages a job title within a country" do
    result = described_class.new.job_title_average(country: "India", job_title: "Engineer")
    expect(result[:average]).to eq(200.0)
  end
end