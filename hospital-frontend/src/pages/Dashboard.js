import React, { useEffect, useState } from 'react';
import {
  Grid, Card, CardContent, Typography, Box,
  CircularProgress, Avatar,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import api from '../services/api';

function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, color: '#1a1a2e' }}>
              {value ?? <CircularProgress size={24} />}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
            )}
          </Box>
          <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Welcome back 👋
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            icon={<PeopleIcon />}
            color="#1976d2"
            subtitle="Registered patients"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Active Doctors"
            value={stats.totalDoctors}
            icon={<LocalHospitalIcon />}
            color="#388e3c"
            subtitle="Available doctors"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Today's Appointments"
            value={stats.todayAppointments}
            icon={<CalendarTodayIcon />}
            color="#f57c00"
            subtitle={new Date().toDateString()}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Pending Appointments"
            value={stats.pendingAppointments}
            icon={<PendingActionsIcon />}
            color="#7b1fa2"
            subtitle="Scheduled or confirmed"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Pending Bills"
            value={stats.pendingBills}
            icon={<ReceiptIcon />}
            color="#c62828"
            subtitle="Awaiting payment"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Monthly Revenue"
            value={stats.monthlyRevenue != null ? `₹${Number(stats.monthlyRevenue).toLocaleString()}` : '₹0'}
            icon={<AttachMoneyIcon />}
            color="#00838f"
            subtitle="This month (paid)"
          />
        </Grid>
      </Grid>
    </Box>
  );
}
