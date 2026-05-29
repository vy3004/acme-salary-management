type EmployeeListParams = {
  page: number;
  size: number;
};

export async function listEmployees(params: EmployeeListParams) {
  return {
    data: [],
    meta: {
      page: params.page,
      size: params.size,
      total: 0
    }
  };
}
