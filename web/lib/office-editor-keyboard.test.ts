import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEditorKeyboard } from '../app/(painel)/escritorio/hooks/useEditorKeyboard';
import { EditorState } from '../app/(painel)/escritorio/office/editor/editorState';
import { EditTool } from '../app/(painel)/escritorio/office/types';

const effects = vi.hoisted(() => ({ cleanup: undefined as undefined | (() => void) }));
vi.mock('react', () => ({
  useEffect: (effect: () => undefined | (() => void)) => {
    effects.cleanup = effect();
  },
}));

class Elemento extends EventTarget {
  constructor(
    public tagName: string,
    public isContentEditable = false,
  ) {
    super();
  }
}

let listeners: Map<string, (event: KeyboardEvent) => void>;
beforeEach(() => {
  listeners = new Map();
  vi.stubGlobal('HTMLElement', Elemento);
  vi.stubGlobal('window', {
    addEventListener: (type: string, listener: (event: KeyboardEvent) => void) =>
      listeners.set(type, listener),
    removeEventListener: (type: string) => listeners.delete(type),
  });
});
afterEach(() => {
  effects.cleanup?.();
  effects.cleanup = undefined;
  vi.unstubAllGlobals();
});

function montar(ativo = true) {
  const state = new EditorState();
  state.selectedFurnitureUid = 'movel-teste';
  const callbacks = Array.from({ length: 7 }, () => vi.fn());
  const [apagar, girar, alternar, desfazer, refazer, tick, fechar] = callbacks;
  useEditorKeyboard(ativo, state, apagar!, girar!, alternar!, desfazer!, refazer!, tick!, fechar!);
  return { state, callbacks };
}

function tecla(key: string, target: EventTarget | null, modifiers = {}) {
  const event = {
    key,
    target,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    preventDefault: vi.fn(),
    ...modifiers,
  };
  listeners.get('keydown')?.(event as unknown as KeyboardEvent);
  return event;
}

describe('atalhos do editor do escritório', () => {
  it.each(['INPUT', 'TEXTAREA', 'SELECT', 'CONTENTEDITABLE'])(
    'ignora atalhos em %s sem impedir a edição nativa',
    (tipo) => {
      const { state, callbacks } = montar();
      const target = new Elemento(
        tipo === 'CONTENTEDITABLE' ? 'SPAN' : tipo,
        tipo === 'CONTENTEDITABLE',
      );
      for (const key of ['Delete', 'Backspace', 'r', 'R', 't', 'T', 'Escape']) {
        expect(tecla(key, target).preventDefault).not.toHaveBeenCalled();
      }
      for (const modifier of ['ctrlKey', 'metaKey']) {
        for (const [key, shiftKey] of [
          ['z', false],
          ['y', false],
          ['z', true],
        ] as const) {
          expect(
            tecla(key, target, { [modifier]: true, shiftKey }).preventDefault,
          ).not.toHaveBeenCalled();
        }
      }
      for (const callback of callbacks) expect(callback).not.toHaveBeenCalled();
      expect(state.selectedFurnitureUid).toBe('movel-teste');
    },
  );

  it('mantém apagar, girar, alternar e desfazer/refazer no mapa', () => {
    const { callbacks } = montar();
    const mapa = new Elemento('CANVAS');
    for (const key of ['Delete', 'Backspace', 'r', 'R', 't', 'T']) tecla(key, mapa);
    for (const callback of callbacks.slice(0, 3)) expect(callback).toHaveBeenCalledTimes(2);
    for (const modifier of ['ctrlKey', 'metaKey']) {
      expect(tecla('z', mapa, { [modifier]: true }).preventDefault).toHaveBeenCalled();
      expect(tecla('y', mapa, { [modifier]: true }).preventDefault).toHaveBeenCalled();
      expect(
        tecla('z', mapa, { [modifier]: true, shiftKey: true }).preventDefault,
      ).toHaveBeenCalled();
    }
    expect(callbacks[3]).toHaveBeenCalledTimes(2);
    expect(callbacks[4]).toHaveBeenCalledTimes(4);
  });

  it('mantém as etapas do Escape fora dos campos', () => {
    const { state, callbacks } = montar();
    const mapa = new Elemento('CANVAS');
    state.activeTool = EditTool.FURNITURE_PICK;
    tecla('Escape', mapa);
    expect(state.activeTool).toBe(EditTool.FURNITURE_PLACE);
    tecla('Escape', mapa);
    expect(state.selectedFurnitureType).toBe('');
    tecla('Escape', mapa);
    expect(state.activeTool).toBe(EditTool.SELECT);
    tecla('Escape', mapa);
    expect(state.selectedFurnitureUid).toBeNull();
    tecla('Escape', mapa);
    expect(callbacks[5]).toHaveBeenCalledTimes(4);
    expect(callbacks[6]).toHaveBeenCalledOnce();
  });

  it('não instala atalhos fora do modo de edição e remove o listener ao desmontar', () => {
    montar(false);
    expect(listeners.has('keydown')).toBe(false);
    montar();
    expect(listeners.has('keydown')).toBe(true);
    effects.cleanup?.();
    expect(listeners.has('keydown')).toBe(false);
  });
});
