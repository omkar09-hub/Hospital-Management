import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, TextField, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Grid, MenuItem, Chip,
  InputAdornment, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import toast from 'react-hot-toast';
import api from '../services/api';

const emptyForm = {
  firstName: '', lastName: '', dateOfBirth: '', gender: '',
  phone: '', email: '', address: '', bloodGroup: '',
  emergencyContact: '', emergencyPhone: '', medicalHistory: '',
};

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchPatients = () => {
    setLoading(true);
    api.get('/api/patients')
      .then((r) => setPatients(r.data))
      .catch(() => toast.error('Failed to load patients'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPatients(); }, []);

  const filtered = patients.filter((p) =>
    `${p.firstName} ${p.lastName} ${p.phone} ${p.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...p, dateOfBirth: p.dateOfBirth || '' });
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await api.put(`/api/patients/${editing.id}`, form);
        toast.success('Patient updated');
      } else {
        await api.post('/api/patients', form);
        toast.success('Patient added');
      }
      setOpen(false);
      fetchPatients();
    } catch {
      toast.error('Failed to save patient');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try {
      await api.delete(`/api/patients/${id}`);
      toast.success('Patient deleted');
      fetchPatients();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Typography variant="h5" fontWeight={700}>Patients</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
          Add Patient
        </Button>
      </Box>

      <TextField
        placeholder="Search patients..."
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
                  {['#', 'Name', 'DOB', 'Gender', 'Phone', 'Blood Group', 'Actions'].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((p, i) => (
                  <TableRow key={p.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{p.firstName} {p.lastName}</TableCell>
                    <TableCell>{p.dateOfBirth || '—'}</TableCell>
                    <TableCell>
                      <Chip label={p.gender || '—'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{p.phone || '—'}</TableCell>
                    <TableCell>
                      <Chip label={p.bloodGroup || '—'} size="small" color="error" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => openEdit(p)} color="primary"><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(p.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No patients found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editing ? 'Edit Patient' : 'Add Patient'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {[['firstName', 'First Name'], ['lastName', 'Last Name'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address'], ['bloodGroup', 'Blood Group'], ['emergencyContact', 'Emergency Contact'], ['emergencyPhone', 'Emergency Phone']].map(([field, label]) => (
              <Grid item xs={12} sm={6} key={field}>
                <TextField fullWidth label={label} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} size="small" />
              </Grid>
            ))}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} size="small">
                {['MALE', 'FEMALE', 'OTHER'].map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Medical History" value={form.medicalHistory} onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })} multiline rows={3} size="small" />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {editing ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
