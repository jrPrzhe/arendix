import React from 'react';
import styled from 'styled-components';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Регистрируем компоненты Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ChartContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  border: 1px solid #e9ecef;
  height: 350px;
  position: relative;
`;

const ChartTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ChartWrapper = styled.div`
  height: 280px;
  position: relative;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6c757d;
  font-size: 14px;
`;

const StatisticsChart = ({ 
  title, 
  icon, 
  data, 
  dateKey = 'date',
  dataKey = 'value',
  color = '#3498db',
  gradientColor = '#85c1e9',
  yAxisLabel = '',
  emptyMessage = 'Нет данных для отображения'
}) => {
  // Обработка данных для графика
  const processData = () => {
    console.log(`📊 StatisticsChart "${title}" received data:`, data);
    
    if (!data || data.length === 0) {
      console.log(`❌ StatisticsChart "${title}": No data or empty array`);
      return null;
    }

    // Сортируем данные по дате (используем dateKey для правильного поля)
    const sortedData = data.sort((a, b) => new Date(a[dateKey]) - new Date(b[dateKey]));
    console.log(`✅ StatisticsChart "${title}" sorted data:`, sortedData);
    
    // Форматируем даты для отображения
    const labels = sortedData.map(item => {
      const date = new Date(item[dateKey]);
      return date.toLocaleDateString('ru-RU', { 
        day: '2-digit', 
        month: '2-digit' 
      });
    });

    // Получаем значения (используем dataKey для правильного поля)
    const values = sortedData.map(item => {
      const value = item[dataKey] || 0;
      console.log(`📈 Chart "${title}" - Date: ${item[dateKey]}, ${dataKey}: ${value}`);
      return value;
    });

    return {
      labels,
      datasets: [
        {
          label: yAxisLabel,
          data: values,
          borderColor: color,
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;

            if (!chartArea) {
              return null;
            }

            // Создаем градиент
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, `${color}20`);
            gradient.addColorStop(1, `${color}05`);
            return gradient;
          },
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: color,
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: color,
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 3,
        },
      ],
    };
  };

  const chartData = processData();

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: color,
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: (context) => {
            const date = data[context[0].dataIndex]?.[dateKey];
            if (date) {
              return new Date(date).toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              });
            }
            return '';
          },
          label: (context) => {
            const value = context.parsed.y;
            return `${yAxisLabel}: ${value.toLocaleString('ru-RU')}`;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          color: '#6c757d',
          font: {
            size: 12,
          },
          maxTicksLimit: 8,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          color: '#6c757d',
          font: {
            size: 12,
          },
          callback: function(value) {
            return value.toLocaleString('ru-RU');
          }
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutCubic',
    },
  };

  return (
    <ChartContainer>
      <ChartTitle>
        {icon && <span>{icon}</span>}
        {title}
      </ChartTitle>
      <ChartWrapper>
        {chartData ? (
          <Line data={chartData} options={options} />
        ) : (
          <EmptyState>
            <div>📊</div>
            <div>{emptyMessage}</div>
          </EmptyState>
        )}
      </ChartWrapper>
    </ChartContainer>
  );
};

export default StatisticsChart;
