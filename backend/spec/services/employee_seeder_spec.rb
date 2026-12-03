require "rails_helper"

RSpec.describe EmployeeSeeder do
  it "inserts the requested number of employees using the given names" do
    described_class.new(first_names: %w[Ann], last_names: %w[Lee], count: 25).call

    expect(Employee.count).to eq(25)
    expect(Employee.distinct.pluck(:full_name)).to eq(["Ann Lee"])
  end
end