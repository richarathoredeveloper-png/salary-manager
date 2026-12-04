module CountryCatalog
  COUNTRIES = {
    "United States"  => { currency: "USD", salary_range: 60_000..220_000 },
    "India"          => { currency: "INR", salary_range: 600_000..4_000_000 },
    "United Kingdom" => { currency: "GBP", salary_range: 35_000..140_000 },
    "Germany"        => { currency: "EUR", salary_range: 45_000..150_000 }
  }.freeze

  def self.names = COUNTRIES.keys
  def self.currency_for(country) = COUNTRIES.dig(country, :currency)
  def self.salary_range_for(country) = COUNTRIES.dig(country, :salary_range)
end