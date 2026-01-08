import moment from "moment";

export const valEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};

export const getInitials = (name) => {
    if (!name) return "";

    const words = name.split(" ");
    let initials = "";

    for (let i = 0; i < Math.min(words.length, 2); i++) {
        initials += words[i][0];
    }

    return initials.toUpperCase();
};

export const prepareVisaBarChartData = (data = []) => {
    const groupMap = {};
    data.forEach(item => {
      const month = moment(item.createdAt).format('MMM YYYY');
      const type = item.visaType;
      if (!groupMap[month]) groupMap[month] = { month, PVV: 0, SAWP: 0, LPA: 0 };
      if (type && groupMap[month][type] !== undefined) {
        groupMap[month][type] += 1;
      }
    });
    return Object.values(groupMap);
  };

// Prepare per-visa-type status distribution data
// Returns: [{ visaType: 'PVV', data: [{ status: 'Not Started', count: n }, ...] }, ...]
export const prepareVisaTypeStatusData = (visas = []) => {
  const VISA_TYPES = ["PVV", "SAWP", "LPA"];
  const STATUSES = ["Not Started", "Pending", "Approved", "Rejected"];
  const counts = {};
  VISA_TYPES.forEach(vt => {
    counts[vt] = {};
    STATUSES.forEach(st => { counts[vt][st] = 0; });
  });

  visas.forEach(v => {
    if (counts[v.visaType] && typeof counts[v.visaType][v.requestStatus] === 'number') {
      counts[v.visaType][v.requestStatus] += 1;
    }
  });

  return VISA_TYPES.map(vt => ({
    visaType: vt,
    data: STATUSES.map(st => ({ status: st, count: counts[vt][st] }))
  }));
};