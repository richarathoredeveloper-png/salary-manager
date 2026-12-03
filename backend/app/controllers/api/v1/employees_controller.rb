module Api
  module V1
    class EmployeesController < ApplicationController
      before_action :set_employee, only: %i[show update destroy]

      def index
        scope = Employee.search(params[:search])
                        .in_country(params[:country])
                        .with_title(params[:job_title])
                        .order(:id)

        page     = [params.fetch(:page, 1).to_i, 1].max
        per_page = params.fetch(:per_page, 25).to_i.clamp(1, 100)

        render json: {
          data: scope.offset((page - 1) * per_page).limit(per_page),
          meta: { page: page, per_page: per_page, total: scope.count }
        }
      end

      def show
        render json: @employee
      end

      def create
        employee = Employee.new(employee_params)
        if employee.save
          render json: employee, status: :created
        else
          render json: { errors: employee.errors }, status: :unprocessable_entity
        end
      end

      def update
        if @employee.update(employee_params)
          render json: @employee
        else
          render json: { errors: @employee.errors }, status: :unprocessable_entity
        end
      end

      def destroy
        @employee.destroy
        head :no_content
      end

      private

      def set_employee
        @employee = Employee.find(params[:id])
      end

      def employee_params
        params.require(:employee).permit(
          :full_name, :job_title, :country, :salary, :currency,
          :department, :email, :employment_type, :hire_date
        )
      end
    end
  end
end