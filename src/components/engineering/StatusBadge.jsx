import React from 'react';
import { STATUS } from '../../data/engineeringData.js';

export default function StatusBadge({ status }) {
  if (status === STATUS.AVAILABLE || status === 'Verified by Engineer') {
    return <span className="eng-badge available">{status}</span>;
  }
  if (status === STATUS.PROPOSED || status === 'In Review') {
    return <span className="eng-badge proposed">{status}</span>;
  }
  return <span className="eng-badge required">{status}</span>;
}
