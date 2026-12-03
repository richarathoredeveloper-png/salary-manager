module Api
  module V1
    class InsightsController < ApplicationController
      def countries
        render json: service.countries
      end

      def job_titles
        render json: service.job_titles(params.require(:country))
      end

      def country_summary
        render json: service.country_summary(params.require(:country))
      end

      def job_title_average
        render json: service.job_title_average(
          country: params.require(:country), job_title: params.require(:job_title)
        )
      end

      def by_job_title
        render json: service.by_job_title(params.require(:country))
      end

      private

      def service
        @service ||= SalaryInsights.new
      end
    end
  end
end