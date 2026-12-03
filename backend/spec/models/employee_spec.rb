require "rails_helper"

RSpec.describe Employee do
  it "is valid with factory defaults" do
    expect(build(:employee)).to be_valid
  end

  it "requires a positive salary" do
    expect(build(:employee, salary: 0)).not_to be_valid
  end

  it "requires a unique email" do
    create(:employee, email: "a@example.com")
    expect(build(:employee, email: "A@example.com")).not_to be_valid
  end
end