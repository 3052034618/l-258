import dayjs from 'dayjs';

export const formatCurrency = (value: number, decimals: number = 2): string => {
  return `¥${value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

export const formatNumber = (value: number, decimals: number = 0): string => {
  return value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

export const formatDate = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD');
};

export const formatTime = (date: string | Date): string => {
  return dayjs(date).format('HH:mm:ss');
};

export const formatPhone = (phone: string): string => {
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
};

export const formatShift = (shift: string): string => {
  const shiftMap: Record<string, string> = {
    morning: '早班 7:00-15:00',
    afternoon: '中班 12:00-20:00',
    evening: '晚班 15:00-23:00',
  };
  return shiftMap[shift] || shift;
};

export const formatShiftShort = (shift: string): string => {
  const shiftMap: Record<string, string> = {
    morning: '早班',
    afternoon: '中班',
    evening: '晚班',
  };
  return shiftMap[shift] || shift;
};

export const formatPaymentMethod = (method: string): string => {
  const methodMap: Record<string, string> = {
    cash: '现金',
    wechat: '微信支付',
    alipay: '支付宝',
    points: '积分支付',
    card: '银行卡',
  };
  return methodMap[method] || method;
};

export const formatMemberLevel = (level: string): string => {
  const levelMap: Record<string, string> = {
    normal: '普通会员',
    silver: '银卡会员',
    gold: '金卡会员',
    diamond: '钻石会员',
  };
  return levelMap[level] || level;
};

export const getMemberDiscount = (level: string): number => {
  const discountMap: Record<string, number> = {
    normal: 1,
    silver: 0.95,
    gold: 0.9,
    diamond: 0.85,
  };
  return discountMap[level] || 1;
};

export const getRelativeTime = (date: string | Date): string => {
  const now = dayjs();
  const target = dayjs(date);
  const diffMinutes = now.diff(target, 'minute');
  
  if (diffMinutes < 1) return '刚刚';
  if (diffMinutes < 60) return `${diffMinutes}分钟前`;
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}小时前`;
  if (diffMinutes < 43200) return `${Math.floor(diffMinutes / 1440)}天前`;
  return formatDate(date);
};

export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    active: 'bg-success-100 text-success-700',
    approved: 'bg-success-100 text-success-700',
    completed: 'bg-success-100 text-success-700',
    delivered: 'bg-success-100 text-success-700',
    'warehouse-confirmed': 'bg-blue-100 text-blue-700',
    shipping: 'bg-blue-100 text-blue-700',
    'adjust-requested': 'bg-orange-100 text-orange-700',
    upcoming: 'bg-blue-100 text-blue-700',
    rejected: 'bg-danger-100 text-danger-700',
    cancelled: 'bg-gray-100 text-gray-600',
    ended: 'bg-gray-100 text-gray-600',
    draft: 'bg-gray-100 text-gray-600',
    refunded: 'bg-danger-100 text-danger-700',
    'on-duty': 'bg-success-100 text-success-700',
    busy: 'bg-warning-100 text-warning-700',
    idle: 'bg-blue-100 text-blue-700',
    'off-duty': 'bg-gray-100 text-gray-600',
    absent: 'bg-danger-100 text-danger-700',
    scheduled: 'bg-blue-100 text-blue-700',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-600';
};

export const getStatusText = (status: string): string => {
  const textMap: Record<string, string> = {
    pending: '待审批',
    active: '进行中',
    approved: '已批准',
    completed: '已完成',
    delivered: '已送达',
    'warehouse-confirmed': '库房已确认',
    shipping: '配送中',
    'adjust-requested': '申请调整',
    upcoming: '即将开始',
    rejected: '已驳回',
    cancelled: '已取消',
    ended: '已结束',
    draft: '草稿',
    refunded: '已退款',
    'on-duty': '在岗',
    busy: '忙碌',
    idle: '空闲',
    'off-duty': '未在岗',
    absent: '缺勤',
    scheduled: '已排班',
  };
  return textMap[status] || status;
};
