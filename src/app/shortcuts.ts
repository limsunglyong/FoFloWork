/** 키 입력이 실행 취소/다시 실행 단축키인지 판단한다 (입력 칸 안에서는 무시) */
export function undoRedoKey(e: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey?: boolean;
  target: EventTarget | null;
}): 'undo' | 'redo' | null {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return null;
  if (isTextInput(e.target)) return null;
  const key = e.key.toLowerCase();
  if (key === 'z') return e.shiftKey ? 'redo' : 'undo';
  if (key === 'y') return 'redo';
  return null;
}

function isTextInput(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== 'string') return false;
  const el = target as HTMLElement;
  if (el.isContentEditable) return true;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  if (el.tagName === 'INPUT') {
    const type = (el as HTMLInputElement).type;
    return !['checkbox', 'radio', 'range', 'button'].includes(type);
  }
  return false;
}

export type ZoomAction = 'zoomIn' | 'zoomOut' | 'fitView';

/**
 * 확대 Ctrl + '+', 축소 Ctrl + '-', 화면에 맞추기 Ctrl + '0'.
 * 숫자 줄 키와 키패드(NumpadAdd·NumpadSubtract·Numpad0) 모두 받는다.
 * '+' 는 숫자 줄에서 Shift 없이 '=' 로 들어오므로 '=' 도 확대로 본다.
 * 키패드는 Num Lock 이 꺼져 있어도 code 로 알아본다.
 * 브라우저 화면 확대와 겹치므로, 이 함수가 값을 돌려주면 기본 동작을 막아야 한다.
 */
export function zoomKey(e: {
  key: string;
  code?: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey?: boolean;
}): ZoomAction | null {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return null;
  const code = e.code ?? '';
  if (code === 'Equal' || code === 'NumpadAdd' || e.key === '+' || e.key === '=') return 'zoomIn';
  if (code === 'Minus' || code === 'NumpadSubtract' || e.key === '-' || e.key === '_')
    return 'zoomOut';
  if (code === 'Digit0' || code === 'Numpad0' || e.key === '0') return 'fitView';
  return null;
}
