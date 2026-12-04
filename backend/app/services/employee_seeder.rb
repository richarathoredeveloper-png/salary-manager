class EmployeeSeeder
  BATCH_SIZE = 1_000
  DATA_DIR   = Rails.root.join("db/seeds/data")
  HIRE_START = Date.new(2016, 1, 1)

  # title => [department, salary multiplier]
  ROLES = {
    "Software Engineer"    => ["Engineering", 1.0],
    "Senior Engineer"      => ["Engineering", 1.4],
    "Engineering Manager"  => ["Engineering", 1.8],
    "Data Analyst"         => ["Product", 0.9],
    "Product Manager"      => ["Product", 1.5],
    "Designer"             => ["Design", 0.95],
    "HR Manager"           => ["HR", 1.1],
    "Accountant"           => ["Finance", 0.85],
    "Sales Representative" => ["Sales", 0.8]
  }.to_a.freeze
  COUNTRIES        = CountryCatalog::COUNTRIES.to_a.freeze
  EMPLOYMENT_TYPES = (["full_time"] * 8 + %w[part_time contract]).freeze

  def self.with_default_names(**options)
    new(first_names: read_names("first_names.txt"), last_names: read_names("last_names.txt"), **options)
  end

  def self.read_names(file)
    File.readlines(DATA_DIR.join(file), chomp: true).map(&:strip).reject(&:empty?)
  end

  def initialize(first_names:, last_names:, count: 10_000, batch_size: BATCH_SIZE, rng: Random.new(42))
    raise ArgumentError, "name lists must not be empty" if first_names.empty? || last_names.empty?

    @first_names = first_names
    @last_names  = last_names
    @count       = count
    @batch_size  = batch_size
    @rng         = rng
  end

  def call
    now = Time.current
    Employee.transaction do
      Employee.delete_all
      (1..@count).each_slice(@batch_size) do |indexes|
        Employee.insert_all(indexes.map { |i| build_row(i, now) })
      end
    end
    @count
  end

  private

  def build_row(index, now)
    first = @first_names.sample(random: @rng)
    last  = @last_names.sample(random: @rng)
    country, config = COUNTRIES.sample(random: @rng)
    title, (department, multiplier) = ROLES.sample(random: @rng)

    {
      full_name: "#{first} #{last}",
      email: email_for(first, last, index),
      job_title: title,
      department: department,
      country: country,
      currency: config[:currency],
      salary: (@rng.rand(config[:salary_range]) * multiplier).round(-3),
      employment_type: EMPLOYMENT_TYPES.sample(random: @rng),
      hire_date: HIRE_START + @rng.rand(0..3_500),
      created_at: now,
      updated_at: now
    }
  end

  # The row index guarantees uniqueness even when names repeat.
  def email_for(first, last, index)
    "#{first}.#{last}.#{index}@example.com".downcase.gsub(/[^a-z0-9.@]/, "")
  end
end