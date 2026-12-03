class Employee < ApplicationRecord
	EMPLOYMENT_TYPES = %w[full_time part_time contract].freeze

  validates :full_name, :job_title, :country, :hire_date, presence: true
  validates :salary, numericality: { greater_than: 0 }
  validates :email, presence: true, uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :employment_type, inclusion: { in: EMPLOYMENT_TYPES }

  scope :search, ->(q) { where("full_name ILIKE ?", "%#{sanitize_sql_like(q)}%") if q.present? }
  scope :in_country, ->(c) { where(country: c) if c.present? }
  scope :with_title, ->(t) { where(job_title: t) if t.present? }
end
