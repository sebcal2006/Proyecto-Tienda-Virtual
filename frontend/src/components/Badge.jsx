import { statusTone } from '../utils/format.js';

export default function Badge({ value, label, tone }) {
  return <span className={`badge badge-${tone || statusTone[value] || 'gray'}`}>{label}</span>;
}
