const User = require('./User');
const Property = require('./Property');
const Building = require('./Building');
const Unit = require('./Unit');
const Tenant = require('./Tenant');
const RentPayment = require('./RentPayment');
const Contract = require('./Contract');
const Expense = require('./Expense');

// Define associations
User.hasMany(Property, { as: 'properties', foreignKey: 'owner_id' });
Property.belongsTo(User, { as: 'owner', foreignKey: 'owner_id' });

Property.hasMany(Building, { as: 'buildings', foreignKey: 'property_id' });
Building.belongsTo(Property, { as: 'property', foreignKey: 'property_id' });

Building.hasMany(Unit, { as: 'units', foreignKey: 'building_id' });
Unit.belongsTo(Building, { as: 'building', foreignKey: 'building_id' });

Unit.hasOne(Tenant, { as: 'tenant', foreignKey: 'unit_id' });
Tenant.belongsTo(Unit, { as: 'unit', foreignKey: 'unit_id' });

Tenant.hasMany(RentPayment, { as: 'payments', foreignKey: 'tenant_id' });
RentPayment.belongsTo(Tenant, { as: 'tenant', foreignKey: 'tenant_id' });

Unit.hasMany(RentPayment, { as: 'payments', foreignKey: 'unit_id' });
RentPayment.belongsTo(Unit, { as: 'unit', foreignKey: 'unit_id' });

Tenant.hasOne(Contract, { as: 'contract', foreignKey: 'tenant_id' });
Contract.belongsTo(Tenant, { as: 'tenant', foreignKey: 'tenant_id' });

Unit.hasOne(Contract, { as: 'contract', foreignKey: 'unit_id' });
Contract.belongsTo(Unit, { as: 'unit', foreignKey: 'unit_id' });

module.exports = {
  User,
  Property,
  Building,
  Unit,
  Tenant,
  RentPayment,
  Contract,
  Expense
};