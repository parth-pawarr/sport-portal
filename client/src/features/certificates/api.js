import { http } from '../../lib/http.js';

export async function listCertificates(params = {}) {
  return (await http.get('/certificates', { params })).data.certificates;
}

export async function issueCertificate(payload) {
  return (await http.post('/certificates', payload)).data.certificate;
}

export async function downloadCertificatePdf(id, filename) {
  const response = await http.get(`/certificates/${id}/pdf`, {
    responseType: 'blob',
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}
