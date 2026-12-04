require "rails_helper"

RSpec.describe "Employees API" do
  let(:valid_params) { { employee: attributes_for(:employee) } }

  describe "GET /api/v1/employees" do
    it "paginates and reports totals" do
      create_list(:employee, 3)
      get "/api/v1/employees", params: { per_page: 2 }
      expect(response.parsed_body["data"].size).to eq(2)
      expect(response.parsed_body["meta"]).to include("total" => 3, "per_page" => 2, "page" => 1)
    end

    it "clamps per_page to 100" do
      create(:employee)
      get "/api/v1/employees", params: { per_page: 5000 }
      expect(response.parsed_body["meta"]["per_page"]).to eq(100)
    end

    it "treats an invalid page as page 1" do
      create(:employee)
      get "/api/v1/employees", params: { page: -4 }
      expect(response.parsed_body["meta"]["page"]).to eq(1)
    end

    it "searches by name" do
      create(:employee, full_name: "Asha Rao")
      create(:employee, full_name: "Bob Lee")
      get "/api/v1/employees", params: { search: "asha" }
      expect(response.parsed_body["data"].map { |e| e["full_name"] }).to eq(["Asha Rao"])
    end

    it "filters by country and job title" do
      create(:employee, country: "Germany", job_title: "Designer")
      create(:employee, country: "India",   job_title: "Designer")
      get "/api/v1/employees", params: { country: "Germany", job_title: "Designer" }
      expect(response.parsed_body["data"].map { |e| e["country"] }).to eq(["Germany"])
    end
  end

  describe "GET /api/v1/employees/:id" do
    it "returns the employee" do
      employee = create(:employee)
      get "/api/v1/employees/#{employee.id}"
      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["id"]).to eq(employee.id)
    end

    it "returns 404 with the error shape when missing" do
      get "/api/v1/employees/0"
      expect(response).to have_http_status(:not_found)
      expect(response.parsed_body["errors"]).to have_key("base")
    end
  end

  describe "POST /api/v1/employees" do
    it "creates an employee" do
      expect { post "/api/v1/employees", params: valid_params, as: :json }.to change(Employee, :count).by(1)
      expect(response).to have_http_status(:created)
    end

    it "derives currency from country, ignoring the client's value" do
      post "/api/v1/employees", params: { employee: attributes_for(:employee, country: "Germany", currency: "INR") }, as: :json
      expect(Employee.last.currency).to eq("EUR")
    end

    it "returns 422 with field errors when invalid" do
      post "/api/v1/employees", params: { employee: { full_name: "" } }, as: :json
      expect(response).to have_http_status(:unprocessable_entity)
      expect(response.parsed_body["errors"]).to include("full_name")
    end

    it "returns 422 for a duplicate email" do
      create(:employee, email: "dup@example.com")
      post "/api/v1/employees", params: { employee: attributes_for(:employee, email: "dup@example.com") }, as: :json
      expect(response.parsed_body["errors"]).to include("email")
    end

    it "returns 400 when the employee key is missing" do
      post "/api/v1/employees", params: {}, as: :json
      expect(response).to have_http_status(:bad_request)
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    let(:employee) { create(:employee, salary: 100_000) }

    it "updates the employee" do
      patch "/api/v1/employees/#{employee.id}", params: { employee: { salary: 150_000 } }, as: :json
      expect(response).to have_http_status(:ok)
      expect(employee.reload.salary).to eq(150_000)
    end

    it "returns 422 for invalid data and leaves the record unchanged" do
      patch "/api/v1/employees/#{employee.id}", params: { employee: { salary: -1 } }, as: :json
      expect(response).to have_http_status(:unprocessable_entity)
      expect(employee.reload.salary).to eq(100_000)
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    it "deletes the employee" do
      employee = create(:employee)
      expect { delete "/api/v1/employees/#{employee.id}" }.to change(Employee, :count).by(-1)
      expect(response).to have_http_status(:no_content)
    end

    it "returns 404 when missing" do
      delete "/api/v1/employees/0"
      expect(response).to have_http_status(:not_found)
    end
  end
end