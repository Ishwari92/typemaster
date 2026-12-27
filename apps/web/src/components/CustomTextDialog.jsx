import { useState } from 'react';
import { MAX_TEXT_LENGTH, findUntypeable, parseText } from '@typemaster/engine';
import Button from './Button.jsx';
import Modal from './Modal.jsx';

function Editor({ initialText, onSubmit, onClose }) {
  const [text, setText] = useState(initialText);
  const untypeable = findUntypeable(text);
  const wordCount = parseText(text).words.length;
  const usable = wordCount > 0 && untypeable.length === 0;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (usable) onSubmit(text);
      }}
    >
      <label htmlFor="custom-text" className="text-muted">
        Paste or write what you want to practise. It stays on this device.
      </label>
      <textarea
        id="custom-text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={MAX_TEXT_LENGTH}
        rows={10}
        spellCheck={false}
        aria-describedby="custom-text-status"
        className="mt-3 block w-full resize-y rounded-md border border-line bg-bg p-3 font-mono text-base"
      />
      <p id="custom-text-status" role="status" className="mt-2 min-h-6 text-sm text-muted">
        {untypeable.length > 0
          ? `These characters can't be scored yet. Remove them to continue: ${untypeable.slice(0, 10).join(' ')}`
          : `${wordCount} ${wordCount === 1 ? 'word' : 'words'}, ${text.length} of ${MAX_TEXT_LENGTH} characters`}
      </p>
      <div className="mt-4 mb-2 flex flex-wrap gap-3">
        <Button type="submit" variant="primary" disabled={!usable} className="disabled:opacity-40">
          Use this text
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export default function CustomTextDialog({ open, initialText, onSubmit, onClose }) {
  return (
    <Modal title="Custom text" open={open} onClose={onClose} wide>
      {open && <Editor initialText={initialText} onSubmit={onSubmit} onClose={onClose} />}
    </Modal>
  );
}
