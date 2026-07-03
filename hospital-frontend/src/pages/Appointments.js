import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, TextField, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Grid, MenuItem, Chip,
  InputAdornment, CircularProgress, Select, FormControl, InputLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import TodayIcon from '@mui/icons-material/Today';
import toast from 'react-hot-toast';
import api from '../services/api';

const STATUS_COLORS = {
  SCHEDULED: 'info', CONFIRMED: 'primary', COMPLETED: 'success',
  CANCELLED: 'error', NO_SHOW: 'warning',
};

const emptyForm = {
  patient: { id: '' }, doctor: { id: '' },
  appointmentDate: '', appointmentTime: '', reason: '', notes: '', status: 'SCHEDULED',
};

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/api/appointments'),
      api.get('/api/patients'),
      api.get('/api/doctors'),
    ]).then(([a, p, d]) => {
      setAppointments(a.data);
      setPatients(p.data);
      setDoctors(d.data);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = appointments.filter((a) => {
    const patName = `${a.patient?.firstName || ''} ${a.patient?.lastName || ''}`;
    const docName = `${a.doctor?.firstName || ''} ${a.doctor?.lastName || ''}`;
    return `${patName} ${docName} ${a.appointmentDate}`.toLowerCase().includes(search.toLowerCase());
  });

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (a) => {
    setEditing(a);
    setForm({
      patient: { id: a.patient?.id || '' },
      doctor: { id: a.doctor?.id || '' },
      appointmentDate: a.appointmentDate || '',
      appointmentTime: a.appointmentTime || '',
      reason: a.reason || '',
      notes: a.notes || '',
      status: a.status || 'SCHEDULED',
    });
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await api.put(`/api/appointments/${editing.id}`, form);
        toast.success('Appointment updated');
      } else {
        await api.post('/api/appointments', form);
        toast.success('Appointment booked');
      }
      setOpen(false);
      fetchAll();
    } catch {
      toast.error('Failed to save appointment');
    }
  };

  const handleToday = () => {
    api.get('/api/appointments/today')
      .then((r) => setAppointments(r.data))
      .catch(() => toast.error('Failed to fetch'));
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Typography variant="h5" fontWeight={700}>Appointments</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<TodayIcon />} onClick={handleToday}>Today</Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Book Appointment</Button>
        </Box>
      </Box>

      <TextField
        placeholder="Search appointments..."
        value={search} onChange={(e) => setSearch(e.target.value)}
        size="small" sx={{ mb: 2, width: 320 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
      />

      <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
        <TableContainer>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>
          ) : (
            <Table>
              <TableHead sx={{ bgcolor: '#f5f7fa' }}>
                <TableRow>
                  {['#', 'Patient', 'Doctor', 'Date', 'Time', 'Reason', 'Status', 'Actions'].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((a, i) => (
                  <TableRow key={a.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{a.patient?.firstName} {a.patient?.lastName}</TableCell>
                    <TableCell>Dr. {a.doctor?.firstName} {a.doctor?.lastName}</TableCell>
                    <TableCell>{a.appointmentDate}</TableCell>
                    <TableCell>{a.appointmentTime}</TableCell>
                    <TableCell>{a.reason || '—'}</TableCell>
                    <TableCell>
                      <Chip label={a.status} size="small" color={STATUS_COLORS[a.status] || 'default'} />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => openEdit(a)} color="primary"><EditIcon fontSize="small" /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No appointments found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit Appointment' : 'Book Appointment'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel>Patient</InputLabel>
                <Select
                  value={form.patient.id}
                  label="Patient"
                  onChange={(e) => setForm({ ...form, patient: { id: e.target.value } })}
                >
                  {patients.map((p) => (
                    <MenuItem key={p.id} value={p.id}>{p.firstName} {p.lastName}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel>Doctor</InputLabel>
                <Select
                  value={form.doctor.id}
                  label="Doctor"
                  onChange={(e) => setForm({ ...form, doctor: { id: e.target.value } })}
                >
                  {doctors.map((d) => (
                    <MenuItem key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName} — {d.specialization}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Date" type="date" value={form.appointmentDate}
                onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Time" type="time" value={form.appointmentTime}
                onChange={(e) => setForm({ ...form, appointmentTime: e.target.value })}
                size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth select label="Status" value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })} size="small">
                {['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Reason" value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })} size="small" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Notes" value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                multiline rows={3} size="small" />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{editing ? 'Update' : 'Book'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
