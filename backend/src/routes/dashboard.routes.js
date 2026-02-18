const router = require('express').Router();
const { authMiddleware, checkRole } = require('../middleware/auth');
const { Property, Unit, Tenant, RentPayment } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// الحصول على إحصائيات لوحة التحكم
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const whereCondition = req.user.role === 'owner' ? 
      { owner_id: req.user.id } : {};

    // إجمالي العقارات
    const totalProperties = await Property.count({
      where: whereCondition
    });

    // إجمالي الوحدات
    const totalUnits = await Unit.count({
      include: [{
        model: require('../models/Building'),
        as: 'building',
        include: [{
          model: Property,
          as: 'property',
          where: whereCondition
        }]
      }]
    });

    // الوحدات المؤجرة
    const rentedUnits = await Unit.count({
      where: { status: 'rented' },
      include: [{
        model: require('../models/Building'),
        as: 'building',
        include: [{
          model: Property,
          as: 'property',
          where: whereCondition
        }]
      }]
    });

    // الوحدات المتاحة
    const availableUnits = await Unit.count({
      where: { status: 'available' },
      include: [{
        model: require('../models/Building'),
        as: 'building',
        include: [{
          model: Property,
          as: 'property',
          where: whereCondition
        }]
      }]
    });

    // إجمالي التحصيل الشهري
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const monthlyRevenue = await RentPayment.sum('amount', {
      where: {
        month: currentMonth,
        year: currentYear,
        status: 'paid'
      },
      include: [{
        model: Tenant,
        as: 'tenant',
        include: [{
          model: Unit,
          as: 'unit',
          include: [{
            model: require('../models/Building'),
            as: 'building',
            include: [{
              model: Property,
              as: 'property',
              where: whereCondition
            }]
          }]
        }]
      }]
    });

    // المستأجرين المتأخرين
    const lateTenants = await Tenant.findAll({
      where: { status: 'active' },
      include: [{
        model: Unit,
        as: 'unit',
        include: [{
          model: require('../models/Building'),
          as: 'building',
          include: [{
            model: Property,
            as: 'property',
            where: whereCondition
          }]
        }]
      }],
      limit: 10
    });

    // الإيرادات الشهرية للرسم البياني
    const monthlyData = await RentPayment.findAll({
      attributes: [
        'month',
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ],
      where: {
        year: currentYear,
        status: 'paid'
      },
      group: ['month'],
      order: [['month', 'ASC']]
    });

    res.json({
      totalProperties,
      totalUnits,
      rentedUnits,
      availableUnits,
      monthlyRevenue: monthlyRevenue || 0,
      lateTenants,
      monthlyData
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

module.exports = router;