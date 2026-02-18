import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Receipt as ReceiptIcon
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm, Controller } from 'react-hook-form';
import { getPayments, createPayment, deletePayment } from '../services/api';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import toast from 'react-hot-toast';

const Payments = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    month: '',
    year: ''
  });
  
  const queryClient = useQueryClient();
  const { control, handleSubmit, reset } = useForm();

  const { data, isLoading } = useQuery(
    ['payments', page, rowsPerPage, filters],
    () => getPayments({ 
      page: page + 1, 
      limit: rowsPerPage,
      ...filters 
    })
  );

  const createMutation = useMutation(createPayment, {
    onSuccess: () => {
      queryClient.invalidateQueries('payments');
      toast.success('تم تسجيل الدفعة بنجاح');
      setOpenDialog(false);
      reset();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'حدث خطأ في تسجيل الدفعة');
    }
  });

  const deleteMutation = useMutation(deletePayment, {
    onSuccess: () => {
      queryClient.invalidateQueries('payments');
      toast.success('تم حذف الدفعة بنجاح');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'حدث خطأ في حذف الدفعة');
    }
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const onSubmit = (data) => {
    createMutation.mutate(data);
  };

  const handleDelete = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الدفعة؟')) {
      deleteMutation.mutate(id);
    }
  };

  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const getStatusChip = (status) => {
    const statusMap = {
      paid: { label: 'مدفوع', color: 'success' },
      partial: { label: 'جزئي', color: 'warning' },
      late: { label: 'متأخر', color: 'error' },
      pending: { label: 'معلق', color: 'default' }
    };
    const statusInfo = statusMap[status] || { label: status, color: 'default' };
    return <Chip label={statusInfo.label} color={statusInfo.color} size="small" />;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          دفعات الإيجار
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          تسجيل دفعة جديدة
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>حالة الدفع</InputLabel>
              <Select
                value={filters.status}
                label="حالة الدفع"
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <MenuItem value="">الكل</MenuItem>
                <MenuItem value="paid">مدفوع</MenuItem>
                <MenuItem value="partial">جزئي</MenuItem>
                <MenuItem value="late">متأخر</MenuItem>
                <MenuItem value="pending">معلق</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>الشهر</InputLabel>
              <Select
                value={filters.month}
                label="الشهر"
                onChange={(e) => setFilters({ ...filters, month: e.target.value })}
              >
                <MenuItem value="">الكل</MenuItem>
                {months.map((month, index) => (
                  <MenuItem key={index} value={index + 1}>{month}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>السنة</InputLabel>
              <Select
                value={filters.year}
                label="السنة"
                onChange={(e) => setFilters({ ...filters, year: e.target.value })}
              >
                <MenuItem value="">الكل</MenuItem>
                {years.map((year) => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Payments Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell>رقم الإيصال</TableCell>
              <TableCell>المستأجر</TableCell>
              <TableCell>الشهر</TableCell>
              <TableCell>السنة</TableCell>
              <TableCell>المبلغ</TableCell>
              <TableCell>تاريخ الدفع</TableCell>
              <TableCell>الحالة</TableCell>
              <TableCell>الإجراءات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data?.payments?.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>{payment.receipt_number}</TableCell>
                <TableCell>{payment.tenant?.full_name}</TableCell>
                <TableCell>{months[payment.month - 1]}</TableCell>
                <TableCell>{payment.year}</TableCell>
                <TableCell>{payment.amount.toLocaleString()} ر.س</TableCell>
                <TableCell>
                  {format(new Date(payment.payment_date), 'dd/MM/yyyy', { locale: ar })}
                </TableCell>
                <TableCell>{getStatusChip(payment.status)}</TableCell>
                <TableCell>
                  <IconButton size="small" color="primary">
                    <ReceiptIcon />
                  </IconButton>
                  <IconButton size="small" color="warning">
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    size="small" 
                    color="error"
                    onClick={() => handleDelete(payment.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={data?.total || 0}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="عدد الصفوف"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} من ${count}`}
        />
      </TableContainer>

      {/* Add Payment Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>تسجيل دفعة إيجار جديدة</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Controller
                  name="tenant_id"
                  control={control}
                  rules={{ required: 'هذا الحقل مطلوب' }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="المستأجر"
                      select
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    >
                      <MenuItem value={1}>أحمد محمد</MenuItem>
                      <MenuItem value={2}>سارة أحمد</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Controller
                  name="unit_id"
                  control={control}
                  rules={{ required: 'هذا الحقل مطلوب' }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="الوحدة"
                      select
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    >
                      <MenuItem value={1}>وحدة 101</MenuItem>
                      <MenuItem value={2}>وحدة 102</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <Controller
                  name="month"
                  control={control}
                  rules={{ required: 'هذا الحقل مطلوب' }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="الشهر"
                      select
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    >
                      {months.map((month, index) => (
                        <MenuItem key={index} value={index + 1}>{month}</MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <Controller
                  name="year"
                  control={control}
                  rules={{ required: 'هذا الحقل مطلوب' }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="السنة"
                      select
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    >
                      {years.map((year) => (
                        <MenuItem key={year} value={year}>{year}</MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <Controller
                  name="amount"
                  control={control}
                  rules={{ required: 'هذا الحقل مطلوب', min: 0 }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="المبلغ"
                      type="number"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="payment_date"
                  control={control}
                  rules={{ required: 'هذا الحقل مطلوب' }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="تاريخ الدفع"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="payment_method"
                  control={control}
                  defaultValue="cash"
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="طريقة الدفع"
                      select
                    >
                      <MenuItem value="cash">نقدي</MenuItem>
                      <MenuItem value="bank_transfer">تحويل بنكي</MenuItem>
                      <MenuItem value="check">شيك</MenuItem>
                      <MenuItem value="online">دفع إلكتروني</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="ملاحظات"
                      multiline
                      rows={3}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>إلغاء</Button>
            <Button type="submit" variant="contained" disabled={createMutation.isLoading}>
              {createMutation.isLoading ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Payments;