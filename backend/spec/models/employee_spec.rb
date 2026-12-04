require "rails_helper"

RSpec.describe Employee do
  it "is valid with factory defaults" do
    expect(build(:employee)).to be_valid
  end

  describe "validations" do
    it "requires a positive salary" do
      expect(build(:employee, salary: 0)).not_to be_valid
    end

    it "rejects a salary beyond the column precision" do
      expect(build(:employee, salary: 10**10)).not_to be_valid
    end

    it "requires a unique email, ignoring case" do
      create(:employee, email: "a@example.com")
      expect(build(:employee, email: "A@example.com")).not_to be_valid
    end

    it "rejects an unknown country" do
      expect(build(:employee, country: "Atlantis")).not_to be_valid
    end

    it "rejects an unknown employment type" do
      expect(build(:employee, employment_type: "volunteer")).not_to be_valid
    end

    it "rejects a hire date in the future" do
      expect(build(:employee, hire_date: Date.current + 1)).not_to be_valid
    end
  end

  describe "derived and normalized fields" do
    it "derives currency from country, overriding any supplied value" do
      employee = build(:employee, country: "Germany", currency: "INR")
      employee.valid?
      expect(employee.currency).to eq("EUR")
    end

    it "squishes names and titles and downcases email" do
      employee = build(:employee, full_name: "  Asha   Rao ", job_title: " Data  Analyst", email: " ASHA@Example.com ")
      employee.valid?
      expect(employee).to have_attributes(full_name: "Asha Rao", job_title: "Data Analyst", email: "asha@example.com")
    end

    it "stores a blank department as nil" do
      employee = build(:employee, department: "  ")
      employee.valid?
      expect(employee.department).to be_nil
    end
  end

  describe "scopes" do
    let!(:asha) { create(:employee, full_name: "Asha Rao", country: "India", job_title: "Engineer") }
    let!(:bob)  { create(:employee, full_name: "Bob Lee", country: "Germany", job_title: "Designer") }

    it("searches by partial, case-insensitive name") { expect(described_class.search("ASH")).to contain_exactly(asha) }
    it("filters by country")   { expect(described_class.in_country("Germany")).to contain_exactly(bob) }
    it("filters by job title") { expect(described_class.with_title("Engineer")).to contain_exactly(asha) }
    it("ignores blank filters") { expect(described_class.search("").in_country(nil)).to contain_exactly(asha, bob) }
  end
end