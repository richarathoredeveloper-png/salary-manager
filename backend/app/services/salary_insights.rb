class SalaryInsights
  def countries
    Employee.distinct.order(:country).pluck(:country)
  end

  def job_titles(country)
    Employee.where(country: country).distinct.order(:job_title).pluck(:job_title)
  end

  # Headcount and average pay for every country in one query.
  def overview
    Employee.group(:country).order(:country)
            .pluck(:country, Arel.sql("MIN(currency)"), Arel.sql("COUNT(*)"), Arel.sql("AVG(salary)"))
            .map do |country, currency, count, avg|
      { country: country, currency: currency, count: count, average: avg.to_f.round(2) }
    end
  end

  def country_summary(country)
    scope = Employee.where(country: country)
    count, min, max, avg, median = scope.pick(
      Arel.sql("COUNT(*)"), Arel.sql("MIN(salary)"), Arel.sql("MAX(salary)"),
      Arel.sql("AVG(salary)"), Arel.sql("percentile_cont(0.5) WITHIN GROUP (ORDER BY salary)")
    )

    {
      country: country,
      currency: CountryCatalog.currency_for(country),
      count: count,
      min: min&.to_f,
      max: max&.to_f,
      average: avg&.to_f&.round(2),
      median: median&.to_f&.round(2)
    }
  end

  def job_title_average(country:, job_title:)
    scope = Employee.where(country: country, job_title: job_title)
    { country: country, job_title: job_title, count: scope.count, average: scope.average(:salary)&.to_f&.round(2) }
  end

  # Min / average / max / headcount per title: useful for spotting pay inequity.
  def by_job_title(country)
    grouped_stats(Employee.where(country: country), "job_title", :job_title)
  end

  def by_department(country)
    grouped_stats(Employee.where(country: country), "COALESCE(department, 'Unassigned')", :department)
  end

  # Salary distribution as equal-width bands, computed in SQL with width_bucket.
  def salary_bands(country, buckets: 8)
    scope = Employee.where(country: country)
    min, max = scope.pick(Arel.sql("MIN(salary)"), Arel.sql("MAX(salary)"))
    return [] if min.nil?

    high = max + BigDecimal("0.01")
    step = (high - min) / buckets
    bucket_sql = Employee.sanitize_sql_array(["width_bucket(salary, ?, ?, ?)", min, high, buckets])
    counts = scope.group(Arel.sql(bucket_sql)).count

    (1..buckets).map do |i|
      { from: (min + step * (i - 1)).to_f.round, to: (min + step * i).to_f.round, count: counts.fetch(i, 0) }
    end
  end

  private

  # `expression` is always a constant defined in this class, never user input.
  def grouped_stats(scope, expression, key)
    scope.group(Arel.sql(expression))
         .order(Arel.sql("AVG(salary) DESC"), Arel.sql(expression))
         .pluck(Arel.sql(expression), Arel.sql("COUNT(*)"), Arel.sql("MIN(salary)"),
                Arel.sql("AVG(salary)"), Arel.sql("MAX(salary)"))
         .map do |label, count, min, avg, max|
      { key => label, count: count, min: min.to_f, average: avg.to_f.round(2), max: max.to_f }
    end
  end
end