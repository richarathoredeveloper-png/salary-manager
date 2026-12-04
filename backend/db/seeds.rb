if Rails.env.production? && ENV["FORCE_SEED"] != "1"
  abort "Seeding replaces ALL employees. Re-run with FORCE_SEED=1 to confirm."
end

seconds = Benchmark.realtime { EmployeeSeeder.with_default_names.call }
puts "Seeded #{Employee.count} employees in #{seconds.round(2)}s"