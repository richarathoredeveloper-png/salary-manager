class Employee < ApplicationRecord
  EMPLOYMENT_TYPES = %w[full_time part_time contract].freeze
  MAX_SALARY = 10**10 # column is decimal(12,2)

  before_validation :normalize_text
  before_validation :assign_currency

  validates :full_name, :job_title, :hire_date, presence: true
  validates :country, inclusion: { in: ->(_) { CountryCatalog.names }, message: "is not a supported country" }
  validates :salary, numericality: { greater_than: 0, less_than: MAX_SALARY }
  validates :email, presence: true, uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :employment_type, inclusion: { in: EMPLOYMENT_TYPES }
  validate  :hire_date_not_in_future

  scope :search,    ->(q) { where("full_name ILIKE ?", "%#{sanitize_sql_like(q)}%") if q.present? }
  scope :in_country, ->(c) { where(country: c) if c.present? }
  scope :with_title, ->(t) { where(job_title: t) if t.present? }

  private

  def normalize_text
    self.full_name  = full_name&.squish
    self.job_title  = job_title&.squish
    self.department = department&.squish.presence
    self.email      = email&.strip&.downcase
  end

  def assign_currency
    self.currency = CountryCatalog.currency_for(country) if country.present?
  end

  def hire_date_not_in_future
    errors.add(:hire_date, "cannot be in the future") if hire_date&.future?
  end
end