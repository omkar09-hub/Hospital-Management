import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, TextField, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Grid, MenuItem,
  InputAdornment, CircularProgress, Divider, FormControl,
  InputLabel, Select,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import toast from 'react-hot-toast';
import api from '../services/api';

const emptyForm = {
  patient: { id: '' }, doctor: { id: '' }, appointment: { id: '' },
  prescriptionDate: new Date().toISOString().split('T')[0],
  diagnosis: '', notes: '',
  items: [{ medicineName: '', dosage: '', frequency: '', duration: '', instructions: '' }],
};

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/api/prescriptions'),
      api.get('/api/patients'),
      api.get('/api/doctors'),
    ]).then(([pr, pa, d]) => {
      setPrescriptions(pr.data);
      setPatients(pa.data);
      setDoctors(d.data);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = prescriptions.filter((p) => {
    const name = `${p.patient?.firstName || ''} ${p.patient?.lastName || ''}`;
    const doc = `${p.doctor?.firstName || ''} ${p.doctor?.lastName || ''}`;
    return `${name} ${doc} ${p.diagnosis || ''}`.toLowerCase().includes(search.toLowerCase());
  });

  const addItem = () => setForm({
    ...form,
    items: [...form.items, { medicineName: '', dosage: '', frequency: '', duration: '', instructions: '' }],
  });

  const updateItem = (idx, field, val) => {
    const items = [...form.items];
    items[idx] = { ...items[idx], [field]: val };
    setForm({ ...form, items });
  };

  const removeItem = (idx) => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });

  const handleSave = async () => {
    try {
      await api.post('/api/prescriptions', form);
      toast.success('Prescription created');
      setOpen(false);
      fetchAll();
    } catch {
      toast.error('Failed to save prescription');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this prescription?')) return;
    try {
      await api.delete(`/api/prescriptions/${id}`);
      toast.success('Deleted');
      fetchAll();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Typography variant="h5" fontWeight={700}>Prescriptions</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setForm(emptyForm); setOpen(true); }}>
          New Prescription
        </Button>
      </Box>

      <TextField
        placeholder="Search prescriptions..."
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
                  {['#', 'Patient', 'Doctor', 'Date', 'Diagnosis', 'Medicines', 'Actions'].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((p, i) => (
                  <TableRow key={p.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{p.patient?.firstName} {p.patient?.lastName}</TableCell>
                    <TableCell>Dr. {p.doctor?.firstName} {p.doctor?.lastName}</TableCell>
                    <TableCell>{p.prescriptionDate}</TableCell>
                    <TableCell>{p.diagnosis || '—'}</TableCell>
                    <TableCell>{p.items?.length || 0} item(s)</TableCell>
                    <TableCell>
                      <IconButton size="small" color="primary" onClick={() => { setSelected(p); setViewOpen(true); }}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(p.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No prescriptions found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Card>

      {/* Add Prescription Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>New Prescription</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Patient</InputLabel>
                <Select value={form.patient.id} label="Patient" onChange={(e) => setForm({ ...form, patient: { id: e.target.value } })}>
                  {patients.map((p) => <MenuItem key={p.id} value={p.id}>{p.firstName} {p.lastName}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Doctor</InputLabel>
                <Select value={form.doctor.id} label="Doctor" onChange={(e) => setForm({ ...form, doctor: { id: e.target.value } })}>
                  {doctors.map((d) => <MenuItem key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Date" type="date" value={form.prescriptionDate}
                onChange={(e) => setForm({ ...form, prescriptionDate: e.target.value })}
                size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Diagnosis" value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} size="small" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Notes" value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} multiline rows={2} size="small" />
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography fontWeight={600}>Medicines</Typography>
            <Button size="small" startIcon={<AddIcon />} onClick={addItem}>Add Medicine</Button>
          </Box>
          {form.items.map((item, idx) => (
            <Grid container spacing={1} key={idx} sx={{ mb: 1 }}>
              {[['medicineName', 'Medicine'], ['dosage', 'Dosage'], ['frequency', 'Frequency'], ['duration', 'Duration'], ['instructions', 'Instructions']].map(([field, label]) => (
                <Grid item xs={12} sm={field === 'instructions' ? 6 : 2} key={field}>
                  <TextField fullWidth label={label} value={item[field]}
                    onChange={(e) => updateItem(idx, field, e.target.value)} size="small" />
                </Grid>
              ))}
              <Grid item xs={12} sm={1} sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton color="error" size="small" onClick={() => removeItem(idx)} disabled={form.items.length === 1}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Grid>
            </Grid>
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Prescription Details</DialogTitle>
        <DialogContent>
          {selected && (
            <Box>
              <Typography><b>Patient:</b> {selected.patient?.firstName} {selected.patient?.lastName}</Typography>
              <Typography><b>Doctor:</b> Dr. {selected.doctor?.firstName} {selected.doctor?.lastName}</Typography>
              <Typography><b>Date:</b> {selected.prescriptionDate}</Typography>
              <Typography><b>Diagnosis:</b> {selected.diagnosis}</Typography>
              {selected.notes && <Typography><b>Notes:</b> {selected.notes}</Typography>}
              <Divider sx={{ my: 2 }} />
              <Typography fontWeight={600} mb={1}>Medicines:</Typography>
              {selected.items?.map((item, i) => (
                <Box key={i} sx={{ mb: 1, p: 1.5, bgcolor: '#f5f7fa', borderRadius: 2 }}>
                  <Typography fontWeight={500}>{i + 1}. {item.medicineName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Dosage: {item.dosage} | Frequency: {item.frequency} | Duration: {item.duration}
                  </Typography>
                  {item.instructions && <Typography variant="body2" color="text.secondary">Instructions: {item.instructions}</Typography>}
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
