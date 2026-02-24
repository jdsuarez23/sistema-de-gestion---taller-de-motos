import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Bike = sequelize.define('Bike', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  plate: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: {
      msg: 'Ya existe una moto registrada con esta placa'
    },
    validate: {
      notEmpty: {
        msg: 'La placa es requerida'
      },
      len: {
        args: [4, 10],
        msg: 'La placa debe tener entre 4 y 10 caracteres'
      }
    },
    set(value) {
      // Normalizar placa a mayúsculas
      this.setDataValue('plate', value ? value.toUpperCase().trim() : value);
    }
  },
  brand: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'La marca es requerida'
      }
    }
  },
  model: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'El modelo es requerido'
      }
    }
  },
  cylinder: {
    type: DataTypes.STRING(10),
    allowNull: true,
    comment: 'Cilindraje de la moto (ej: 150cc, 250cc)'
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'client_id',
    references: {
      model: 'clients',
      key: 'id'
    },
    validate: {
      notNull: {
        msg: 'El cliente es requerido'
      }
    }
  }
}, {
  tableName: 'bikes',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['plate']
    },
    {
      fields: ['client_id']
    }
  ]
});

export default Bike;
