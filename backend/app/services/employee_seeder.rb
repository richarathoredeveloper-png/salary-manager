class EmployeeSeeder
  BATCH_SIZE = 1_000
  TITLES = ["Software Engineer", "Senior Engineer", "HR Manager", "Accountant",
            "Sales Representative", "Product Manager", "Designer", "Data Analyst"].freeze
  DEPARTMENTS = %w[Engineering HR Finance Sales Product Design].freeze
  COUNTRIES = { "United States" => "USD", "India" => "INR",
                "United Kingdom" => "GBP", "Germany" => "EUR" }.freeze

  def initialize(first_names:, last_names:, count: 10_000, rng: Random.new(42))
    @first_names = first_names
    @last_names  = last_names
    @count       = count
    @rng         = rng
  end

  def call
    now = Time.current
    Employee.transaction do
      Employee.delete_all
      (1..@count).each_slice(BATCH_SIZE) do |ids|
        Employee.insert_all(ids.map { |i| build_row(i, now) })
      end
    end
    @count
  end

  private

  def build_row(index, now)
    first = @first_names.sample(random: @rng)
    last  = @last_names.sample(random: @rng)
    country, currency = COUNTRIES.to_a.sample(random: @rng)

    {
      full_name: "#{first} #{last}",
      email: "#{first}.#{last}.#{index}@example.com".downcase.gsub(/[^a-z0-9.@]/, ""),
      job_title: TITLES.sample(random: @rng),
      department: DEPARTMENTS.sample(random: @rng),
      country: country,
      currency: currency,
      salary: @rng.rand(30_000..200_000),
      employment_type: "full_time",
      hire_date: Date.new(2015, 1, 1) + @rng.rand(0..3000),
      created_at: now,
      updated_at: now
    }
  end
end