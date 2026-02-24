import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { ITEM_TYPES } from '../utils/constants.js';

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  workOrderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'work_order_id',
    references: {
      model: 'work_orders',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM(...Object.values(ITEM_TYPES)),
    allowNull: false,
    validate: {
      isIn: {
        args: [Object.values(ITEM_TYPES)],
        msg: 'El tipo debe ser MANO_OBRA o REPUESTO'
      }
    }
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'La descripción del ítem es requerida'
      },
      len: {
        args: [3, 255],
        msg: 'La descripción debe tener entre 3 y 255 caracteres'
      }
    }
  },
  count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: {
        args: [1],
        msg: 'La cantidad debe ser mayor a 0'
      },
      isInt: {
        msg: 'La cantidad debe ser un número entero'
      }
    }
  },
  unitValue: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'unit_value',
    validate: {
      min: {
        args: [0],
        msg: 'El valor unitario no puede ser negativo'
      }
    }
  },
  subtotal: {
    type: DataTypes.VIRTUAL,
    get() {
      const count = this.getDataValue('count') || 0;
      const unitValue = parseFloat(this.getDataValue('unitValue')) || 0;
      return count * unitValue;
    }
  }
}, {
  tableName: 'order_items',
  timestamps: true,
  indexes: [
    {
      fields: ['work_order_id']
    },
    {
      fields: ['type']
    }
  ]
});

export default OrderItem;
