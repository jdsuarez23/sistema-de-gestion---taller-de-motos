import { STATUS_LABELS } from '../utils/constants';

const StatusBadge = ({ status }) => {
  const label = STATUS_LABELS[status] || status;
  const className = `badge badge-${status.toLowerCase()}`;
  
  return (
    <span className={className}>
      {label}
    </span>
  );
};

export default StatusBadge;
