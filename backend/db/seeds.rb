dir = Rails.root.join("db/seeds/data")
first_names = File.readlines(dir.join("first_names.txt"), chomp: true).reject(&:empty?)
last_names  = File.readlines(dir.join("last_names.txt"),  chomp: true).reject(&:empty?)

seconds = Benchmark.realtime do
  EmployeeSeeder.new(first_names: first_names, last_names: last_names).call
end
puts "Seeded #{Employee.count} employees in #{seconds.round(2)}s"