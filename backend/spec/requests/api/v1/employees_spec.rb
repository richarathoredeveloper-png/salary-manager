require "rails_helper"

RSpec.describe "Employees API" do
  let(:valid) do
    { employee: attributes_for(:employee) }
  end

  it "creates an employee" do
    post "/api/v1/employees", params: valid, as: :json
    expect(response).to have_http_status(:created)
  end

  it "returns 422 with errors when invalid" do
    post "/api/v1/employees", params: { employee: { full_name: "" } }, as: :json
    expect(response).to have_http_status(:unprocessable_entity)
    expect(response.parsed_body["errors"]).to include("full_name")
  end

  it "paginates" do
    create_list(:employee, 3)
    get "/api/v1/employees", params: { per_page: 2 }
    body = response.parsed_body
    expect(body["data"].size).to eq(2)
    expect(body["meta"]["total"]).to eq(3)
  end

  it "deletes" do
    e = create(:employee)
    delete "/api/v1/employees/#{e.id}"
    expect(response).to have_http_status(:no_content)
  end
end