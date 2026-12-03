class SalaryInsights
  def countries
    Employee.distinct.order(:country).pluck(:country)
  end

  def job_titles(country)
    Employee.where(country: country).distinct.order(:job_title).pluck(:job_title)
  end

  def country_summary(country)
    scope = Employee.where(country: country)
    count, min, max, avg, median = scope.pick(
      Arel.sql("COUNT(*)"),
      Arel.sql("MIN(salary)"),
      Arel.sql("MAX(salary)"),
      Arel.sql("AVG(salary)"),
      Arel.sql("percentile_cont(0.5) WITHIN GROUP (ORDER BY salary)")
    )

    {
      country: country,
      currency: scope.limit(1).pick(:currency),
      count: count,
      min: min&.to_f,
      max: max&.to_f,
      average: avg&.to_f&.round(2),
      median: median&.to_f&.round(2)
    }
  end

  def job_title_average(country:, job_title:)
    scope = Employee.where(country: country, job_title: job_title)
    {
      country: country,
      job_title: job_title,
      count: scope.count,
      average: scope.average(:salary)&.to_f&.round(2)
    }
  end

  def by_job_title(country)
    Employee.where(country: country)
            .group(:job_title)
            .order(Arel.sql("AVG(salary) DESC"))
            .average(:salary)
            .map { |title, avg| { job_title: title, average: avg.to_f.round(2) } }
  end
end