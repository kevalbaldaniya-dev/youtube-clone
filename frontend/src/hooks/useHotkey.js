import { useEffect } from 'react';

export function useHotkey(keyCombo, callback, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event) => {
      // Don't trigger if typing in an input/textarea
      const target = event.target;
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
        target.isContentEditable
      ) {
        if (keyCombo.toLowerCase() !== 'escape') {
          return;
        }
      }

      const keys = keyCombo.toLowerCase().split('+');
      const isCtrl = keys.includes('ctrl') ? event.ctrlKey : true;
      const isShift = keys.includes('shift') ? event.shiftKey : true;
      const isAlt = keys.includes('alt') ? event.altKey : true;
      const mainKey = keys.filter((k) => !['ctrl', 'shift', 'alt'].includes(k))[0];

      if (
        isCtrl &&
        isShift &&
        isAlt &&
        (event.key.toLowerCase() === mainKey || event.code.toLowerCase() === mainKey)
      ) {
        event.preventDefault();
        callback(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keyCombo, callback, enabled]);
}
