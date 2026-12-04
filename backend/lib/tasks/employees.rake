namespace :employees do
  desc "Time the bulk seeder (3 runs) against a naive create! baseline"
  task benchmark: :environment do
    abort "Refusing to run in production" if Rails.env.production?

    runs = Array.new(3) { Benchmark.realtime { EmployeeSeeder.with_default_names.call } }
    puts "Bulk seed, 10,000 rows: #{runs.map { |t| t.round(2) }.join('s, ')}s (best #{runs.min.round(2)}s)"

    sample = 500
    naive = Benchmark.realtime do
      Employee.transaction do
        Employee.delete_all
        sample.times do |i|
          Employee.create!(full_name: "Naive #{i}", email: "naive#{i}@example.com", job_title: "Engineer",
                           country: "India", salary: 100_000, hire_date: Date.new(2020, 1, 1))
        end
      end
    end
    puts "Naive create! x#{sample}: #{naive.round(2)}s (about #{(naive * 10_000 / sample).round(1)}s for 10,000)"

    EmployeeSeeder.with_default_names.call
  end
end