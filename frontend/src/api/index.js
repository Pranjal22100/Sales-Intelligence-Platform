import axios from 'axios';

export const fetchDashboardData = async (filters) => {
  const queryParams = `?year=${filters.year}&category=${filters.category}`;
  const [kpiRes, trendRes, prodRes, custRes, segRes, outRes] = await Promise.all([
    axios.get(`/api/sales/kpi${queryParams}`),
    axios.get(`/api/sales/trends${queryParams}`),
    axios.get(`/api/products/performance${queryParams}`),
    axios.get(`/api/customers/top${queryParams}`),
    axios.get(`/api/customers/segments${queryParams}`),
    axios.get(`/api/sales/outliers${queryParams}`)
  ]);

  return {
    kpis: kpiRes.data,
    trends: trendRes.data,
    products: prodRes.data,
    topCustomers: custRes.data,
    segments: segRes.data,
    outliers: outRes.data
  };
};

export const fetchProductList = async (filters, category) => {
  const queryParams = `?year=${filters.year}&category=${category}`;
  const response = await axios.get(`/api/products/list${queryParams}`);
  return response.data;
};