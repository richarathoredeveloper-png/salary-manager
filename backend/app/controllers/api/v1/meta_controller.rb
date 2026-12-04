module Api
  module V1
    class MetaController < ApplicationController
      def show
        render json: {
          countries: CountryCatalog.names,
          employment_types: Employee::EMPLOYMENT_TYPES,
          job_titles: Employee.distinct.order(:job_title).pluck(:job_title),
          departments: Employee.where.not(department: nil).distinct.order(:department).pluck(:department)
        }
      end
    end
  end
end
