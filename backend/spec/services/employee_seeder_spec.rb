require "rails_helper"

RSpec.describe EmployeeSeeder do
  let(:firsts) { %w[Ann Bo] }
  let(:lasts)  { %w[Lee Ray] }

  def seed(**options)
    described_class.new(first_names: firsts, last_names: lasts, **options).call
  end

  it "inserts the requested number of employees" do
    seed(count: 25)
    expect(Employee.count).to eq(25)
  end

  it "builds names only from the supplied lists" do
    seed(count: 50)
    allowed = firsts.product(lasts).map { |f, l| "#{f} #{l}" }
    expect(Employee.distinct.pluck(:full_name)).to all(be_in(allowed))
  end

  it "generates unique emails even when names repeat" do
    seed(count: 100)
    expect(Employee.distinct.count(:email)).to eq(100)
  end

  it "produces rows that pass the model's own validations" do
    seed(count: 20)
    expect(Employee.all).to all(be_valid)
  end

  it "matches currency and salary scale to the country" do
    seed(count: 100)
    Employee.find_each do |e|
      range = CountryCatalog.salary_range_for(e.country)
      expect(e.currency).to eq(CountryCatalog.currency_for(e.country))
      expect(e.salary).to be_between(range.min * 0.8 - 1_000, range.max * 1.8 + 1_000)
    end
  end

  it "is deterministic for the same random seed" do
    columns = %i[full_name email job_title country salary hire_date]
    seed(count: 30, rng: Random.new(1))
    first_run = Employee.order(:id).pluck(*columns)
    seed(count: 30, rng: Random.new(1))
    expect(Employee.order(:id).pluck(*columns)).to eq(first_run)
  end

  it "inserts in batches rather than row by row" do
    expect(Employee).to receive(:insert_all).exactly(3).times.and_call_original
    seed(count: 2_500, batch_size: 1_000)
  end

  it "replaces existing employees" do
    create(:employee)
    seed(count: 5)
    expect(Employee.count).to eq(5)
  end

  it "rejects empty name lists" do
    expect { described_class.new(first_names: [], last_names: lasts) }.to raise_error(ArgumentError)
  end
end