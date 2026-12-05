const toNonNegativeNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};

const FAST_ETHERNET_MAXIMUM = 100_000_000;
const GIGABIT_ETHERNET_MAXIMUM = 1_000_000_000;
const PORT_RATE_TIERS = [10_000_000, FAST_ETHERNET_MAXIMUM, GIGABIT_ETHERNET_MAXIMUM];

export const getPortMaximumRate = (portName) => (
  String(portName || '').trim().toLowerCase().startsWith('fe')
    ? FAST_ETHERNET_MAXIMUM
    : GIGABIT_ETHERNET_MAXIMUM
);

const getMaximumRateEstimate = (rate, loading) => {
  const normalizedRate = toNonNegativeNumber(rate);
  const normalizedLoading = Number(loading);
  return normalizedRate && Number.isFinite(normalizedLoading) && normalizedLoading > 0
    ? (normalizedRate * 100) / normalizedLoading
    : 0;
};

const getClosestRateTier = (maximumRate) => PORT_RATE_TIERS.reduce((closestTier, tier) => (
  Math.abs(Math.log(maximumRate / tier)) < Math.abs(Math.log(maximumRate / closestTier))
    ? tier
    : closestTier
), PORT_RATE_TIERS[0]);

export const getEstimatedPortMaximumRate = (portName, incomingRate, incomingLoading, outgoingRate, outgoingLoading) => {
  const estimates = [
    getMaximumRateEstimate(incomingRate, incomingLoading),
    getMaximumRateEstimate(outgoingRate, outgoingLoading),
  ].filter(Boolean);

  if (!estimates.length) return getPortMaximumRate(portName);

  const averageEstimate = estimates.reduce((total, estimate) => total + estimate, 0) / estimates.length;
  return getClosestRateTier(averageEstimate);
};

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
          switch: port.switch ?? 0,
          incomingRate,
          outgoingRate,
          maximumRate: getEstimatedPortMaximumRate(
            port.port,
            incomingRate,
            port['loading-in'],
            outgoingRate,
            port['loading-out'],
          ),
          incomingPercent: getLoadPercent(port['loading-in'], incomingRate, incomingMaximum),
          outgoingPercent: getLoadPercent(port['loading-out'], outgoingRate, outgoingMaximum),
        };
      })
    : []
);
