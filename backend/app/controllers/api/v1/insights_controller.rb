module Api
  module V1
    class InsightsController < ApplicationController
      def countries      = render(json: service.countries)
      def overview       = render(json: service.overview)
      def job_titles     = render(json: service.job_titles(country))
      def country_summary = render(json: service.country_summary(country))
      def by_job_title   = render(json: service.by_job_title(country))
      def by_department  = render(json: service.by_department(country))

      def job_title_average
        render json: service.job_title_average(country: country, job_title: params.require(:job_title))
      end

      def salary_bands
        render json: service.salary_bands(country, buckets: params.fetch(:buckets, 8).to_i.clamp(2, 20))
      end

      private

      def country = params.require(:country)
      def service = @service ||= SalaryInsights.new
    end
  end
end