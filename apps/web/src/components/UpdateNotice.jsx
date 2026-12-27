import Button from './Button.jsx';
import { applyUpdate } from '../utils/pwa.js';

export default function UpdateNotice() {
  return (
    <div
      role="status"
      className="sticky bottom-4 mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border border-line bg-raised px-4 py-3"
    >
      <p>A new version of TypeMaster is ready.</p>
      <Button onClick={applyUpdate}>Update now</Button>
    </div>
  );
}
