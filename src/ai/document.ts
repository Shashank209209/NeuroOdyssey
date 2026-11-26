export const fictionalReport = {
  company: 'Aster Transit (fictional)',
  body: 'Aster Transit delivered 384 prototypes this quarter. The pilot team has 24 staff. The previous quarter recorded 312 deliveries. The confirmed delivery code is NOVA-482.',
};

export function extractDeliveryTotal(text: string) {
  const match = /delivered\s+(\d[\d,]*)\s+prototypes\b/i.exec(text);
  return match ? Number(match[1].replaceAll(',', '')) : null;
}
