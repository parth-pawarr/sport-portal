import { http } from '../../lib/http.js';

export async function downloadReport(type, format) {
  const response = await http.get(`/reports/${type}`, {
    params: { format },
    responseType: 'blob',
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${type}-report.${format}`;
  link.click();
  URL.revokeObjectURL(url);
}
