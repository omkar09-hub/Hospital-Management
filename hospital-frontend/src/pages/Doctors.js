import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, Grid, Typography, TextField, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Chip,
  Avatar, InputAdornment, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import toast from 'react-hot-toast';
import api from '../services/api';

const emptyForm = {
  firstName: '', lastName: '', specialization: '', qualification: '',
  phone: '', email: '', experienceYears: '', consultationFee: '',
  availableDays: '', availableTimeFrom: '', availableTimeTo: '', active: true,
};

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchDoctors = () => {
    setLoading(true);
    api.get('/api/doctors')
      .then((r) => setDoctors(r.data))
      .catch(() => toast.error('Failed to load doctors'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDoctors(); }, []);

  const filtered = doctors.filter((d) =>
    `${d.firstName} ${d.lastName} ${d.specialization}`.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (d) => { setEditing(d); setForm({ ...d }); setOpen(true); };

  const handleSave = async () => {
    try {
      if (editing) {
        await api.put(`/api/doctors/${editing.id}`, form);
        toast.success('Doctor updated');
      } else {
        await api.post('/api/doctors', form);
        toast.success('Doctor added');
      }
      setOpen(false);
      fetchDoctors();
    } catch {
      toast.error('Failed to save doctor');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    try {
      await api.delete(`/api/doctors/${id}`);
      toast.success('Doctor deleted');
      fetchDoctors();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Typography variant="h5" fontWeight={700}>Doctors</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Doctor</Button>
      </Box>

      <TextField
        placeholder="Search doctors..."
        value={search} onChange={(e) => setSearch(e.target.value)}
        size="small" sx={{ mb: 3, width: 320 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
      />

      {loading ? (
        <Box sx={{ textAlign: 'center', mt: 4 }}><CircularProgress /></Box>
      ) : (
        <Grid container spacing={3}>
          {filtered.map((d) => (
            <Grid item xs={12} sm={6} md={4} key={d.id}>
              <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: '#1976d2', mr: 2, width: 48, height: 48 }}>
                    <LocalHospitalIcon />
                  </Avatar>
                  <Box>
                    <Typography fontWeight={600}>Dr. {d.firstName} {d.lastName}</Typography>
                    <Chip label={d.specialization} size="small" color="primary" variant="outlined" />
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">📞 {d.phone || '—'}</Typography>
                <Typography variant="body2" color="text.secondary">🎓 {d.qualification || '—'}</Typography>
                <Typography variant="body2" color="text.secondary">💼 {d.experienceYears ? `${d.experienceYears} years` : '—'}</Typography>
                <Typography variant="body2" color="text.secondary">💰 ₹{d.consultationFee || '—'}</Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                  <Chip label={d.active ? 'Active' : 'Inactive'} size="small" color={d.active ? 'success' : 'default'} />
                  <Box>
                    <IconButton size="small" onClick={() => openEdit(d)} color="primary"><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={() => handleDelete(d.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
          {filtered.length === 0 && (
            <Grid item xs={12}>
              <Typography align="center" color="text.secondary" sx={{ py: 4 }}>No doctors found</Typography>
            </Grid>
          )}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editing ? 'Edit Doctor' : 'Add Doctor'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['specialization', 'Specialization'], ['qualification', 'Qualification'], ['phone', 'Phone'], ['email', 'Email'], ['experienceYears', 'Experience (Years)'], ['consultationFee', 'Consultation Fee (₹)'], ['availableDays', 'Available Days'], ['availableTimeFrom', 'Available From'], ['availableTimeTo', 'Available To']].map(([field, label]) => (
              <Grid item xs={12} sm={6} key={field}>
                <TextField fullWidth label={label} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} size="small" />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{editing ? 'Update' : 'Add'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
