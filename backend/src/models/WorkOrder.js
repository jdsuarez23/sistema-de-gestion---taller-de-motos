import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { WORK_ORDER_STATUS } from '../utils/constants.js';

const WorkOrder = sequelize.define('WorkOrder', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  motoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'moto_id',
    references: {
      model: 'bikes',
      key: 'id'
    },
    validate: {
      notNull: {
        msg: 'La moto es requerida'
      }
    }
  },
  entryDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'entry_date',
    defaultValue: DataTypes.NOW
  },
  faultDescription: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'fault_description',
    validate: {
      notEmpty: {
        msg: 'La descripción de la falla es requerida'
      },
      len: {
        args: [10, 2000],
        msg: 'La descripción debe tener entre 10 y 2000 caracteres'
      }
    }
  },
  status: {
    type: DataTypes.ENUM(...Object.values(WORK_ORDER_STATUS)),
    allowNull: false,
    defaultValue: WORK_ORDER_STATUS.RECIBIDA,
    validate: {
      isIn: {
        args: [Object.values(WORK_ORDER_STATUS)],
        msg: 'Estado no válido'
      }
    }
  },
  total: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: {
        args: [0],
        msg: 'El total no puede ser negativo'
      }
    }
  }
}, {
  tableName: 'work_orders',
  timestamps: true,
  indexes: [
    {
      fields: ['moto_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['entry_date']
    }
  ]
});

export default WorkOrder;
