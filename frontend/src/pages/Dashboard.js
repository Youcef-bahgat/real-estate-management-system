import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip
} from '@mui/material';
import {
  Apartment as PropertyIcon,
  MeetingRoom as UnitIcon,
  People as TenantIcon,
  Payment as PaymentIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useQuery } from 'react-query';
import { getDashboardStats } from '../services/api';

const Dashboard = () => {
  const { data: stats, isLoading } = useQuery('dashboardStats', getDashboardStats);

  const statCards = [
    {
      title: 'إجمالي العقارات',
      value: stats?.totalProperties || 0,
      icon: <PropertyIcon sx={{ fontSize: 40, color: 'white' }} />,
      color: '#1976d2'
    },
    {
      title: 'إجمالي الوحدات',
      value: stats?.totalUnits || 0,
      icon: <UnitIcon sx={{ fontSize: 40, color: 'white' }} />,
      color: '#2e7d32'
    },
    {
      title: 'الوحدات المؤجرة',
      value: stats?.rentedUnits || 0,
      icon: <TenantIcon sx={{ fontSize: 40, color: 'white' }} />,
      color: '#ed6c02'
    },
    {
      title: 'التحصيل الشهري',
      value: `${stats?.monthlyRevenue?.toLocaleString() || 0} ر.س`,
      icon: <PaymentIcon sx={{ fontSize: 40, color: 'white' }} />,
      color: '#9c27b0'
    }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  if (isLoading) {
    return <LinearProgress />;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 'bold' }}>
        لوحة التحكم
      </Typography>

      {/* Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ 
              backgroundColor: card.color,
              color: 'white',
              transition: 'transform 0.3s',
              '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: 3
              }
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      {card.title}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {card.value}
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    backgroundColor: 'rgba(255,255,255,0.2)', 
                    borderRadius: '50%', 
                    p: 1 
                  }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Revenue Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              الإيرادات الشهرية
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats?.monthlyData || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#1976d2" name="الإيرادات" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Unit Status Chart */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              حالة الوحدات
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'مؤجرة', value: stats?.rentedUnits || 0 },
                    { name: 'متاحة', value: stats?.availableUnits || 0 },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats?.rentedUnits && stats?.availableUnits && 
                    [stats.rentedUnits, stats.availableUnits].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))
                  }
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Late Tenants */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <WarningIcon color="error" sx={{ ml: 1 }} />
              <Typography variant="h6">
                المستأجرين المتأخرين
              </Typography>
            </Box>
            <List>
              {stats?.lateTenants?.map((tenant) => (
                <ListItem key={tenant.id} divider>
                  <ListItemAvatar>
                    <Avatar>
                      <TenantIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={tenant.full_name}
                    secondary={`الوحدة: ${tenant.unit?.unit_number} | الهاتف: ${tenant.phone}`}
                  />
                  <Chip 
                    label="متأخر" 
                    color="error" 
                    size="small" 
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;