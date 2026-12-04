const toNonNegativeNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};

const FAST_ETHERNET_MAXIMUM = 100_000_000;
const GIGABIT_ETHERNET_MAXIMUM = 1_000_000_000;

export const getPortMaximumRate = (portName) => (
  String(portName || '').trim().toLowerCase().startsWith('fe')
    ? FAST_ETHERNET_MAXIMUM
    : GIGABIT_ETHERNET_MAXIMUM
);

export const calculateLoadPercent = (rate, maximum) => {
  const normalizedMaximum = toNonNegativeNumber(maximum);
  if (!normalizedMaximum) return 0;

  return Math.min(100, (toNonNegativeNumber(rate) / normalizedMaximum) * 100);
};

const getLoadPercent = (loading, rate, maximum) => {
  const reportedLoading = Number(loading);
  return Number.isFinite(reportedLoading) && reportedLoading >= 0
    ? Math.min(100, reportedLoading)
    : calculateLoadPercent(rate, maximum);
};

export const formatBitRate = (rate) => {
  const units = ['бит/с', 'Кбит/с', 'Мбит/с', 'Гбит/с'];
  let value = toNonNegativeNumber(rate);
  let unitIndex = 0;

  while (value >= 1000 && unitIndex < units.length - 1) {
    value /= 1000;
    unitIndex += 1;
  }

  const precision = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${Number(value.toFixed(precision))} ${units[unitIndex]}`;
};

export const normalizePortTraffic = (response) => (
  Array.isArray(response?.ports)
    ? response.ports
      .filter((port) => typeof port?.port === 'string' && port.port)
      .map((port) => {
        const incomingRate = toNonNegativeNumber(port['in-rate']);
        const outgoingRate = toNonNegativeNumber(port['out-rate']);
        const incomingMaximum = toNonNegativeNumber(port['in-max']);
        const outgoingMaximum = toNonNegativeNumber(port['out-max']);

        return {
          id: `${port.switch ?? ''}-${port.port}`,
          name: port.port,
          incomingRate,
          outgoingRate,
          maximumRate: getPortMaximumRate(port.port),
          incomingPercent: getLoadPercent(port['loading-in'], incomingRate, incomingMaximum),
          outgoingPercent: getLoadPercent(port['loading-out'], outgoingRate, outgoingMaximum),
        };
      })
    : []
);
