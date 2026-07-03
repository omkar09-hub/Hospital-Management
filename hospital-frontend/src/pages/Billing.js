import React, { useEffect, useState } from 'react';
import {
  Box, Button, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, TextField, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Grid, MenuItem, Chip,
  InputAdornment, CircularProgress, Divider, FormControl,
  InputLabel, Select,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PaymentIcon from '@mui/icons-material/Payment';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import toast from 'react-hot-toast';
import api from '../services/api';

const STATUS_COLORS = { PENDING: 'warning', PARTIAL: 'info', PAID: 'success', CANCELLED: 'error' };

const emptyForm = {
  patient: { id: '' },
  billDate: new Date().toISOString().split('T')[0],
  totalAmount: '', discountAmount: '0', netAmount: '',
  paymentStatus: 'PENDING', paymentMethod: '', notes: '',
  items: [{ description: '', quantity: 1, unitPrice: '', totalPrice: '', itemType: 'CONSULTATION' }],
};

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('CASH');

  const fetchAll = () => {
    setLoading(true);
    Promise.all([api.get('/api/bills'), api.get('/api/patients')])
      .then(([b, p]) => { setBills(b.data); setPatients(p.data); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = bills.filter((b) => {
    const name = `${b.patient?.firstName || ''} ${b.patient?.lastName || ''}`;
    return `${name} ${b.paymentStatus}`.toLowerCase().includes(search.toLowerCase());
  });

  const addItem = () => setForm({
    ...form,
    items: [...form.items, { description: '', quantity: 1, unitPrice: '', totalPrice: '', itemType: 'CONSULTATION' }],
  });

  const updateItem = (idx, field, val) => {
    const items = [...form.items];
    items[idx] = { ...items[idx], [field]: val };
    if (field === 'unitPrice' || field === 'quantity') {
      const qty = Number(field === 'quantity' ? val : items[idx].quantity) || 0;
      const price = Number(field === 'unitPrice' ? val : items[idx].unitPrice) || 0;
      items[idx].totalPrice = (qty * price).toFixed(2);
    }
    const total = items.reduce((sum, i) => sum + Number(i.totalPrice || 0), 0);
    const discount = Number(form.discountAmount) || 0;
    setForm({ ...form, items, totalAmount: total.toFixed(2), netAmount: (total - discount).toFixed(2) });
  };

  const handleSave = async () => {
    try {
      await api.post('/api/bills', form);
      toast.success('Bill created');
      setOpen(false);
      fetchAll();
    } catch {
      toast.error('Failed to create bill');
    }
  };

  const handlePayment = async () => {
    try {
      await api.patch(`/api/bills/${selected.id}/payment?amount=${payAmount}&method=${payMethod}`);
      toast.success('Payment recorded');
      setPayOpen(false);
      fetchAll();
    } catch {
      toast.error('Payment failed');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Typography variant="h5" fontWeight={700}>Billing</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setForm(emptyForm); setOpen(true); }}>
          New Bill
        </Button>
      </Box>

      <TextField
        placeholder="Search bills..."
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
                  {['#', 'Patient', 'Date', 'Total', 'Paid', 'Status', 'Actions'].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 600 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((b, i) => (
                  <TableRow key={b.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{b.patient?.firstName} {b.patient?.lastName}</TableCell>
                    <TableCell>{b.billDate}</TableCell>
                    <TableCell>₹{Number(b.netAmount).toLocaleString()}</TableCell>
                    <TableCell>₹{Number(b.paidAmount).toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip label={b.paymentStatus} size="small" color={STATUS_COLORS[b.paymentStatus] || 'default'} />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small" color="primary" onClick={() => { setSelected(b); setViewOpen(true); }}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      {b.paymentStatus !== 'PAID' && (
                        <IconButton size="small" color="success" onClick={() => { setSelected(b); setPayOpen(true); }}>
                          <PaymentIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No bills found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Card>

      {/* New Bill Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>New Bill</DialogTitle>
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
              <TextField fullWidth label="Bill Date" type="date" value={form.billDate}
                onChange={(e) => setForm({ ...form, billDate: e.target.value })}
                size="small" InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Notes" value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} size="small" />
            </Grid>
          </Grid>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography fontWeight={600}>Bill Items</Typography>
            <Button size="small" startIcon={<AddIcon />} onClick={addItem}>Add Item</Button>
          </Box>
          {form.items.map((item, idx) => (
            <Grid container spacing={1} key={idx} sx={{ mb: 1 }}>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Description" value={item.description}
                  onChange={(e) => updateItem(idx, 'description', e.target.value)} size="small" />
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField fullWidth label="Qty" type="number" value={item.quantity}
                  onChange={(e) => updateItem(idx, 'quantity', e.target.value)} size="small" />
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField fullWidth label="Unit Price" type="number" value={item.unitPrice}
                  onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)} size="small" />
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField fullWidth label="Total" value={item.totalPrice} size="small" InputProps={{ readOnly: true }} />
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField fullWidth select label="Type" value={item.itemType}
                  onChange={(e) => updateItem(idx, 'itemType', e.target.value)} size="small">
                  {['CONSULTATION', 'MEDICINE', 'TEST', 'PROCEDURE', 'BED', 'OTHER'].map((t) => (
                    <MenuItem key={t} value={t}>{t}</MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          ))}
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f7fa', borderRadius: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField label="Total" value={form.totalAmount} size="small" InputProps={{ readOnly: true }} fullWidth />
              </Grid>
              <Grid item xs={4}>
                <TextField label="Discount" value={form.discountAmount} size="small"
                  onChange={(e) => {
                    const d = Number(e.target.value) || 0;
                    setForm({ ...form, discountAmount: e.target.value, netAmount: (Number(form.totalAmount) - d).toFixed(2) });
                  }} fullWidth />
              </Grid>
              <Grid item xs={4}>
                <TextField label="Net Amount" value={form.netAmount} size="small" InputProps={{ readOnly: true }} fullWidth />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Create Bill</Button>
        </DialogActions>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={payOpen} onClose={() => setPayOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Record Payment</DialogTitle>
        <DialogContent>
          {selected && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Net: ₹{Number(selected.netAmount).toLocaleString()} | Paid: ₹{Number(selected.paidAmount).toLocaleString()} | Remaining: ₹{(Number(selected.netAmount) - Number(selected.paidAmount)).toLocaleString()}
              </Typography>
              <TextField fullWidth label="Amount" type="number" value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)} size="small" sx={{ mb: 2 }} />
              <TextField fullWidth select label="Payment Method" value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)} size="small">
                {['CASH', 'CARD', 'UPI', 'INSURANCE', 'BANK_TRANSFER'].map((m) => (
                  <MenuItem key={m} value={m}>{m}</MenuItem>
                ))}
              </TextField>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPayOpen(false)}>Cancel</Button>
          <Button variant="contained" color="success" onClick={handlePayment}>Record</Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Bill Details</DialogTitle>
        <DialogContent>
          {selected && (
            <Box>
              <Typography><b>Patient:</b> {selected.patient?.firstName} {selected.patient?.lastName}</Typography>
              <Typography><b>Date:</b> {selected.billDate}</Typography>
              <Typography><b>Status:</b> <Chip label={selected.paymentStatus} size="small" color={STATUS_COLORS[selected.paymentStatus]} /></Typography>
              <Divider sx={{ my: 2 }} />
              {selected.items?.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">{item.description} (x{item.quantity})</Typography>
                  <Typography variant="body2" fontWeight={500}>₹{Number(item.totalPrice).toLocaleString()}</Typography>
                </Box>
              ))}
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography fontWeight={600}>Total</Typography>
                <Typography fontWeight={600}>₹{Number(selected.netAmount).toLocaleString()}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="success.main">Paid</Typography>
                <Typography color="success.main">₹{Number(selected.paidAmount).toLocaleString()}</Typography>
              </Box>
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
