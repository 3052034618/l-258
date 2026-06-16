import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { ReportData } from '@/types';
import { formatCurrency, formatNumber, formatPercentage, formatDate } from './format';

export const generateMonthlyReport = async (
  reportData: ReportData,
  elementId?: string
): Promise<void> => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let currentY = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('连锁超市月度经营报告', pageWidth / 2, currentY, { align: 'center' });
  currentY += 10;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`门店: ${reportData.storeName}`, 20, currentY);
  doc.text(`报告月份: ${reportData.reportMonth}`, 120, currentY);
  currentY += 5;
  doc.text(`生成时间: ${formatDate(reportData.generatedAt)}`, 20, currentY);
  currentY += 15;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('一、经营概览', 20, currentY);
  currentY += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  
  const summaryItems = [
    { label: '总销售额', value: formatCurrency(reportData.summary.totalSales) },
    { label: '总利润', value: formatCurrency(reportData.summary.totalProfit) },
    { label: '利润率', value: formatPercentage(reportData.summary.profitMargin) },
    { label: '订单总数', value: formatNumber(reportData.summary.totalOrders) },
    { label: '客单价', value: formatCurrency(reportData.summary.avgOrderValue) },
    { label: '库存周转天数', value: `${reportData.summary.inventoryTurnoverDays}天` },
    { label: '销售额同比增长', value: formatPercentage(reportData.summary.salesGrowth) },
    { label: '利润同比增长', value: formatPercentage(reportData.summary.profitGrowth) },
  ];

  summaryItems.forEach((item, index) => {
    const x = index % 2 === 0 ? 25 : 110;
    const y = currentY + Math.floor(index / 2) * 8;
    doc.text(`${item.label}: ${item.value}`, x, y);
  });
  currentY += Math.ceil(summaryItems.length / 2) * 8 + 15;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('二、品类销售分析', 20, currentY);
  currentY += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('品类', 25, currentY);
  doc.text('销售额', 80, currentY);
  doc.text('利润', 120, currentY);
  doc.text('利润率', 150, currentY);
  doc.text('同比增长', 180, currentY);
  currentY += 6;

  doc.setFont('helvetica', 'normal');
  reportData.categoryPerformance.forEach((cat, index) => {
    const y = currentY + index * 7;
    doc.text(cat.category, 25, y);
    doc.text(formatCurrency(cat.sales), 80, y);
    doc.text(formatCurrency(cat.profit), 120, y);
    doc.text(formatPercentage(cat.margin), 150, y);
    doc.text(formatPercentage(cat.growth), 180, y);
  });
  currentY += reportData.categoryPerformance.length * 7 + 15;

  if (currentY > pageHeight - 50) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('三、库存指标', 20, currentY);
  currentY += 8;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`库存总价值: ${formatCurrency(reportData.inventoryMetrics.totalStockValue)}`, 25, currentY);
  currentY += 7;
  doc.text(`库存周转天数: ${reportData.inventoryMetrics.turnoverDays}天`, 25, currentY);
  currentY += 7;
  doc.text(`缺货商品数: ${reportData.inventoryMetrics.outOfStockCount}种`, 25, currentY);
  currentY += 7;
  doc.text(`积压商品数: ${reportData.inventoryMetrics.overstockCount}种`, 25, currentY);
  currentY += 15;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('四、员工业绩', 20, currentY);
  currentY += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('姓名', 25, currentY);
  doc.text('岗位', 60, currentY);
  doc.text('交易笔数', 95, currentY);
  doc.text('销售额', 130, currentY);
  doc.text('出勤率', 175, currentY);
  currentY += 6;

  doc.setFont('helvetica', 'normal');
  reportData.employeePerformance.forEach((emp, index) => {
    const y = currentY + index * 7;
    doc.text(emp.employeeName, 25, y);
    doc.text(emp.role === 'cashier' ? '收银员' : '库管员', 60, y);
    doc.text(formatNumber(emp.transactions), 95, y);
    doc.text(formatCurrency(emp.salesAmount), 130, y);
    doc.text(formatPercentage(emp.attendanceRate), 175, y);
  });
  currentY += reportData.employeePerformance.length * 7 + 20;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.text('报告生成时间: ' + new Date().toLocaleString('zh-CN'), pageWidth / 2, pageHeight - 20, { align: 'center' });

  const fileName = `月度经营报告_${reportData.storeName}_${reportData.reportMonth}.pdf`;
  doc.save(fileName);
};

export const exportElementToPdf = async (elementId: string, fileName: string): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });

  const imgData = canvas.toDataURL('image/png');
  const imgWidth = 210;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  const doc = new jsPDF('p', 'mm', 'a4');
  let position = 0;
  let heightLeft = imgHeight;

  while (heightLeft > 0) {
    doc.addImage(imgData, 'PNG', 0, position, imgWidth, Math.min(imgHeight, heightLeft));
    heightLeft -= 297;
    position -= 297;
    if (heightLeft > 0) doc.addPage();
  }

  doc.save(fileName);
};
