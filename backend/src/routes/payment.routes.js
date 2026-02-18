const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const { authMiddleware, checkRole } = require('../middleware/auth');
const { RentPayment, Tenant, Unit } = require('../models');
const { Op } = require('sequelize');

// تسجيل دفعة إيجار جديدة
router.post('/', [
  authMiddleware,
  body('tenant_id').isInt().withMessage('رقم المستأجر مطلوب'),
  body('amount').isFloat({ min: 0 }).withMessage('المبلغ يجب أن يكون رقم صحيح'),
  body('month').isInt({ min: 1, max: 12 }).withMessage('الشهر غير صحيح'),
  body('year').isInt().withMessage('السنة غير صحيحة'),
  body('payment_date').isDate().withMessage('تاريخ الدفع غير صحيح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tenant_id, unit_id, amount, month, year, payment_date, notes } = req.body;

    // التحقق من عدم تكرار الدفعة لنفس الشهر
    const existingPayment = await RentPayment.findOne({
      where: {
        tenant_id,
        month,
        year,
        status: 'paid'
      }
    });

    if (existingPayment) {
      return res.status(400).json({ 
        message: 'تم تسديد هذا الشهر مسبقاً' 
      });
    }

    // إنشاء رقم إيصال فريد
    const receipt_number = `RCP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const payment = await RentPayment.create({
      tenant_id,
      unit_id,
      amount,
      month,
      year,
      payment_date,
      due_date: new Date(year, month - 1, 1),
      receipt_number,
      status: 'paid',
      notes,
      created_by: req.user.id
    });

    // تحديث حالة الوحدة إذا كان هذا أول دفعة
    if (payment) {
      await Unit.update(
        { status: 'rented' },
        { where: { id: unit_id } }
      );
    }

    res.status(201).json({
      message: 'تم تسجيل الدفعة بنجاح',
      payment
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

// الحصول على جميع الدفعات
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, month, year } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (month) where.month = month;
    if (year) where.year = year;

    const payments = await RentPayment.findAndCountAll({
      where,
      include: [{
        model: Tenant,
        as: 'tenant',
        attributes: ['id', 'full_name', 'phone']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      total: payments.count,
      pages: Math.ceil(payments.count / limit),
      currentPage: page,
      payments: payments.rows
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

// الحصول على دفعة محددة
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const payment = await RentPayment.findByPk(req.params.id, {
      include: [{
        model: Tenant,
        as: 'tenant',
        include: [{
          model: Unit,
          as: 'unit'
        }]
      }]
    });

    if (!payment) {
      return res.status(404).json({ message: 'الدفعة غير موجودة' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

// تحديث دفعة
router.put('/:id', [
  authMiddleware,
  checkRole('owner')
], async (req, res) => {
  try {
    const payment = await RentPayment.findByPk(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: 'الدفعة غير موجودة' });
    }

    await payment.update(req.body);
    
    res.json({
      message: 'تم تحديث الدفعة بنجاح',
      payment
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

// حذف دفعة
router.delete('/:id', [
  authMiddleware,
  checkRole('owner')
], async (req, res) => {
  try {
    const payment = await RentPayment.findByPk(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: 'الدفعة غير موجودة' });
    }

    await payment.destroy();
    
    res.json({ message: 'تم حذف الدفعة بنجاح' });
  } catch (error) {
    console.error('Delete payment error:', error);
    res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

module.exports = router;