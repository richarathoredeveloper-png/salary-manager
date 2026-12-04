FactoryBot.define do
  factory :employee do
    sequence(:email) { |n| "person#{n}@example.com" }
    full_name   { "Test Person" }
    job_title   { "Engineer" }
    department  { "Engineering" }
    country     { "India" }
    salary      { 100_000 }
    hire_date   { Date.new(2020, 1, 1) }
  end
end
